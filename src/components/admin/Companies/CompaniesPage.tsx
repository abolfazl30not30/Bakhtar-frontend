"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import dayjs from "dayjs";
import jalaliday from "jalaliday";
import {
  Alert,
  Button,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Spin,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import type { TableProps } from "antd";
import clsx from "clsx";
import {
  AiOutlineArrowDown,
  AiOutlineArrowUp,
  AiOutlineSearch,
  AiOutlineSetting,
} from "react-icons/ai";

import { useSearchVendorCartable } from "@/hooks/vendors/useVendors";
import {
  useActivityTypes,
  useAgencyTypes,
  useBrands,
  useGeneralActivities,
  useLegalEntityTypes,
  useSpecificActivities,
} from "@/hooks/lookup/useLookup";

import type {
  Address,
  SortOrder,
  VendorCartableSearchRequest,
  VendorCartableSearchResponse,
  VendorCartableSortBy,
} from "@/types/types";

type VendorCartableItem = VendorCartableSearchResponse["items"][number];

dayjs.extend(jalaliday);

interface FilterFormValues {
  legal_entity_type_id?: number;
  activity_type_id?: number;
  general_activity_id?: number;
  specific_activity_id?: number;
  mobile_number?: string;
  phone_number?: string;
  agency_type_id?: number;
  brand_id?: number;
  brand_comment?: string;
  activity_comment?: string;
  name_search?: string;
  address?: string;
  other_fields_search?: string;
}

type ColumnKey =
  | "trackingCode"
  | "legalEntityType"
  | "vendorTitle"
  | "displayName"
  | "tradeName"
  | "country"
  | "province"
  | "activity"
  | "registrationDate"
  | "updatedAt";

const COLUMN_CONFIG: { key: ColumnKey; labelKey: string }[] = [
  { key: "trackingCode", labelKey: "table.columns.trackingCode" },
  { key: "legalEntityType", labelKey: "table.columns.legalEntityType" },
  { key: "vendorTitle", labelKey: "table.columns.vendorTitle" },
  { key: "displayName", labelKey: "table.columns.displayName" },
  { key: "tradeName", labelKey: "table.columns.tradeName" },
  { key: "country", labelKey: "table.columns.country" },
  { key: "province", labelKey: "table.columns.province" },
  { key: "activity", labelKey: "table.columns.activity" },
  { key: "registrationDate", labelKey: "table.columns.registrationDate" },
  { key: "updatedAt", labelKey: "table.columns.updatedAt" },
];

type ColumnVisibility = Record<ColumnKey, boolean>;

const COMPANIES_TABLE_COLUMNS_STORAGE_KEY = "avl.admin.companies.table.columns.v1";

const DEFAULT_COLUMN_VISIBILITY: ColumnVisibility = {
  trackingCode: true,
  legalEntityType: true,
  vendorTitle: true,
  displayName: true,
  tradeName: true,
  country: true,
  province: true,
  activity: true,
  registrationDate: false,
  updatedAt: false,
};

function loadCompaniesColumnVisibility(): ColumnVisibility {
  if (typeof window === "undefined") return DEFAULT_COLUMN_VISIBILITY;
  try {
    const raw = window.localStorage.getItem(COMPANIES_TABLE_COLUMNS_STORAGE_KEY);
    if (!raw) return DEFAULT_COLUMN_VISIBILITY;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return DEFAULT_COLUMN_VISIBILITY;

    const next: ColumnVisibility = { ...DEFAULT_COLUMN_VISIBILITY };
    (Object.keys(DEFAULT_COLUMN_VISIBILITY) as ColumnKey[]).forEach((k) => {
      if (typeof parsed[k] === "boolean") next[k] = parsed[k] as boolean;
    });
    return next;
  } catch {
    return DEFAULT_COLUMN_VISIBILITY;
  }
}

function buildFilters(values: FilterFormValues): FilterFormValues {
  const cleaned: Record<string, unknown> = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") cleaned[key] = value;
  });
  return cleaned as FilterFormValues;
}

function pickLookupTitle(
  locale: string,
  item?: { title?: string | null; en_title?: string | null } | null
) {
  if (!item) return "—";
  return locale === "fa" ? item.title || "—" : item.en_title || item.title || "—";
}

