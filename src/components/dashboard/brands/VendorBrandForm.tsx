// components/VendorBrandForm.tsx
"use client";

import React, { useState } from "react";
import {
    Select,
    Input,
    Button,
    Divider,
    Table,
    Space,
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, useForm, type FieldError } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";

interface BrandRecord {
    id: number;
    brand_id: number | null;
    manual_brand_name: string;
    comments: string;
}

/* ---------- گزینه‌های نمونه برای سِلکت ---------- */
const brandOptions = [
    { value: 1, label: "سامسونگ" },
    { value: 2, label: "ال‌جی" },
    { value: 3, label: "اپل" },
];

/* ---------- کمک ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- اسکیما ---------- */
type FormValues = Omit<BrandRecord, "id">;

const schema: ObjectSchema<FormValues> = yup
    .object({
        brand_id: yup
            .number()
            .nullable()
            .default(null)
            .defined(),
        manual_brand_name: yup
            .string()
            .trim()
            .default("")
            .defined(),
        comments: yup
            .string()
            .default("")
            .defined(),
    })
    .test(
        "brand-required",
        "حداقل یکی از دو فیلد «برند» باید پر شود",
        (obj) => !!obj.brand_id || !!obj.manual_brand_name.trim()
    )
    .required();

/* ---------- کامپوننت ---------- */
export default function VendorBrandForm() {
    const [rows, setRows] = useState<BrandRecord[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    const {
        handleSubmit,
        control,
        watch,
        reset,
        setValue,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            brand_id: null,
            manual_brand_name: "",
            comments: "",
        },
    });


    const watchedBrand = watch("brand_id");

    /* ---------- رویداد ثبت ---------- */
    const onSubmit = (data: FormValues) => {
        const record: BrandRecord = {
            id: editingId ?? Date.now(),
            ...data,
        };

        if (editingId) {
            setRows((p) => p.map((r) => (r.id === editingId ? record : r)));
            toastSuccess("برند ویرایش شد");
            setEditingId(null);
        } else {
            setRows((p) => [...p, record]);
            toastSuccess("برند ذخیره شد");
        }

        reset({ brand_id: undefined, manual_brand_name: "", comments: "" });
    };

    /* ---------- ویرایش و حذف ---------- */
    const startEdit = (rec: BrandRecord) => {
        setEditingId(rec.id);
        const { ...editable } = rec;
        (Object.entries(editable) as [keyof FormValues, unknown][]).forEach(
            ([k, v]) => setValue(k, v as never)
        );
    };

    const deleteRow = (id: number) => {
        setRows((p) => p.filter((r) => r.id !== id));
        toastSuccess("حذف شد");
    };

    /* ---------- جدول ---------- */
    const columns: ColumnsType<BrandRecord> = [
        {
            title: "برند های تحت پوشش",
            render: (_, r) =>
                r.brand_id
                    ? brandOptions.find((x) => x.value === r.brand_id)?.label
                    : r.manual_brand_name,
        },
        { title: "توضیحات", dataIndex: "comments" },
        {
            title: "عملیات",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<FaPen />} onClick={() => startEdit(record)} />
                    <Button type="text" danger icon={<FaTrashCan />} onClick={() => deleteRow(record.id)} />
                </Space>
            ),
        },
    ];

    /* ---------- UI ---------- */
    return (
        <div dir="rtl" className="w-full">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-[0.9rem] text-right">
                {/* برند تحت پوشش (سِلکت) */}
                <div className="w-full md:w-1/2">
                    <label className="block mb-1">برندهای تحت پوشش</label>
                    <Controller
                        name="brand_id"
                        control={control}
                        render={({ field }) => (
                            <Select
                                {...field}
                                className="w-full"
                                allowClear
                                placeholder="انتخاب کنید"
                                options={brandOptions}
                                disabled={!!watch("manual_brand_name")?.trim()}
                                status={getStatus(errors.brand_id)}
                                onChange={(value) => field.onChange(value ?? null)}
                            />
                        )}
                    />
                    {errors.brand_id && (
                        <span className="text-xs text-red-500">{errors.brand_id.message}</span>
                    )}
                </div>
                <p className="text-xs text-gray-500 mt-[-4px]">
                    در صورتی که اقدام به ثبت نمایندگی کرده‌اید برند مربوط به آن را نیز مجدد تکمیل فرمایید
                </p>

                {/* نام برند به صورت دستی */}
                <div className="w-full md:w-1/2">
                    <label className="block mb-1">نام برند (در صورت عدم وجود)</label>
                    <Controller
                        name="manual_brand_name"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                disabled={!!watchedBrand}
                                placeholder="نام برند را وارد کنید"
                                status={getStatus(errors.manual_brand_name)}
                            />
                        )}
                    />
                    {errors.manual_brand_name && (
                        <span className="text-xs text-red-500">{errors.manual_brand_name.message}</span>
                    )}
                </div>

                {/* توضیحات */}
                <div>
                    <label className="block mb-1">توضیحات</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({ field }) => <Input.TextArea {...field} rows={4} />}
                    />
                </div>

                {/* دکمه ثبت */}
                <div className="mt-6 flex justify-end">
                    <Button
                        type="primary"
                        htmlType="submit"
                        className="!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                    >
                        {editingId ? "ویرایش اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* جدول */}
            <div className="w-full overflow-x-hidden">
                <div className="overflow-x-auto">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={rows}
                        pagination={{ pageSize: 5 }}
                        className="!min-w-[800px]"
                        scroll={{ x: true }}
                    />
                </div>
            </div>
        </div>
    );
}
