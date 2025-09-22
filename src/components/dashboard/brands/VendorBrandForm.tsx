"use client";

import React, { useState } from "react";
import { Alert, Button, Divider, Input, Select, Space, Spin, Table } from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, FieldError, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { ObjectSchema } from "yup";
import * as yup from "yup";
import type { ColumnsType } from "antd/es/table";

import { toastError, toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import { useBrands } from "@/hooks/lookup/useLookup";
import {
    useCreateSupportedBrandsBatch,
    useDeleteSupportedBrand,
    useSupportedBrands,
    useUpdateSupportedBrand,
} from "@/hooks/supportedBrands/useSupportedBrands";
import { LookupItem, SupportedBrand, SupportedBrandPayload } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";

import { useTranslations, useLocale } from "next-intl";

/* ---------- helpers ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- form type ---------- */
interface BrandForm {
    brand_ids?: number[];              // برای ایجاد (multi-select)
    brand_id_single?: number | null;   // برای ویرایش (single-select)
    manual_brand_name?: string | null; // بک‌اند ممکن است null برگرداند
    comments?: string;
    is_editing: boolean;               // فلگ حالت ادیت برای سنجاق‌کردن ارور روی فیلد درست
}

export default function VendorBrandForm() {
    const t = useTranslations("brands");
    const locale = useLocale();

    /* ---------- yup schema ---------- */
    const schema: ObjectSchema<BrandForm> = yup
        .object({
            brand_ids: yup.array().of(yup.number().required()).default([]),
            brand_id_single: yup.number().nullable().default(null),
            manual_brand_name: yup
                .string()
                .nullable()
                .transform((v) => (v == null ? "" : v))
                .default(""),
            comments: yup.string().default(""),
            is_editing: yup.boolean().required(),
        })
        .test({
            name: "brand-required",
            message: t("validation.brandOrManual"),
            test(value, ctx) {
                const hasSingle = value?.brand_id_single != null;
                const hasMulti = Array.isArray(value?.brand_ids) && (value?.brand_ids?.length ?? 0) > 0;

                if (hasSingle || hasMulti) return true;

                // مسیر ارور را بر اساس حالت انتخاب کن تا کنار همان Select نمایش داده شود
                const path = value?.is_editing ? "brand_id_single" : "brand_ids";
                return ctx.createError({ path, message: t("validation.brandOrManual") });
            },
        })
        .required();

    /* ---------- react-hook-form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors },
    } = useForm<BrandForm>({
        resolver: yupResolver(schema),
        defaultValues: {
            brand_ids: [],
            brand_id_single: null,
            manual_brand_name: "",
            comments: "",
            is_editing: false,
        },
    });

    /* ---------- vendor context ---------- */
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;

    /* ---------- look-up ---------- */
    const { data: brands = [], isLoading: brandsLoading } = useBrands();

    /* ---------- CRUD hooks ---------- */
    const {
        data: items = [],
        isLoading: listLoading,
        isError: listError,
    } = useSupportedBrands(vendorId);

    const updateMut = useUpdateSupportedBrand();
    const deleteMut = useDeleteSupportedBrand();
    const createBatchMut = useCreateSupportedBrandsBatch(); // ساخت دسته‌ای

    /* ---------- local state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    /* ---------- edit helpers ---------- */
    const startEdit = (id: number) => {
        const rec = items.find((x) => x.id === id);
        if (!rec) return;
        setEditingId(id);
        setValue("is_editing", true);
        setValue("brand_id_single", rec.brand.id);
        setValue("brand_ids", []); // فیلد ایجاد را خالی کن
        setValue("manual_brand_name", rec.manual_brand_name ?? "");
        setValue("comments", rec.comments ?? "");
    };

    const cancelEdit = () => {
        setEditingId(null);
        reset({
            brand_ids: [],
            brand_id_single: null,
            manual_brand_name: "",
            comments: "",
            is_editing: false,
        });
    };

    /* ---------- submit ---------- */
    const onSubmit = (data: BrandForm) => {
        if (!vendorId) return;

        if (editingId !== null) {
            // === UPDATE (single) ===
            const payload: SupportedBrandPayload = {
                vendor_id: vendorId,
                brand_id: data.brand_id_single!, // انتخاب تکی
                manual_brand_name: data.manual_brand_name || "",
                comments: data.comments || "",
            };

            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        cancelEdit();
                    },
                }
            );
        } else {
            // === CREATE (BATCH) ===
            createBatchMut.mutate(
                {
                    vendor_id: vendorId,
                    brand_ids: data.brand_ids ?? [],
                    comments: data.comments || "",
                },
                {
                    onSuccess: (res) => {
                        const createdCount = res.created?.length ?? 0;
                        const skippedCount = res.skipped?.length ?? 0;

                        if (createdCount > 0) {
                            toastSuccess(`${t("toastBatchCreated")} (${createdCount})`);
                        }
                        const details = res.skipped.map(s => `${locale === "fa" ? s.brand.brand.title : s.brand.brand.en_title}`).join(" , ");
                        if (skippedCount > 0) {
                            toastError(`${t("toastBatchSkipped")} \n ${details}`);
                        }

                        reset({
                            brand_ids: [],
                            brand_id_single: null,
                            manual_brand_name: "",
                            comments: "",
                            is_editing: false,
                        });
                    },
                }
            );
        }
    };

    /* ---------- table rows ---------- */
    const rows = items.map((r: SupportedBrand) => ({
        id: r.id,
        brand_id: r.brand.id,
        brand_label: locale === "fa" ? r.brand.title : r.brand.en_title,
        manual_brand_name: r.manual_brand_name,
        comments: r.comments,
    }));

    /* ---------- columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {
            title: t("table.brand"),
            render: (_, r) => (r.brand_id ? r.brand_label : r.manual_brand_name),
        },
        { title: t("table.comments"), dataIndex: "comments" },
        {
            title: t("table.operations"),
            key: "actions",
            render: (_: unknown, record) => {
                const isEditing = record.id === editingId;
                return (
                    <Space>
                        <Button
                            type="text"
                            icon={<FaPen />}
                            disabled={isEditing}
                            className="!text-yellow-400"
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            icon={<FaTrashCan />}
                            disabled={isEditing}
                            onClick={() => setToDeleteId(record.id)}
                        />
                    </Space>
                );
            },
        },
    ];

    // خطاهای تایپ‌شده برای نمایش کنار ورودی‌ها
    const brandIdsError: FieldError | undefined =
        (errors.brand_ids as unknown as FieldError | undefined) || undefined;
    const brandIdSingleError: FieldError | undefined =
        (errors.brand_id_single as unknown as FieldError | undefined) || undefined;

    /* ---------- render ---------- */
    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className={"w-full text-[0.9rem] rtl:text-right ltr:text-left"}>
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                {/* brand select: دو حالت مجزا */}
                <div className="flex flex-col gap-4">
                    {/* حالت ایجاد: multi-select */}
                    {editingId === null && (
                        <div>
                            <label className="block mb-1">{t("table.brand")}</label>
                            <Controller
                                name="brand_ids"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        className="w-full"
                                        loading={brandsLoading}
                                        placeholder={t("placeholderSelectBrandMulti")}
                                        filterOption={(input, option) =>
                                            (option?.label ?? "")
                                                .toString()
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        options={brands.map((b: LookupItem) => ({
                                            value: b.id,
                                            label: locale === "fa" ? b.title : b.en_title,
                                        }))}
                                        mode="multiple"
                                        allowClear
                                        maxTagCount="responsive"
                                        status={getStatus(brandIdsError)}
                                        onChange={(v) => field.onChange(v ?? [])}
                                    />
                                )}
                            />
                            {brandIdsError && (
                                <span className="text-xs text-red-500">{brandIdsError.message}</span>
                            )}

                            {/* helper text */}
                            <div className="my-3 flex flex-col text-[0.9rem] gap-3">
                                <span>{t("helper.noAgencyNeeded")}</span>
                                <span className="text-main-green">{t("helper.emailAdmin")}</span>
                            </div>
                        </div>
                    )}

                    {/* حالت ویرایش: single-select */}
                    {editingId !== null && (
                        <div>
                            <label className="block mb-1">{t("table.brand")}</label>
                            <Controller
                                name="brand_id_single"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        className="w-full"
                                        loading={brandsLoading}
                                        placeholder={t("placeholderSelectBrand")}
                                        filterOption={(input, option) =>
                                            (option?.label ?? "")
                                                .toString()
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        options={brands.map((b: LookupItem) => ({
                                            value: b.id,
                                            label: locale === "fa" ? b.title : b.en_title,
                                        }))}
                                        allowClear
                                        status={getStatus(brandIdSingleError)}
                                        onChange={(v) => field.onChange(v ?? null)}
                                    />
                                )}
                            />
                            {brandIdSingleError && (
                                <span className="text-xs text-red-500">{brandIdSingleError.message}</span>
                            )}
                        </div>
                    )}

                    {/* comments (مشترک) */}
                    <div>
                        <label className="block mb-1">{t("comments")}</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => <Input.TextArea {...field} rows={2} />}
                        />
                    </div>
                </div>

                {/* buttons */}
                <div className="flex justify-end mt-4 gap-2">
                    {editingId !== null && <Button onClick={cancelEdit}>{t("cancel")}</Button>}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={editingId ? "!bg-main-yellow !text-black" : "!bg-main-green"}
                        disabled={brandsLoading || updateMut.isPending || createBatchMut.isPending}
                        loading={updateMut.isPending || createBatchMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* table */}
            {listLoading ? (
                <Spin />
            ) : listError ? (
                <Alert type="error" showIcon message={t("fetchError")} />
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{ pageSize: 5 }}
                            className="!min-w-[800px]"
                            scroll={{ x: true }}
                            rowClassName={(r) => (r.id === editingId ? "bg-yellow-100/60" : "")}
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title={t("confirmDeleteTitle")}
                        content={t("confirmDeleteContent")}
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null) {
                                deleteMut.mutate(
                                    { id: toDeleteId, vendorId },
                                    { onSuccess: () => toastSuccess(t("toastDeleteSuccess")) }
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </>
            )}
        </div>
    );
}
