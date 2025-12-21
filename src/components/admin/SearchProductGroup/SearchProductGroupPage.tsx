"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Form, Input, Select, Spin } from "antd";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { AiOutlineArrowLeft, AiOutlineArrowRight, AiOutlineSearch } from "react-icons/ai";
import { HiOutlineBuildingOffice2, HiOutlineBuildingStorefront } from "react-icons/hi2";
import { IoPerson } from "react-icons/io5";
import { HiOutlineClipboardDocumentList, HiOutlineMapPin, HiOutlineTag } from "react-icons/hi2";

import { useSearchVendorCartable } from "@/hooks/vendors/useVendors";
import {
    useActivityTypes,
    useAddressTypes,
    useAgencyTypes,
    useBrands,
    useCities,
    useCountries,
    useGeneralActivities,
    useLegalEntityTypes,
    useProvinces,
    useSpecificActivities,
} from "@/hooks/lookup/useLookup";

import type {
    Address,
    PersonProfile,
    VendorCartableSearchRequest,
    VendorCartableSearchResponse,
} from "@/types/types";
import ActivitiesSection from "@/components/admin/Companies/Details/sections/ActivitiesSection";
import BrandsSection from "@/components/admin/Companies/Details/sections/BrandsSection";
import AddressesSection from "@/components/admin/Companies/Details/sections/AddressesSection";

type VendorItem = VendorCartableSearchResponse["items"][number];

interface FilterFormValues {
    legal_entity_type_id?: number;
    activity_type_id?: number;
    general_activity_id?: number;
    specific_activity_id?: number;
    agency_type_id?: number;
    address_type_id?: number;
    country_id?: number;
    province_id?: number;
    city_id?: number;
    mobile_number?: string;
    phone_number?: string;
    brand_id?: number;
    brand_comment?: string;
    activity_comment?: string;
    name_search?: string;
    other_fields_search?: string;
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
    item?: { id?: number; title?: string | null; en_title?: string | null } | null
) {
    if (!item) return "—";
    return locale === "fa" ? item.title || "—" : item.en_title || item.title || "—";
}

