// src/components/admin/persons/PersonsPage.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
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
    AiOutlineSearch,
    AiOutlineSetting,
    AiOutlineArrowUp,
    AiOutlineArrowDown,
} from "react-icons/ai";

import { useSearchPersonCartable } from "@/hooks/persons/usePersons";

import {
    useActivityTypes,
    useGeneralActivities,
    useSpecificActivities,
    useStaffPositions,
    useBrands,
    useEducationDegrees,
    useGenders,
    useAgencyTypes,
} from "@/hooks/lookup/useLookup";

import type {
    PersonCartableSearchResponse,
    PersonCartableSortBy,
    SortOrder,
    PersonCartableSearchRequest
} from "@/types/types";

/* -------------------------------------------------- */
/* Types & configs                                    */
/* -------------------------------------------------- */

type PersonCartableItem = PersonCartableSearchResponse["items"][number];

interface FilterFormValues {
    name?: string;
    position_id?: number;
    search?: string;
    activity_type_id?: number;
    general_activity_id?: number;
    specific_activity_id?: number;
    activity_comment?: string;
    brand_id?: number;
    brand_comment?: string;
    education_degree_id?: number;
    gender_id?: number;
    agency_type_id?: number;
}

type ColumnKey =
    | "trackingCode"
    | "nationalId"
    | "fullName"
    | "position"
    | "mobile"
    | "email"
    | "companyName"
    | "legalEntityType"
    | "educationDegree"
    | "vendorTitle"
    | "tradeName";

const COLUMN_CONFIG: { key: ColumnKey; labelKey: string }[] = [
    { key: "trackingCode", labelKey: "table.columns.trackingCode" },
    { key: "nationalId", labelKey: "table.columns.nationalId" },
    { key: "fullName", labelKey: "table.columns.fullName" },
    { key: "position", labelKey: "table.columns.position" },
    { key: "mobile", labelKey: "table.columns.mobile" },
    { key: "email", labelKey: "table.columns.email" },
    { key: "companyName", labelKey: "table.columns.companyName" },
    { key: "legalEntityType", labelKey: "table.columns.legalEntityType" },
    { key: "educationDegree", labelKey: "table.columns.educationDegree" },
    { key: "vendorTitle", labelKey: "table.columns.vendorTitle" },
    { key: "tradeName", labelKey: "table.columns.tradeName" },
];

type ColumnVisibility = Record<ColumnKey, boolean>;

const PERSONS_TABLE_COLUMNS_STORAGE_KEY = "avl.admin.persons.table.columns.v1";

const DEFAULT_COLUMN_VISIBILITY: ColumnVisibility = {
    trackingCode: true,
    nationalId: true,
    fullName: true,
    position: true,
    mobile: true,
    email: false,
    companyName: true,
    legalEntityType: true,
    educationDegree: true,
    vendorTitle: false,
    tradeName: false,
};

function loadPersonsColumnVisibility(): ColumnVisibility {
    if (typeof window === "undefined") return DEFAULT_COLUMN_VISIBILITY;
    try {
        const raw = window.localStorage.getItem(PERSONS_TABLE_COLUMNS_STORAGE_KEY);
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

/* پاک‌سازی فیلترها: حذف فیلدهای undefined/"" تا body خالی نشود */
function buildFilters(values: FilterFormValues): FilterFormValues {
    const cleaned: Record<string, unknown> = {};

    Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
            cleaned[key] = value;
        }
    });

    return cleaned as FilterFormValues;
}

/* -------------------------------------------------- */
/* PersonsPage                                        */
/* -------------------------------------------------- */

