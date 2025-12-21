"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Alert, Button, Modal, Radio, Spin, Table } from "antd";
import type { TableProps } from "antd";
import type { ColumnsType } from "antd/es/table";
import clsx from "clsx";
import { AiOutlineSetting } from "react-icons/ai";

import { useVendorsByPersonId } from "@/hooks/vendors/useVendors";
import type { Address, LookupItem, PersonProfile, VendorByPersonIdItem } from "@/types/types";

type VendorItem = VendorByPersonIdItem;

type ColumnKey =
  | "trackingCode"
  | "position"
  | "displayName"
  | "legalEntityType"
  | "city"
  | "province"
  | "activity"
  | "actions";

const COLUMN_CONFIG: { key: ColumnKey; labelKey: string }[] = [
  { key: "trackingCode", labelKey: "table.columns.trackingCode" },
  { key: "position", labelKey: "table.columns.position" },
  { key: "displayName", labelKey: "table.columns.displayName" },
  { key: "legalEntityType", labelKey: "table.columns.legalEntityType" },
  { key: "city", labelKey: "table.columns.city" },
  { key: "province", labelKey: "table.columns.province" },
  { key: "activity", labelKey: "table.columns.activity" },
  { key: "actions", labelKey: "table.columns.actions" },
];

type ColumnVisibility = Record<ColumnKey, boolean>;

const PERSON_DETAILS_TABLE_COLUMNS_STORAGE_KEY =
  "avl.admin.personDetails.table.columns.v1";

const DEFAULT_COLUMN_VISIBILITY: ColumnVisibility = {
  trackingCode: true,
  position: true,
  displayName: true,
  legalEntityType: true,
  city: true,
  province: true,
  activity: true,
  actions: true,
};