function getFullNameFromPerson(p: PersonProfile | null | undefined) {
    if (!p) return "";
    return `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim();
}

function isAddress(x: unknown): x is Address {
    return typeof x === "object" && x !== null && "address" in x && "is_primary_address" in x;
}

function pickPrimaryAddress(addresses: unknown[]): Address | undefined {
    const list = Array.isArray(addresses) ? addresses.filter(isAddress) : [];
    if (!list.length) return undefined;
    const primary = list.find((a) => a.is_primary_address);
    return primary ?? list[0];
}

function getCountryProvince(locale: string, record: VendorItem) {
    const addr = pickPrimaryAddress(record.addresses ?? []);
    const country =
        addr?.country != null
            ? locale === "fa"
                ? addr.country.full_name ?? addr.country.name
                : addr.country.en_full_name ?? addr.country.full_name ?? addr.country.name
            : addr?.manual_country;
    const province =
        addr?.province != null
            ? locale === "fa"
                ? addr.province.full_name ?? addr.province.name
                : addr.province.en_full_name ?? addr.province.full_name ?? addr.province.name
            : addr?.manual_province ?? addr?.district;
    const city =
        addr?.city != null
            ? locale === "fa"
                ? addr.city.full_name ?? addr.city.name
                : addr.city.en_full_name ?? addr.city.full_name ?? addr.city.name
            : addr?.manual_city ?? addr?.district;
    return {
        country: country || "—",
        province: province || "—",
        city: city || "—",
        address: addr?.address || "—",
    };
}

function getCardType(leId?: number): "company" | "store" | "person" {
    if (leId === 5) return "store";
    if (leId === 1 || leId === 4) return "person";
    return "company";
}

function VendorIcon({ type }: { type: "company" | "store" | "person" }) {
    const cls = "text-[2rem] text-[#7aa9b4]";
    if (type === "company") return <HiOutlineBuildingOffice2 className={cls} />;
    if (type === "store") return <HiOutlineBuildingStorefront className={cls} />;
    return <IoPerson className={cls} />;
}

function DetailsVendorIcon({ type }: { type: "company" | "store" | "person" }) {
    const cls = "text-[3.2rem] text-[#8fbec6]";
    if (type === "company") return <HiOutlineBuildingOffice2 className={cls} />;
    if (type === "store") return <HiOutlineBuildingStorefront className={cls} />;
    return <IoPerson className={cls} />;
}

function SectionTitleBar({
    title,
    icon,
    isRtl,
}: {
    title: string;
    icon: React.ReactNode;
    isRtl: boolean;
}) {
    return (
        <div className="bg-[#e9f6f7] rounded-xl px-4 py-1">
            <div className={clsx("flex items-center gap-", isRtl ? "flex-row justify-start" : "justify-start")}>
                <span className="w-10 h-10 rounded-lg  flex items-center justify-center text-[#0aa7a7]">
                    {icon}
                </span>
                <span className="font-bold text-[#0a6a77] text-sm leading-none">{title}</span>
            </div>
        </div>
    );
}

function ResultCard({
    item,
    active,
    locale,
    isRtl,
    detailsLabel,
    onClick,
}: {
    item: VendorItem;
    active: boolean;
    locale: string;
    isRtl: boolean;
    detailsLabel: string;
    onClick: () => void;
}) {
    const leId = item.legal_entity_type?.id;
    const type = getCardType(leId);
    const { country, province } = getCountryProvince(locale, item);

    const title =
        type === "person"
            ? getFullNameFromPerson(item.person) || "—"
            : item.company_name || item.trade_name || "—";

    const sub =
        type === "company"
            ? item.trade_name || getFullNameFromPerson(item.person) || "—"
            : type === "person"
                ? pickLookupTitle(locale, item.vendor_title) || "—"
                : ""; // store -> no subtitle

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onClick();
            }}
            className={clsx(
                "w-full border rounded-2xl px-3 py-3 bg-white hover:bg-gray-50 transition cursor-pointer select-none",
                active ? "border-main-green ring-1 ring-main-green/30" : "border-gray-200"
            )}
        >
            <div className="flex gap-3 items-start">

                {/* content */}
                <div className={clsx("min-w-0 flex-1", isRtl ? "text-right" : "text-left")}>
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">{title}</div>
                            {sub ? <div className="text-xs text-gray-600 truncate">{sub}</div> : null}
                            <div className="text-[0.72rem] text-gray-600 text-center leading-4">
                                <div className="truncate w-full">{country}</div>
                                <div className="truncate w-full">{province}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-center justify-start gap-1">
                    <VendorIcon type={type} />
                    <div className="mt-3 flex justify-start">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onClick();
                            }}
                            className="bg-gray-100 hover:bg-gray-200 transition rounded-full px-3 py-2 inline-flex items-center gap-2"
                        >
                            <span className="w-8 h-8 rounded-full bg-[#0aa7a7] text-white flex items-center justify-center">
                                {isRtl ? <AiOutlineArrowLeft /> : <AiOutlineArrowRight />}
                            </span>
                            <span className="text-sm text-gray-800">{detailsLabel}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SearchProductGroupPage() {
    const locale = useLocale();
    const isRtl = locale === "fa";
    const t = useTranslations("searchProductGroup");

    const [form] = Form.useForm<FilterFormValues>();

    const [filtersOpen, setFiltersOpen] = useState(true);

    const [items, setItems] = useState<VendorItem[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const [selected, setSelected] = useState<VendorItem | null>(null);
    const lastFiltersRef = useRef<FilterFormValues>({});
    const listRef = useRef<HTMLDivElement | null>(null);
    const loadingMoreRef = useRef(false);

    const searchMut = useSearchVendorCartable();

    // lookups
    const legalEntityTypesQuery = useLegalEntityTypes();
    const activityTypesQuery = useActivityTypes();
    const agencyTypesQuery = useAgencyTypes();
    const addressTypesQuery = useAddressTypes();
    const brandsQuery = useBrands();
    const countriesQuery = useCountries();

    const activityTypeId = Form.useWatch("activity_type_id", form);
    const generalActivityId = Form.useWatch("general_activity_id", form);
    const countryId = Form.useWatch("country_id", form);
    const provinceId = Form.useWatch("province_id", form);

    const generalActivitiesQuery = useGeneralActivities(activityTypeId);
    const specificActivitiesQuery = useSpecificActivities(generalActivityId);
    const provincesQuery = useProvinces(countryId);
    const citiesQuery = useCities(provinceId);

    const mapLookupOptions = (arr?: { id: number; title: string; en_title?: string }[]) =>
        (arr ?? []).map((x) => ({
            value: x.id,
            label: locale === "fa" ? x.title : x.en_title || x.title,
        }));

    // country / province / city lookups:
    // CountryItem / ProvinceItem / CityItem => { id, code, name, full_name, en_full_name, ... }
    const mapGeoOptions = <
        T extends {
            id: number;
            code: string;
            name: string;
            full_name: string;
            en_full_name: string;
        },
    >(
        arr?: T[]
    ) =>
        (arr ?? []).map((x) => ({
            value: x.id,
            label: isRtl ? x.full_name : x.en_full_name,
        }));

    const selectSearchProps = {
        showSearch: true,
        optionFilterProp: "label" as const,
        filterOption: (input: string, option?: { label?: React.ReactNode }) => {
            const text = String(option?.label ?? "").toLowerCase();
            return text.includes(input.trim().toLowerCase());
        },
    };

    const runSearch = (filters: FilterFormValues, nextPage: number, append: boolean) => {
        const cleaned = buildFilters(filters);
        lastFiltersRef.current = cleaned;

        const req: VendorCartableSearchRequest = {
            page: nextPage,
            size: pageSize,
            sort_by: "created_at",
            sort_order: "desc",
            ...cleaned,
        };

        searchMut.mutate(req, {
            onSuccess: (res) => {
                setTotal(res.total ?? 0);
                setPage(res.page ?? nextPage);
                setItems((prev) => (append ? [...prev, ...(res.items ?? [])] : res.items ?? []));
                if (!append) {
                    const first = (res.items ?? [])[0];
                    setSelected(first ?? null);
                    // scroll to top list
                    requestAnimationFrame(() => {
                        if (listRef.current) listRef.current.scrollTop = 0;
                    });
                } else {
                    loadingMoreRef.current = false;
                }
            },
            onError: () => {
                loadingMoreRef.current = false;
            },
        });
    };

    useEffect(() => {
        runSearch({}, 1, false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = (values: FilterFormValues) => {
        runSearch(values, 1, false);
    };

    const handleListScroll = () => {
        if (!listRef.current) return;
        if (loadingMoreRef.current) return;
        if (searchMut.isPending) return;
        if (items.length >= total) return;

        const el = listRef.current;
        const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 80;
        if (!nearBottom) return;

        loadingMoreRef.current = true;
        runSearch(lastFiltersRef.current, page + 1, true);
    };

    const selectedVendorId = selected?.id;
    const { country, province, city, address } = selected
        ? getCountryProvince(locale, selected)
        : { country: "—", province: "—", city: "—", address: "—" };

    const headerTitle = useMemo(() => {
        if (!selected) return "";
        const type = getCardType(selected.legal_entity_type?.id);
        const company = selected.company_name;
        const trade = selected.trade_name;
        const manager = getFullNameFromPerson(selected.person);
        if (type === "person") return manager || "—";
        return [company, trade, manager].filter((x) => x && String(x).trim().length).join(" - ") || "—";
    }, [selected]);

    const detailsHeader = useMemo(() => {
        if (!selected) return null;
        const type = getCardType(selected.legal_entity_type?.id);
        const company = selected.company_name || "—";
        const trade = selected.trade_name || "";
        const manager = getFullNameFromPerson(selected.person) || "—";
        const location = isRtl
            ? [country, province, city].filter((x) => x && x !== "—").join("، ")
            : [country, province, city].filter((x) => x && x !== "—").join(", ");

        const pill1 =
            type === "company"
                ? [company, trade].filter((x) => x && String(x).trim().length && x !== "—").join(" - ") || company
                : type === "store"
                    ? company
                    : manager;
        const pill2 =
            type === "company"
                ? manager
                : type === "store"
                    ? "—"
                    : pickLookupTitle(locale, selected.vendor_title);
        const pill3 = location || address || "—";

        return { type, title: headerTitle || company, pill1, pill2, pill3 };
    }, [address, city, country, headerTitle, isRtl, locale, province, selected]);

    return (
        <div dir={isRtl ? "rtl" : "ltr"} className={clsx("w-full flex flex-col gap-4 text-sm", isRtl ? "text-right" : "text-left")}>
            {/* Filters */}
            <section className="bg-white rounded-lg shadow p-4">
                {filtersOpen && (
                    <Form<FilterFormValues> form={form} layout="vertical" onFinish={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <Form.Item name="legal_entity_type_id" label={t("filters.legalEntityType")}>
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
                            <Form.Item name="specific_activity_id" label={t("filters.specificActivity")}>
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

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <Form.Item name="agency_type_id" label={t("filters.agencyType")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={agencyTypesQuery.isLoading}
                                    options={mapLookupOptions(agencyTypesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                            <Form.Item name="address_type_id" label={t("filters.addressType")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={addressTypesQuery.isLoading}
                                    options={mapLookupOptions(addressTypesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                            <Form.Item name="country_id" label={t("filters.country")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    loading={countriesQuery.isLoading}
                                    options={mapGeoOptions(countriesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                            <Form.Item name="province_id" label={t("filters.province")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    disabled={!countryId}
                                    loading={provincesQuery.isLoading}
                                    options={mapGeoOptions(provincesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <Form.Item name="city_id" label={t("filters.city")}>
                                <Select
                                    allowClear
                                    {...selectSearchProps}
                                    disabled={!provinceId}
                                    loading={citiesQuery.isLoading}
                                    options={mapGeoOptions(citiesQuery.data)}
                                    placeholder={t("common.select")}
                                />
                            </Form.Item>
                            <Form.Item name="mobile_number" label={t("filters.mobile")}>
                                <Input placeholder={t("filters.mobilePlaceholder")} />
                            </Form.Item>
                            <Form.Item name="phone_number" label={t("filters.phone")}>
                                <Input placeholder={t("filters.phonePlaceholder")} />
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

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Form.Item name="brand_comment" label={t("filters.brandComment")}>
                                <Input placeholder={t("filters.brandCommentPlaceholder")} />
                            </Form.Item>
                            <Form.Item name="activity_comment" label={t("filters.activityComment")}>
                                <Input placeholder={t("filters.activityCommentPlaceholder")} />
                            </Form.Item>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Form.Item name="name_search" label={t("filters.nameSearch")}>
                                <Input placeholder={t("filters.nameSearchPlaceholder")} />
                            </Form.Item>
                            <Form.Item name="other_fields_search" label={t("filters.otherFieldsSearch")}>
                                <Input placeholder={t("filters.otherFieldsSearchPlaceholder")} />
                            </Form.Item>
                        </div>

                        <div className="flex justify-center mt-4">
                            <Button
                                type="primary"
                                htmlType="submit"
                                className="!bg-main-green !px-30"
                                icon={<AiOutlineSearch />}
                                loading={searchMut.isPending}
                            >
                                {t("actions.search")}
                            </Button>
                        </div>
                    </Form>
                )}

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

            {/* Results + Details */}
            <section
                className={clsx(
                    "w-full flex gap-4",isRtl ? "flex-col lg:flex-row" : "flex-col lg:flex-row-reverse"
                )}
            >
                {/* 1/3 list */}
                <div className="w-full lg:w-1/3">
                    <div className="bg-white rounded-lg shadow p-3">
                        <div className="text-xs text-gray-600 mb-2 flex items-center justify-between">
                            <span>{t("results.title")}</span>
                            <span className="text-gray-400">{items.length}/{total}</span>
                        </div>

                        <div
                            ref={listRef}
                            onScroll={handleListScroll}
                            className="space-y-2 max-h-[70vh] overflow-auto pr-1"
                        >
                            {items.map((it) => (
                                <ResultCard
                                    key={it.id}
                                    item={it}
                                    active={selected?.id === it.id}
                                    locale={locale}
                                    isRtl={isRtl}
                                    detailsLabel={t("results.detailsButton")}
                                    onClick={() => setSelected(it)}
                                />
                            ))}

                            {searchMut.isPending && items.length === 0 && (
                                <div className="flex justify-center py-10">
                                    <Spin />
                                </div>
                            )}

                            {!searchMut.isPending && items.length === 0 && (
                                <div className="text-xs text-gray-400 py-6 text-center">{t("results.empty")}</div>
                            )}

                            {items.length > 0 && items.length < total && (
                                <div className="py-3 flex justify-center">
                                    <Spin spinning={searchMut.isPending} />
                                </div>
                            )}
                        </div>

                        {searchMut.isError && (
                            <div className="mt-2">
                                <Alert type="error" showIcon message={t("results.fetchError")} />
                            </div>
                        )}
                    </div>
                </div>

                {/* 2/3 details */}
                <div className="w-full lg:w-2/3">
                    <div className="bg-white rounded-lg shadow p-4">
                        {!selected ? (
                            <div className="text-xs text-gray-500">{t("details.selectPrompt")}</div>
                        ) : (
                            <>
                                {detailsHeader ? (
                                    <div className="mb-4">
                                        <div className="rounded-2xl bg-gradient-to-b from-[#fdeaa6] to-[#f7d56d] p-4">
                                            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
                                                <div className="justify-self-start">
                                                    <DetailsVendorIcon type={detailsHeader.type} />
                                                </div>

                                                <div className="justify-self-center flex items-center gap-2">
                                                    <div className="text-2xl font-bold text-[#1f1f1f]">
                                                        {detailsHeader.title}
                                                    </div>
                                                </div>

                                                <div className="justify-self-end" />
                                            </div>

                                            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <div className="bg-white/60 backdrop-blur-sm rounded-2xl px-4 py-4 text-center font-semibold text-[#1f1f1f] shadow-sm">
                                                    {detailsHeader.pill3}
                                                </div>
                                                <div className="bg-white/60 backdrop-blur-sm rounded-2xl px-4 py-4 text-center font-semibold text-[#1f1f1f] shadow-sm">
                                                    {detailsHeader.pill2}
                                                </div>
                                                <div className="bg-white/60 backdrop-blur-sm rounded-2xl px-4 py-4 text-center font-semibold text-[#1f1f1f] shadow-sm">
                                                    {detailsHeader.pill1}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : null}

                                {!selectedVendorId ? null : (
                                    <div className="space-y-4">
                                        <div>
                                            <SectionTitleBar
                                                title={t("details.activities")}
                                                isRtl={isRtl}
                                                icon={<HiOutlineClipboardDocumentList className="text-[1.35rem]" />}
                                            />
                                            <ActivitiesSection vendorId={selectedVendorId} />
                                        </div>

                                        <div>
                                            <SectionTitleBar
                                                title={t("details.brands")}
                                                isRtl={isRtl}
                                                icon={<HiOutlineTag className="text-[1.35rem]" />}
                                            />
                                            <BrandsSection vendorId={selectedVendorId} />
                                        </div>

                                        <div>
                                            <SectionTitleBar
                                                title={t("details.addresses")}
                                                isRtl={isRtl}
                                                icon={<HiOutlineMapPin className="text-[1.35rem]" />}
                                            />
                                            <AddressesSection vendorId={selectedVendorId} />
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}