const fmtLocaleDate = (locale: string, iso?: string | null) => {
  if (!iso) return "—";
  const d = dayjs(iso);
  if (!d.isValid()) return iso;
  const withCalendar = d as unknown as { calendar: (c: "jalali" | "gregory") => dayjs.Dayjs };
  const localized = locale === "fa" ? withCalendar.calendar("jalali") : withCalendar.calendar("gregory");
  return localized.format("YYYY/MM/DD");
};

function getDisplayName(locale: string, record: VendorCartableItem) {
  const person = record.person;
  const fullName = person
    ? `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim()
    : "";

  return (
    record.company_name ||
    fullName ||
    record.trade_name ||
    record.company_english_name ||
    (locale === "fa" ? "—" : "—")
  );
}

function isAddress(x: unknown): x is Address {
  return (
    typeof x === "object" &&
    x !== null &&
    "address" in x &&
    "is_primary_address" in x
  );
}

function getFirstAddress(record: VendorCartableItem) {
  // پاسخ API ممکن است Address[] باشد یا آرایه‌ای از آبجکت‌های مشابه؛ با احتیاط می‌خوانیم
  const list = record.addresses ?? [];
  const parsed = Array.isArray(list) ? list.filter(isAddress) : [];
  if (!parsed.length) return undefined;
  const primary = parsed.find((a) => a.is_primary_address);
  return primary ?? parsed[0];
}

function getActivityLabel(locale: string, record: VendorCartableItem) {
  const a = record.activities && record.activities.length > 0 ? record.activities[0] : undefined;
  if (!a) return "—";
  const at = pickLookupTitle(locale, a.activity_type);
  const ga = pickLookupTitle(locale, a.general_activity);
  // الگو مشابه چیزی که در UI دیده می‌شود: "نوع: عمومی"
  if (at === "—" && ga === "—") return "—";
  return `${at}${ga !== "—" ? `: ${ga}` : ""}`;
}

export default function CompaniesPage() {
  const locale = useLocale();
  const isRtl = locale === "fa";
  const t = useTranslations("companies");

  const [form] = Form.useForm<FilterFormValues>();

  const [filtersOpen, setFiltersOpen] = useState(true);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<VendorCartableSortBy | undefined>("created_at");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [lastFilters, setLastFilters] = useState<FilterFormValues>({});

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>(() =>
    loadCompaniesColumnVisibility()
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COMPANIES_TABLE_COLUMNS_STORAGE_KEY,
        JSON.stringify(columnVisibility)
      );
    } catch {
      // ignore storage errors (private mode / quota)
    }
  }, [columnVisibility]);

  const searchCartable = useSearchVendorCartable();

  /* ---------- lookups ---------- */
  const legalEntityTypesQuery = useLegalEntityTypes();
  const activityTypesQuery = useActivityTypes();

  const activityTypeId = Form.useWatch("activity_type_id", form);
  const generalActivityId = Form.useWatch("general_activity_id", form);

  const generalActivitiesQuery = useGeneralActivities(activityTypeId);
  const specificActivitiesQuery = useSpecificActivities(generalActivityId);

  const agencyTypesQuery = useAgencyTypes();
  const brandsQuery = useBrands();

  const mapLookupOptions = (items?: { id: number; title: string; en_title?: string }[]) =>
    (items ?? []).map((x) => ({
      value: x.id,
      label: locale === "fa" ? x.title : x.en_title || x.title,
    }));

  const selectSearchProps = {
    showSearch: true,
    optionFilterProp: "label" as const,
    filterOption: (input: string, option?: { label?: React.ReactNode }) => {
      const text = String(option?.label ?? "").toLowerCase();
      return text.includes(input.trim().toLowerCase());
    },
  };

  /* ---------- search helper ---------- */
  const doSearch = (
    filters: FilterFormValues,
    newPage = 1,
    newSize = pageSize,
    overrideSortBy?: VendorCartableSortBy,
    overrideSortOrder?: SortOrder
  ) => {
    const cleanedFilters = buildFilters(filters);
    const finalSortBy = overrideSortBy ?? sortBy;
    const finalSortOrder = overrideSortOrder ?? sortOrder;

    setLastFilters(cleanedFilters);
    setPage(newPage);
    setPageSize(newSize);

    const req: VendorCartableSearchRequest = {
      page: newPage,
      size: newSize,
      sort_by: finalSortBy,
      sort_order: finalSortOrder,
      ...cleanedFilters,
    };

    searchCartable.mutate(req);
  };

  /* ---------- initial fetch ---------- */
  useEffect(() => {
    doSearch({}, 1, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- handlers ---------- */
  const handleSearchSubmit = (values: FilterFormValues) => {
    doSearch(values, 1, pageSize);
  };

  const handleTableChange: TableProps<VendorCartableItem>["onChange"] = (pagination) => {
    const currentPage = pagination.current || 1;
    const currentSize = pagination.pageSize || pageSize;
    doSearch(lastFilters, currentPage, currentSize);
  };

  const handleSortByChange = (value: VendorCartableSortBy) => {
    setSortBy(value);
    doSearch(lastFilters, 1, pageSize, value, undefined);
  };

  const handleSortOrderToggle = () => {
    const next: SortOrder = sortOrder === "desc" ? "asc" : "desc";
    setSortOrder(next);
    doSearch(lastFilters, 1, pageSize, undefined, next);
  };

  /* ---------- columns ---------- */
  const columns: ColumnsType<VendorCartableItem> = useMemo(() => {
    const cols: ColumnsType<VendorCartableItem> = [];

    if (columnVisibility.trackingCode) {
      cols.push({
        title: t("table.columns.trackingCode"),
        key: "trackingCode",
        dataIndex: "tracking_code",
        render: (v: string | null) => v ?? "—",
      });
    }

    if (columnVisibility.legalEntityType) {
      cols.push({
        title: t("table.columns.legalEntityType"),
        key: "legalEntityType",
        render: (_: unknown, record) => pickLookupTitle(locale, record.legal_entity_type),
      });
    }

    if (columnVisibility.vendorTitle) {
      cols.push({
        title: t("table.columns.vendorTitle"),
        key: "vendorTitle",
        render: (_: unknown, record) => pickLookupTitle(locale, record.vendor_title),
      });
    }

    if (columnVisibility.displayName) {
      cols.push({
        title: t("table.columns.displayName"),
        key: "displayName",
        render: (_: unknown, record) => getDisplayName(locale, record),
      });
    }

    if (columnVisibility.tradeName) {
      cols.push({
        title: t("table.columns.tradeName"),
        key: "tradeName",
        dataIndex: "trade_name",
        render: (v: string | null) => v ?? "—",
      });
    }

    if (columnVisibility.country) {
      cols.push({
        title: t("table.columns.country"),
        key: "country",
        render: (_: unknown, record) => {
          const addr = getFirstAddress(record);
          const countryName =
            addr?.country?.full_name ?? addr?.country?.name ?? addr?.manual_country ?? "—";
          return countryName || "—";
        },
      });
    }

    if (columnVisibility.province) {
      cols.push({
        title: t("table.columns.province"),
        key: "province",
        render: (_: unknown, record) => {
          const addr = getFirstAddress(record);
          const provinceName =
            addr?.province?.full_name ?? addr?.province?.name ?? addr?.manual_province ?? "—";
          return provinceName || "—";
        },
      });
    }

    if (columnVisibility.activity) {
      cols.push({
        title: t("table.columns.activity"),
        key: "activity",
        render: (_: unknown, record) => getActivityLabel(locale, record),
      });
    }

    if (columnVisibility.registrationDate) {
      cols.push({
        title: t("table.columns.registrationDate"),
        key: "registrationDate",
        dataIndex: "registration_date",
        render: (v: string | null) => fmtLocaleDate(locale, v),
      });
    }

    if (columnVisibility.updatedAt) {
      cols.push({
        title: t("table.columns.updatedAt"),
        key: "updatedAt",
        dataIndex: "updated_at",
        render: (v: string | null) => fmtLocaleDate(locale, v),
      });
    }

    cols.push({
      title: t("table.columns.actions"),
      key: "actions",
      render: (_: unknown, record) => (
        <div className={clsx("flex gap-2", isRtl ? "justify-start" : "justify-end")}>
          <Link href={`/${locale}/admin/dashboard/companies/${record.id}?from=companies`}>
            <Button size="small" type="link">
              {t("table.actions.viewDetails")}
            </Button>
          </Link>
        </div>
      ),
    });

    return cols;
  }, [columnVisibility, t, isRtl, locale]);

  const data = searchCartable.data?.items ?? [];
  const total = searchCartable.data?.total ?? 0;

  /* ---------- render ---------- */
  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={clsx("w-full flex flex-col gap-4 text-sm", isRtl ? "text-right" : "text-left")}
    >
      {/* فیلترها */}
      <section className="bg-white rounded-lg shadow p-4">
        {filtersOpen && (
          <Form<FilterFormValues> form={form} layout="vertical" onFinish={handleSearchSubmit}>
            {/* ردیف ۱ */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Form.Item
                name="legal_entity_type_id"
                label={t("filters.legalEntityType")}
              >
                <Select
                  allowClear
                  {...selectSearchProps}
                  loading={legalEntityTypesQuery.isLoading}
                  options={mapLookupOptions(legalEntityTypesQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>

              <Form.Item name="activity_type_id" label={t("filters.activityType")}>
                <Select
                  allowClear
                  {...selectSearchProps}
                  loading={activityTypesQuery.isLoading}
                  options={mapLookupOptions(activityTypesQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>

              <Form.Item name="general_activity_id" label={t("filters.generalActivity")}>
                <Select
                  allowClear
                  {...selectSearchProps}
                  disabled={!activityTypeId}
                  loading={generalActivitiesQuery.isLoading}
                  options={mapLookupOptions(generalActivitiesQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>

              <Form.Item
                name="specific_activity_id"
                label={t("filters.specificActivity")}
              >
                <Select
                  allowClear
                  {...selectSearchProps}
                  disabled={!generalActivityId}
                  loading={specificActivitiesQuery.isLoading}
                  options={mapLookupOptions(specificActivitiesQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>
            </div>

            {/* ردیف ۲ */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Form.Item name="mobile_number" label={t("filters.mobile")}>
                <Input placeholder={t("filters.mobilePlaceholder")} />
              </Form.Item>

              <Form.Item name="phone_number" label={t("filters.phone")}>
                <Input placeholder={t("filters.phonePlaceholder")} />
              </Form.Item>

              <Form.Item name="agency_type_id" label={t("filters.agencyType")}>
                <Select
                  allowClear
                  {...selectSearchProps}
                  loading={agencyTypesQuery.isLoading}
                  options={mapLookupOptions(agencyTypesQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>

              <Form.Item name="brand_id" label={t("filters.brand")}>
                <Select
                  allowClear
                  {...selectSearchProps}
                  loading={brandsQuery.isLoading}
                  options={mapLookupOptions(brandsQuery.data)}
                  placeholder={t("common.select")}
                />
              </Form.Item>
            </div>

            {/* ردیف ۳ */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Form.Item name="brand_comment" label={t("filters.brandComment")}>
                <Input placeholder={t("filters.brandCommentPlaceholder")} />
              </Form.Item>

              <Form.Item name="activity_comment" label={t("filters.activityComment")}>
                <Input placeholder={t("filters.activityCommentPlaceholder")} />
              </Form.Item>

            
              <Form.Item name="address" label={t("filters.address")}>
                <Input placeholder={t("filters.addressPlaceholder")} />
              </Form.Item>
            </div>

            {/* ردیف ۴ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Form.Item name="name_search" label={t("filters.nameSearch")}>
                <Input placeholder={t("filters.nameSearchPlaceholder")} />
              </Form.Item>
              <Form.Item
                name="other_fields_search"
                label={t("filters.otherFieldsSearch")}
              >
                <Input placeholder={t("filters.otherFieldsSearchPlaceholder")} />
              </Form.Item>
            </div>

            {/* دکمه جستجو */}
            <div className="flex justify-center mt-4">
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-main-green !px-30"
                icon={<AiOutlineSearch />}
                loading={searchCartable.isPending}
              >
                {t("actions.search")}
              </Button>
            </div>
          </Form>
        )}

        {/* toggle فیلترها */}
        <div className="mt-4">
          <Button
            type="text"
            onClick={() => setFiltersOpen((p) => !p)}
            className="!w-full !text-xs !text-gray-600 !bg-gray-200 hover:!bg-gray-300 rounded-lg"
          >
            {filtersOpen ? t("filters.hide") : t("filters.show")}
          </Button>
        </div>
      </section>

      {/* جدول نتایج */}
      <section className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row gap-2 md:items-center md:justify-between mb-3">
          {/* مرتب‌سازی */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-gray-600">{t("sort.label")}</span>
            <Select
              size="small"
              className="min-w-[200px]"
              value={sortBy}
              onChange={handleSortByChange}
              options={[
                { value: "created_at", label: t("sort.createdAt") },
                { value: "updated_at", label: t("sort.updatedAt") },
                { value: "tracking_code", label: t("sort.trackingCode") },
                { value: "company_name", label: t("sort.companyName") },
                { value: "company_english_name", label: t("sort.companyEnglishName") },
                { value: "trade_name", label: t("sort.tradeName") },
                { value: "legal_entity_type", label: t("sort.legalEntityType") },
                { value: "vendor_title", label: t("sort.vendorTitle") },
                { value: "vendor_type", label: t("sort.vendorType") },
                { value: "vendor_category", label: t("sort.vendorCategory") },
                { value: "person_full_name", label: t("sort.personFullName") },
              ]}
            />

            <Button size="small" className="flex items-center gap-1" onClick={handleSortOrderToggle}>
              {sortOrder === "desc" ? <AiOutlineArrowDown /> : <AiOutlineArrowUp />}
              <span className="text-xs">{sortOrder === "desc" ? t("sort.desc") : t("sort.asc")}</span>
            </Button>
          </div>

          {/* تنظیمات جدول */}
          <div className={clsx("flex", isRtl ? "justify-start" : "justify-end")}>
            <Button
              className="!px-5 !py-4"
              size="small"
              icon={<AiOutlineSetting />}
              onClick={() => setSettingsOpen(true)}
            >
              {t("table.settings.button")}
            </Button>
          </div>
        </div>

        {searchCartable.isPending && !searchCartable.data ? (
          <div className="flex justify-center py-10">
            <Spin />
          </div>
        ) : searchCartable.isError ? (
          <Alert type="error" showIcon message={t("table.fetchError")} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table<VendorCartableItem>
                rowKey="id"
                size="middle"
                columns={columns}
                dataSource={data}
                loading={searchCartable.isPending}
                pagination={{
                  current: page,
                  pageSize,
                  total,
                  showSizeChanger: true,
                }}
                onChange={handleTableChange}
              />
            </div>
            {data.length === 0 && (
              <p className="text-xs text-gray-400 mt-2">{t("table.empty")}</p>
            )}
          </>
        )}
      </section>

      <TableSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        columnVisibility={columnVisibility}
        onApply={(next) => setColumnVisibility(next)}
      />
    </div>
  );
}

type TFunc = (key: string) => string;

interface TableSettingsModalProps {
  open: boolean;
  onClose: () => void;
  t: TFunc;
  columnVisibility: ColumnVisibility;
  onApply: (next: ColumnVisibility) => void;
}

function TableSettingsModal({
  open,
  onClose,
  t,
  columnVisibility,
  onApply,
}: TableSettingsModalProps) {
  const [localState, setLocalState] = useState<ColumnVisibility>(columnVisibility);

  useEffect(() => {
    if (open) setLocalState(columnVisibility);
  }, [open, columnVisibility]);

  const handleRadioChange = (key: ColumnKey, value: "show" | "hide") => {
    setLocalState((prev) => ({ ...prev, [key]: value === "show" }));
  };

  const handleApply = () => {
    onApply(localState);
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={t("table.settings.title")}
      destroyOnClose
      width={480}
    >
      <div className="mt-4 px-4 border-b border-gray-300 pb-2 mb-3 flex justify-around text-[0.9rem] font-semibold">
        <span>{t("table.settings.columnName")}</span>
        <span>{t("table.settings.status")}</span>
      </div>

      <div className="space-y-2 max-h-[450px] overflow-y-auto">
        {COLUMN_CONFIG.map((col) => (
          <div
            key={col.key}
            className="flex items-center justify-between bg-gray-50 border border-gray-300 rounded-md px-3 py-2"
          >
            <span className="text-xs">{t(col.labelKey)}</span>
            <Radio.Group
              size="small"
              value={localState[col.key] ? "show" : "hide"}
              onChange={(e) => handleRadioChange(col.key, e.target.value as "show" | "hide")}
            >
              <Radio value="hide" className="text-xs">
                {t("table.settings.hide")}
              </Radio>
              <Radio value="show" className="text-xs">
                {t("table.settings.show")}
              </Radio>
            </Radio.Group>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <Button type="primary" className="!bg-main-green px-10" onClick={handleApply}>
          {t("table.settings.apply")}
        </Button>
      </div>
    </Modal>
  );
}