function loadColumnVisibility(): ColumnVisibility {
  if (typeof window === "undefined") return DEFAULT_COLUMN_VISIBILITY;
  try {
    const raw = window.localStorage.getItem(
      PERSON_DETAILS_TABLE_COLUMNS_STORAGE_KEY
    );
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

function isAddress(x: unknown): x is Address {
  return (
    typeof x === "object" &&
    x !== null &&
    "address" in x &&
    "is_primary_address" in x
  );
}

function getPrimaryAddress(record: VendorItem): Address | undefined {
  const list = record.addresses ?? [];
  const parsed = Array.isArray(list) ? list.filter(isAddress) : [];
  if (!parsed.length) return undefined;
  const primary = parsed.find((a) => a.is_primary_address);
  return primary ?? parsed[0];
}

function pickLookupTitle(
  locale: string,
  item?: { title?: string | null; en_title?: string | null } | null
) {
  if (!item) return "—";
  return locale === "fa" ? item.title || "—" : item.en_title || item.title || "—";
}

function valOrDash(v?: unknown) {
  if (v == null) return "—";
  const s = String(v).trim();
  return s.length ? s : "—";
}

function HeaderField({
  label,
  value,
}: {
  label: string;
  value?: unknown;
}) {
  return (
    <div className="flex rounded-md overflow-hidden border border-gray-200">
      <div className="min-w-[120px] bg-gray-100 text-gray-700 px-3 py-2 text-xs font-medium">
        {label}
      </div>
      <div className="flex-1 bg-white px-3 py-2 text-xs text-gray-800 truncate" title={String(value ?? "")}>
        {valOrDash(value)}
      </div>
    </div>
  );
}

function getPersonFullNameFromVendor(personId: number, v: VendorItem) {
  const direct = v.person;
  if (direct && direct.id === personId) {
    return `${direct.first_name ?? ""} ${direct.last_name ?? ""}`.trim();
  }

  const staff = v.staffs?.find((s) => s.person?.id === personId);
  const p = staff?.person;
  if (!p) return "";
  return `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim();
}

function getPersonProfileFromVendors(
  personId: number,
  vendors: VendorItem[]
): { person: PersonProfile; staffPhone?: string } | null {
  for (const v of vendors) {
    if (v.person && v.person.id === personId) {
      return { person: v.person };
    }
    const staff = v.staffs?.find((s) => s.person?.id === personId);
    if (staff?.person) {
      return { person: staff.person, staffPhone: staff.phone_number ?? undefined };
    }
  }
  return null;
}

function getPositionTitle(locale: string, personId: number, v: VendorItem) {
  const staff = v.staffs?.find((s) => s.person?.id === personId);
  return staff?.position ? pickLookupTitle(locale, staff.position) : "—";
}

function getDisplayName(locale: string, v: VendorItem) {
  const fullName = v.person
    ? `${v.person.first_name ?? ""} ${v.person.last_name ?? ""}`.trim()
    : "";
  return (
    v.company_name ||
    fullName ||
    v.trade_name ||
    v.company_english_name ||
    (locale === "fa" ? "—" : "—")
  );
}

function getActivityLabel(locale: string, v: VendorItem) {
  const a = v.activities && v.activities.length > 0 ? v.activities[0] : undefined;
  if (!a) return "—";
  const at = pickLookupTitle(locale, a.activity_type);
  const ga = pickLookupTitle(locale, a.general_activity);
  if (at === "—" && ga === "—") return "—";
  return `${at}${ga !== "—" ? `: ${ga}` : ""}`;
}

export default function PersonDetailsPage({ personId }: { personId: number }) {
  const locale = useLocale();
  const isRtl = locale === "fa";
  const t = useTranslations("personDetails");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>(() =>
    loadColumnVisibility()
  );

  const vendorsQuery = useVendorsByPersonId(personId, page, pageSize);
  const data = useMemo(() => vendorsQuery.data?.items ?? [], [vendorsQuery.data?.items]);
  const total = useMemo(() => vendorsQuery.data?.total ?? 0, [vendorsQuery.data?.total]);

  const fullName = useMemo(() => {
    for (const v of data) {
      const n = getPersonFullNameFromVendor(personId, v);
      if (n) return n;
    }
    return "—";
  }, [data, personId]);

  const personInfo = useMemo(() => getPersonProfileFromVendors(personId, data), [data, personId]);
  const educationLabel = useMemo(() => {
    const ed = (personInfo?.person.education_degree ?? null) as LookupItem | null;
    return pickLookupTitle(locale, ed);
  }, [locale, personInfo]);
  const nationalId = personInfo?.person.national_id ?? "—";
  const mobile =
    personInfo?.person.mobile_number ?? personInfo?.staffPhone ?? "—";

  // persist columns
  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        PERSON_DETAILS_TABLE_COLUMNS_STORAGE_KEY,
        JSON.stringify(columnVisibility)
      );
    } catch {
      // ignore
    }
  }, [columnVisibility]);

  const handleTableChange: TableProps<VendorItem>["onChange"] = (pagination) => {
    setPage(pagination.current || 1);
    setPageSize(pagination.pageSize || pageSize);
  };

  const columns: ColumnsType<VendorItem> = useMemo(() => {
    const cols: ColumnsType<VendorItem> = [];

    if (columnVisibility.trackingCode) {
      cols.push({
        title: t("table.columns.trackingCode"),
        key: "trackingCode",
        dataIndex: "tracking_code",
        render: (v: string | null) => v ?? "—",
      });
    }

    if (columnVisibility.position) {
      cols.push({
        title: t("table.columns.position"),
        key: "position",
        render: (_: unknown, record: VendorItem) => getPositionTitle(locale, personId, record),
      });
    }

    if (columnVisibility.displayName) {
      cols.push({
        title: t("table.columns.displayName"),
        key: "displayName",
        render: (_: unknown, record: VendorItem) => getDisplayName(locale, record),
      });
    }

    if (columnVisibility.legalEntityType) {
      cols.push({
        title: t("table.columns.legalEntityType"),
        key: "legalEntityType",
        render: (_: unknown, record: VendorItem) =>
          pickLookupTitle(locale, record.legal_entity_type),
      });
    }

    if (columnVisibility.city) {
      cols.push({
        title: t("table.columns.city"),
        key: "city",
        render: (_: unknown, record: VendorItem) => {
          const addr = getPrimaryAddress(record);
          const cityName =
            locale === "fa"
              ? addr?.city?.full_name ?? addr?.manual_city ?? "—"
              : addr?.city?.en_full_name ?? addr?.city?.full_name ?? addr?.manual_city ?? "—";
          return cityName || "—";
        },
      });
    }

    if (columnVisibility.province) {
      cols.push({
        title: t("table.columns.province"),
        key: "province",
        render: (_: unknown, record: VendorItem) => {
          const addr = getPrimaryAddress(record);
          const provinceName =
            locale === "fa"
              ? addr?.province?.full_name ?? addr?.manual_province ?? "—"
              : addr?.province?.en_full_name ??
                addr?.province?.full_name ??
                addr?.manual_province ??
                "—";
          return provinceName || "—";
        },
      });
    }

    if (columnVisibility.activity) {
      cols.push({
        title: t("table.columns.activity"),
        key: "activity",
        render: (_: unknown, record: VendorItem) => getActivityLabel(locale, record),
      });
    }

    if (columnVisibility.actions) {
      cols.push({
        title: t("table.columns.actions"),
        key: "actions",
        render: (_: unknown, record: VendorItem) => (
          <div
            className={clsx("flex gap-2", isRtl ? "justify-start" : "justify-end")}
          >
            <Link
              href={`/${locale}/admin/dashboard/companies/${record.id}?from=persons&personId=${personId}`}
            >
              <Button size="small" type="link">
                {t("table.actions.details")}
              </Button>
            </Link>
          </div>
        ),
      });
    }

    return cols;
  }, [columnVisibility, isRtl, locale, personId, t]);

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={clsx("w-full flex flex-col gap-4 text-sm", isRtl ? "text-right" : "text-left")}
    >
      {/* Header (only full name) */}
      <section className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-end gap-3">
          <Link href={`/${locale}/admin/dashboard/persons`}>
            <Button>{t("actions.back")}</Button>
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-3">
          <HeaderField label={t("header.fullName")} value={fullName} />
          <HeaderField label={t("header.educationDegree")} value={educationLabel} />
          <HeaderField label={t("header.nationalId")} value={nationalId} />
          <HeaderField label={t("header.mobile")} value={mobile} />
        </div>
      </section>

      {/* Table */}
      <section className="bg-white rounded-lg shadow p-4">
        {vendorsQuery.isLoading && !vendorsQuery.data ? (
          <div className="flex justify-center py-10">
            <Spin />
          </div>
        ) : vendorsQuery.isError ? (
          <Alert type="error" showIcon message={t("table.fetchError")} />
        ) : (
          <>
            <div className={clsx("flex mb-3", isRtl ? "justify-start" : "justify-end")}>
              <Button
                className="!px-5 !py-4"
                size="small"
                icon={<AiOutlineSetting />}
                onClick={() => setSettingsOpen(true)}
              >
                {t("table.settings.button")}
              </Button>
            </div>

            <div className="overflow-x-auto">
              <Table<VendorItem>
                rowKey="id"
                size="middle"
                columns={columns}
                dataSource={data}
                loading={vendorsQuery.isLoading}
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

            <TableSettingsModal
              open={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              t={t}
              columnVisibility={columnVisibility}
              onApply={(next) => setColumnVisibility(next)}
            />
          </>
        )}
      </section>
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

  React.useEffect(() => {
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


