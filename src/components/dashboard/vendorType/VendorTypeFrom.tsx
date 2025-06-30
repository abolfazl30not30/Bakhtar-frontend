"use client";

import React from "react";
import { Controller, FieldError, useForm } from "react-hook-form";
import { Select, Button } from "antd";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useLocale, useTranslations } from "next-intl";

import { useVendorTypes } from "@/hooks/lookup/useLookup";
import { useVendorStore } from "@/store/vendorStore";
import { useUpdateVendor } from "@/hooks/vendors/useVendors";
import { VendorPayload } from "@/types/types";
import { toastSuccess } from "@/lib/toast";
import {ObjectSchema} from "yup";






type FormValues = {
    vendor_type_id?: number;
};

export default function VendorTypeForm() {


    /* ==== lookups ==== */
    const { data: vendorTypes = [], isLoading: vtLoading } = useVendorTypes();

    /* ==== vendor context ==== */
    const { vendors, setVendors } = useVendorStore();
    const editingVendor = vendors.length ? vendors[0] : null;
    const vendorId = editingVendor?.id;

    /* ==== i18n ==== */
    const t = useTranslations("activities");
    const locale = useLocale() as "fa" | "en";

    /* ==== mutations ==== */
    const updateVendorMut = useUpdateVendor();

    const schema : ObjectSchema<FormValues> = yup
        .object({
            vendor_type_id: yup
                .number()
                .required(t("validation.vendorTypeRequired")),
        })
        .required();
    const getStatus = (err?: FieldError) => (err ? "error" : "");

    /* ==== form ==== */
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            vendor_type_id: editingVendor?.vendor_type?.id ?? undefined,
        },
    });

    /* ==== submit ==== */
    const onSubmit = (data: FormValues) => {
        if (!vendorId || data.vendor_type_id === undefined) return;

        const body: VendorPayload = { vendor_type_id: data.vendor_type_id };

        updateVendorMut.mutate(
            { id: vendorId, body },
            {
                onSuccess: (updatedVendor) => {
                    const newVendors = vendors.map((v) =>
                        v.id === updatedVendor.id ? updatedVendor : v
                    );
                    setVendors(newVendors);
                    toastSuccess(t("toastVendorSuccess"));
                },
            }
        );
    };

    return (
        <div dir={locale==="fa" ? "rtl" : "ltr"} className="mt-3 mb-10 rtl:text-right ltr:text-left text-[0.9rem]">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="w-full md:w-1/2 flex items-end gap-5">
                    {/* ---- Select ---- */}
                    <div className="w-full">
                        <label className="block mb-1">{t("vendorType")}</label>
                        <Controller
                            name="vendor_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    loading={vtLoading}
                                    className="w-full"
                                    options={vendorTypes.map((v) => ({
                                        value: v.id,
                                        label: locale === "fa" ? v.title : v.en_title,
                                    }))}
                                    status={getStatus(errors.vendor_type_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.vendor_type_id && (<span className="text-xs text-red-500">{errors.vendor_type_id.message}</span>)}
                    </div>

                    {/* ---- Submit ---- */}
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={updateVendorMut.isPending}
                        disabled={updateVendorMut.isPending}
                        className="!bg-main-green"
                    >
                        {t("save")}
                    </Button>
                </div>
            </form>
        </div>
    );
}
