"use client";

import React, { useState } from "react";
import {
    Alert,
    Button,
    Divider,
    Input,
    Select,
    Space,
    Spin,
    Table
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {
    Controller,
    FieldError,
    useForm,
    useWatch
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { ObjectSchema } from "yup";
import * as yup from "yup";
import type { ColumnsType } from "antd/es/table";

import { toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import { useBrands } from "@/hooks/lookup/useLookup";
import {
    useCreateSupportedBrand,
    useDeleteSupportedBrand,
    useSupportedBrands,
    useUpdateSupportedBrand
} from "@/hooks/supportedBrands/useSupportedBrands";
import { LookupItem, SupportedBrand, SupportedBrandPayload } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";

import { useTranslations } from "next-intl";

import {useLocale} from "use-intl";

/* ---------- helpers ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- form type ---------- */
interface BrandForm {
    brand_id?: number;
    manual_brand_name?: string;
    comments?: string;
}

export default function VendorBrandForm() {
    const t = useTranslations("brands");
    const locale = useLocale()
    /* ---------- yup schema ---------- */
    const schema: ObjectSchema<BrandForm> = yup
        .object({
            brand_id: yup.number().default(null),
            manual_brand_name: yup.string().trim().default(""),
            comments: yup.string().default("")
        })
        .test(
            "brand-required",
            t("validation.brandOrManual"),
            v => !!v?.brand_id || !!v?.manual_brand_name?.trim()
        )
        .required();

    /* ---------- react-hook-form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors }
    } = useForm<BrandForm>({
        resolver: yupResolver(schema),
        defaultValues: { brand_id: undefined, manual_brand_name: "", comments: "" }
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
        isError: listError
    } = useSupportedBrands(vendorId);

    const createMut = useCreateSupportedBrand();
    const updateMut = useUpdateSupportedBrand();
    const deleteMut = useDeleteSupportedBrand();

    /* ---------- local state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    /* ---------- edit helpers ---------- */
    const startEdit = (id: number) => {
        const rec = items.find(x => x.id === id);
        if (!rec) return;
        setEditingId(id);
        setValue("brand_id", rec.brand.id);
        setValue("manual_brand_name", rec.manual_brand_name);
        setValue("comments", rec.comments);
    };

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ---------- disable cross field ---------- */
    const watchedManual = useWatch({ control, name: "manual_brand_name" });

    /* ---------- submit ---------- */
    const onSubmit = (data: BrandForm) => {
        if (!vendorId) return;

        const payload: SupportedBrandPayload = {
            vendor_id: vendorId,
            brand_id: data.brand_id!,
            manual_brand_name: data.manual_brand_name || "",
            comments: data.comments || ""
        };

        if (editingId !== null) {
            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        cancelEdit();
                    }
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess(t("toastCreateSuccess"));
                    reset();
                }
            });
        }
    };

    /* ---------- table rows ---------- */
    const rows = items.map((r: SupportedBrand) => ({
        id: r.id,
        brand_id: r.brand.id,
        brand_label: locale === "fa" ? r.brand.title : r.brand.en_title,
        manual_brand_name: r.manual_brand_name,
        comments: r.comments
    }));

    /* ---------- columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {
            title: t("table.brand"),
            render: (_, r) => (r.brand_id ? r.brand_label : r.manual_brand_name)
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
            }
        }
    ];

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

                {/* brand select & manual */}
                <div className="flex flex-col gap-4">
                    {/* brand select */}
                    <div>
                        <label className="block mb-1">{t("table.brand")}</label>
                        <Controller
                            name="brand_id"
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
                                        label: locale === "fa" ? b.title : b.en_title
                                    }))}
                                    disabled={!!watchedManual?.trim()}
                                    showSearch
                                    allowClear
                                    status={getStatus(errors.brand_id)}
                                    onChange={v => field.onChange(v ?? null)}
                                />
                            )}
                        />
                        {errors.brand_id && (
                            <span className="text-xs text-red-500">
                {errors.brand_id.message}
              </span>
                        )}

                        {/* helper text */}
                        <div className="my-3 flex flex-col text-[0.9rem] gap-3">
                            <span>{t("helper.noAgencyNeeded")}</span>
                            <span className="text-main-green">{t("helper.emailAdmin")}</span>
                        </div>
                    </div>

                    {/* manual brand name (kept commented in UI; left in code for future) */}
                    {/* <div>
            <label className="block mb-1">{t("manualBrand")}</label>
            <Controller
              name="manual_brand_name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  disabled={!!field.watch("brand_id")}
                  placeholder={t("placeholderManualBrand")}
                  status={getStatus(errors.manual_brand_name)}
                />
              )}
            />
            {errors.manual_brand_name && (
              <span className="text-xs text-red-500">
                {errors.manual_brand_name.message}
              </span>
            )}
          </div> */}

                    {/* comments */}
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
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>{t("cancel")}</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId ? "!bg-main-yellow !text-black" : "!bg-main-green"
                        }
                        disabled={
                            brandsLoading ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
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
                            rowClassName={r =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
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