export default function PersonsPage() {
    const locale = useLocale();
    const isRtl = locale === "fa";
    const t = useTranslations("persons");

    const [form] = Form.useForm<FilterFormValues>();

    const [filtersOpen, setFiltersOpen] = useState(true);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [sortBy, setSortBy] = useState<PersonCartableSortBy | undefined>(
        "created_at"
    );
    const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
    const [lastFilters, setLastFilters] = useState<FilterFormValues>({});

    const [settingsOpen, setSettingsOpen] = useState(false);
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>(() =>
        loadPersonsColumnVisibility()
    );

    useEffect(() => {
        try {
            window.localStorage.setItem(
                PERSONS_TABLE_COLUMNS_STORAGE_KEY,
                JSON.stringify(columnVisibility)
            );
        } catch {
            // ignore storage errors (private mode / quota)
        }
    }, [columnVisibility]);

    const searchCartable = useSearchPersonCartable();

    /* ---------- lookups ---------- */

    const positionsQuery = useStaffPositions();
    const activityTypesQuery = useActivityTypes();

    const activityTypeId = Form.useWatch("activity_type_id", form);
    const generalActivityId = Form.useWatch("general_activity_id", form);

    const generalActivitiesQuery = useGeneralActivities(activityTypeId);
    const specificActivitiesQuery = useSpecificActivities(generalActivityId);

    const brandsQuery = useBrands();
    const educationDegreesQuery = useEducationDegrees();
    const gendersQuery = useGenders();
    const agencyTypesQuery = useAgencyTypes();

    /* ---------- search helper ---------- */

    const doSearch = (
        filters: FilterFormValues,
        newPage = 1,
        newSize = pageSize,
        overrideSortBy?: PersonCartableSortBy,
        overrideSortOrder?: SortOrder
    ) => {
        const cleanedFilters = buildFilters(filters);
        const finalSortBy = overrideSortBy ?? sortBy;
        const finalSortOrder = overrideSortOrder ?? sortOrder;

        setLastFilters(cleanedFilters);
        setPage(newPage);
        setPageSize(newSize);

        const req: PersonCartableSearchRequest = {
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

    const handleTableChange: TableProps<PersonCartableItem>["onChange"] = (
        pagination
    ) => {
        const currentPage = pagination.current || 1;
        const currentSize = pagination.pageSize || pageSize;
        doSearch(lastFilters, currentPage, currentSize);
    };

    const handleSortByChange = (value: PersonCartableSortBy) => {
        setSortBy(value);
        doSearch(lastFilters, 1, pageSize, value, undefined);
    };

    const handleSortOrderToggle = () => {
        const next: SortOrder = sortOrder === "desc" ? "asc" : "desc";
        setSortOrder(next);
        doSearch(lastFilters, 1, pageSize, undefined, next);
    };

    /* ---------- columns ---------- */

    const columns: ColumnsType<PersonCartableItem> = useMemo(() => {
        const cols: ColumnsType<PersonCartableItem> = [];

        const getFirstStaff = (record: PersonCartableItem) =>
            record.staffs && record.staffs.length > 0 ? record.staffs[0] : undefined;

        if (columnVisibility.trackingCode) {
            cols.push({
                title: t("table.columns.trackingCode"),
                key: "trackingCode",
                render: (_: unknown, record) =>
                    getFirstStaff(record)?.vendor?.tracking_code ?? "—",
            });
        }

        if (columnVisibility.nationalId) {
            cols.push({
                title: t("table.columns.nationalId"),
                dataIndex: "national_id",
            });
        }

        if (columnVisibility.fullName) {
            cols.push({
                title: t("table.columns.fullName"),
                key: "fullName",
                render: (_: unknown, record) =>
                    `${record.first_name ?? ""} ${record.last_name ?? ""}`.trim(),
            });
        }

        if (columnVisibility.position) {
            cols.push({
                title: t("table.columns.position"),
                key: "position",
                render: (_: unknown, record) => {
                    const staff = getFirstStaff(record);
                    const pos = staff?.position;
                    if (!pos) return "—";
                    return locale === "fa"
                        ? pos.title
                        : pos.en_title || pos.title;
                },
            });
        }

        if (columnVisibility.mobile) {
            cols.push({
                title: t("table.columns.mobile"),
                key: "mobile",
                render: (_: unknown, record) => {
                    const staff = getFirstStaff(record);
                    return staff?.phone_number ?? record.mobile_number ?? "—";
                },
            });
        }

        if (columnVisibility.email) {
            cols.push({
                title: t("table.columns.email"),
                key: "email",
                render: (_: unknown, record) => {
                    const staff = getFirstStaff(record);
                    return staff?.email ?? record.email ?? "—";
                },
            });
        }

        if (columnVisibility.companyName) {
            cols.push({
                title: t("table.columns.companyName"),
                key: "companyName",
                render: (_: unknown, record) => {
                    const vendor = getFirstStaff(record)?.vendor;
                    return (
                        vendor?.company_name ||
                        vendor?.trade_name ||
                        vendor?.company_english_name ||
                        "—"
                    );
                },
            });
        }

        if (columnVisibility.legalEntityType) {
            cols.push({
                title: t("table.columns.legalEntityType"),
                key: "legalEntityType",
                render: (_: unknown, record) => {
                    const vendor = getFirstStaff(record)?.vendor;
                    const type = vendor?.legal_entity_type;
                    if (!type) return "—";
                    return locale === "fa"
                        ? type.title
                        : type.en_title || type.title;
                },
            });
        }

        // مدرک تحصیلی
        if (columnVisibility.educationDegree) {
            cols.push({
                title: t("table.columns.educationDegree"),
                key: "educationDegree",
                render: (_: unknown, record) => {
                    const ed = record.education_degree;
                    if (!ed) return "—";
                    return locale === "fa"
                        ? ed.title
                        : ed.en_title || ed.title;
                },
            });
        }

        // عنوان (vendor_title)
        if (columnVisibility.vendorTitle) {
            cols.push({
                title: t("table.columns.vendorTitle"),
                key: "vendorTitle",
                render: (_: unknown, record) => {
                    const vendor = getFirstStaff(record)?.vendor;
                    const vt = vendor?.vendor_title;
                    if (!vt) return "—";
                    return locale === "fa"
                        ? vt.title
                        : vt.en_title || vt.title;
                },
            });
        }

        // نام تجاری (trade_name)
        if (columnVisibility.tradeName) {
            cols.push({
                title: t("table.columns.tradeName"),
                key: "tradeName",
                render: (_: unknown, record) => {
                    const vendor = getFirstStaff(record)?.vendor;
                    return vendor?.trade_name || "—";
                },
            });
        }

        // اکشن‌ها: مشاهده پروفایل
        cols.push({
            title: t("table.columns.actions"),
            key: "actions",
            render: (_: unknown, record) => (
                <div
                    className={clsx(
                        "flex gap-2",
                        isRtl ? "justify-start" : "justify-end"
                    )}
                >
                    <Link href={`/${locale}/admin/dashboard/persons/${record.id}`}>
                        <Button size="small" type="link">
                            {t("table.actions.viewProfile")}
                        </Button>
                    </Link>
                </div>
            ),
        });

        return cols;
    }, [columnVisibility, t, isRtl, locale]);

    const data = searchCartable.data?.items ?? [];
    const total = searchCartable.data?.total ?? 0;

    /* ---------- options helpers ---------- */

    const mapLookupOptions = (
        items?: { id: number; title: string; en_title?: string }[]
    ) =>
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

    /* ---------- render ---------- */

    return (
        <div
            dir={isRtl ? "rtl" : "ltr"}
            className={clsx(
                "w-full flex flex-col gap-4 text-sm",
                isRtl ? "text-right" : "text-left"
            )}
        >
            {/* فیلترها */}
            <section className="bg-white rounded-lg shadow p-4">
                {filtersOpen && (
                    <Form<FilterFormValues>
                        form={form}
                        layout="vertical"
                        onFinish={handleSearchSubmit}
                    >
                        {/* ردیف ۱ */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <Form.Item name="name" label={t("filters.name")}>
                                <Input placeholder={t("filters.namePlaceholder")} />
                            </Form.Item>

                            <Form.Item name="position_id" label={t("filters.position")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={positionsQuery.isLoading}
                                    options={mapLookupOptions(positionsQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>

                            <Form.Item
                                name="activity_type_id"
                                label={t("filters.activityType")}
                            >
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={activityTypesQuery.isLoading}
                                    options={mapLookupOptions(activityTypesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>

                            <Form.Item
                                name="general_activity_id"
                                label={t("filters.generalActivity")}
                            >
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    disabled={!activityTypeId}
                                    loading={generalActivitiesQuery.isLoading}
                                    options={mapLookupOptions(generalActivitiesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                        </div>

                        {/* ردیف ۲ */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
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

                            <Form.Item
                                name="activity_comment"
                                label={t("filters.activityComment")}
                            >
                                <Input
                                    placeholder={t("filters.activityCommentPlaceholder")}
                                />
                            </Form.Item>

                            <Form.Item name="gender_id" label={t("filters.gender")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={gendersQuery.isLoading}
                                    options={mapLookupOptions(gendersQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>

                            <Form.Item
                                name="education_degree_id"
                                label={t("filters.educationDegree")}
                            >
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={educationDegreesQuery.isLoading}
                                    options={mapLookupOptions(educationDegreesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                        </div>

                        {/* ردیف ۳ */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <Form.Item
                                name="agency_type_id"
                                label={t("filters.agencyType")}
                            >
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

                            <Form.Item
                                name="brand_comment"
                                label={t("filters.brandComment")}
                            >
                                <Input placeholder={t("filters.brandCommentPlaceholder")} />
                            </Form.Item>

                            <Form.Item name="search" label={t("filters.searchText")}>
                                <Input placeholder={t("filters.searchTextPlaceholder")} />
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
                <div className="mt-4 ">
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
                        <span className="text-xs text-gray-600">
                            {t("sort.label")}
                        </span>
                        <Select
                            size="small"
                            className="min-w-[200px]"
                            value={sortBy}
                            onChange={handleSortByChange}
                            options={[
                                { value: "created_at", label: t("sort.createdAt") },
                                { value: "updated_at", label: t("sort.updatedAt") },
                                { value: "full_name", label: t("sort.fullName") },
                                { value: "first_name", label: t("sort.firstName") },
                                { value: "last_name", label: t("sort.lastName") },
                                { value: "id", label: t("sort.id") },
                                { value: "gender", label: t("sort.gender") },
                                {
                                    value: "education_degree",
                                    label: t("sort.educationDegree"),
                                },
                                {
                                    value: "vendor_company_name",
                                    label: t("sort.vendorCompanyName"),
                                },
                                {
                                    value: "legal_entity_type",
                                    label: t("sort.legalEntityType"),
                                },
                                { value: "position", label: t("sort.position") },
                            ]}
                        />

                        {/* دکمه صعودی / نزولی با فلش */}
                        <Button
                            size="small"
                            className="flex items-center gap-1"
                            onClick={handleSortOrderToggle}
                        >
                            {sortOrder === "desc" ? (
                                <AiOutlineArrowDown />
                            ) : (
                                <AiOutlineArrowUp />
                            )}
                            <span className="text-xs">
                                {sortOrder === "desc" ? t("sort.desc") : t("sort.asc")}
                            </span>
                        </Button>
                    </div>

                    {/* تنظیمات جدول */}
                    <div
                        className={clsx("flex", isRtl ? "justify-start" : "justify-end")}
                    >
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
                            <Table<PersonCartableItem>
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
                            <p className="text-xs text-gray-400 mt-2">
                                {t("table.empty")}
                            </p>
                        )}
                    </>
                )}
            </section>

            {/* Modal تنظیمات جدول */}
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

/* -------------------------------------------------- */
/* TableSettingsModal                                 */
/* -------------------------------------------------- */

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
    const [localState, setLocalState] =
        useState<ColumnVisibility>(columnVisibility);

    useEffect(() => {
        if (open) {
            setLocalState(columnVisibility);
        }
    }, [open, columnVisibility]);

    const handleRadioChange = (key: ColumnKey, value: "show" | "hide") => {
        setLocalState((prev) => ({
            ...prev,
            [key]: value === "show",
        }));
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
            <div className="mt-4  px-4 border-b border-gray-300 pb-2 mb-3 flex justify-around text-[0.9rem] font-semibold">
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
                            onChange={(e) =>
                                handleRadioChange(
                                    col.key,
                                    e.target.value as "show" | "hide"
                                )
                            }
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
                <Button
                    type="primary"
                    className="!bg-main-green px-10"
                    onClick={handleApply}
                >
                    {t("table.settings.apply")}
                </Button>
            </div>
        </Modal>
    );
}
