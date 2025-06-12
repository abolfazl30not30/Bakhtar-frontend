// components/VendorAgencyForm.tsx
"use client";

import React, { useState } from "react";
import {
    Select,
    Input,
    Button,
    Upload,
    Divider,
    Table,
    Space,
    Radio,
    DatePicker,
} from "antd";
import { FaUpload, FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";
import dayjs, { Dayjs } from "dayjs";

/* ---------- داده‌های ثابت ---------- */
const yesNo = [
    { label: "بله", value: true },
    { label: "خیر", value: false },
];

const brandOptions = [
    { value: 1, label: "سامسونگ" },
    { value: 2, label: "ال‌جی" },
    { value: 3, label: "اپل" },
];

const agencyTypes = [
    { value: 1, label: "نمایندگی انحصاری" },
    { value: 2, label: "نمایندگی مجاز" },
    { value: 3, label: "فروشنده عادی" },
];

/* ---------- تایپ رکورد ---------- */
interface AgencyRecord {
    id: number;
    brand_id: number | null;
    manual_brand_name: string;
    start_date: string;  // ISO
    end_date: string;    // ISO
    agency_type_id: number | null;
    filename: string;
}

/* ---------- فرم ---------- */
type FormValues = {
    brand_id: number | null;
    manual_brand_name: string;
    start_date: Dayjs | null;
    end_date: Dayjs | null;
    agency_type_id: number | null;
    filename: string;
};

/* ---------- Yup Schema ---------- */
const schema: ObjectSchema<FormValues> = yup
    .object({
        brand_id: yup.number().nullable().default(null).defined(),

        manual_brand_name: yup.string().default("").defined(),

        start_date: yup
            .mixed<Dayjs>()
            .nullable()                           // ← اجازهٔ null در مقدار پیش‌فرض
            .required("تاریخ شروع الزامی است"),   // ← ولی در ارسال نباید null باشد

        end_date: yup
            .mixed<Dayjs>()
            .nullable()
            .required("تاریخ پایان الزامی است"),

        agency_type_id: yup
            .number()
            .nullable()
            .required("نوع نمایندگی الزامی است"),

        filename: yup.string().required("فایل الزامی است"),
    })
    .test(
        "brand-required",
        "حداقل یکی از دو فیلد «برند» باید پر شود",
        (obj) => !!obj.brand_id || !!obj.manual_brand_name.trim()
    )
    .required();

/* ---------- کمک ---------- */
const getStatus = (e?: unknown) => (e ? "error" : "");

/* ---------- کامپوننت ---------- */
export default function VendorAgencyForm() {
    /* بخش سؤال‌های بله/خیر */
    const [isoCert, setIsoCert] = useState<boolean | null>(null);
    const [iranStd, setIranStd] = useState<boolean | null>(null);
    const [guarantee, setGuarantee] = useState<boolean | null>(null);
    const [warranty, setWarranty] = useState<boolean | null>(null);
    const [specStd, setSpecStd] = useState<boolean | null>(null);

    /* فرم اصلی */
    const [rows, setRows] = useState<AgencyRecord[]>([]);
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
            start_date: null,
            end_date: null,
            agency_type_id: null,
            filename: "",
        },
    });

    const wBrandId = watch("brand_id");
    const wManual = watch("manual_brand_name");

    /* ---------- رویداد ثبت ---------- */
    const onSubmit = (data: FormValues) => {
        const record: AgencyRecord = {
            id: editingId ?? Date.now(),
            brand_id: data.brand_id,
            manual_brand_name: data.manual_brand_name.trim(),
            start_date: data.start_date!.toISOString(),
            end_date: data.end_date!.toISOString(),
            agency_type_id: data.agency_type_id,
            filename: data.filename,
        };

        if (editingId) {
            setRows((p) => p.map((r) => (r.id === editingId ? record : r)));
            toastSuccess("نمایندگی ویرایش شد");
            setEditingId(null);
        } else {
            setRows((p) => [...p, record]);
            toastSuccess("نمایندگی ذخیره شد");
        }

        reset({
            brand_id: null,
            manual_brand_name: "",
            start_date: null,
            end_date: null,
            agency_type_id: null,
            filename: "",
        });
    };

    /* ---------- ویرایش و حذف ---------- */
    const startEdit = (rec: AgencyRecord) => {
        setEditingId(rec.id);
        setValue("brand_id", rec.brand_id);
        setValue("manual_brand_name", rec.manual_brand_name);
        setValue("start_date", dayjs(rec.start_date));
        setValue("end_date", dayjs(rec.end_date));
        setValue("agency_type_id", rec.agency_type_id);
        setValue("filename", rec.filename);
    };

    const deleteRow = (id: number) => {
        setRows((p) => p.filter((r) => r.id !== id));
        toastSuccess("حذف شد");
    };

    /* ---------- جدول ---------- */
    const columns: ColumnsType<AgencyRecord> = [
        {
            title: "نام برند",
            render: (_, r) =>
                r.brand_id
                    ? brandOptions.find((x) => x.value === r.brand_id)?.label
                    : r.manual_brand_name,
        },
        {
            title: "نوع نمایندگی",
            dataIndex: "agency_type_id",
            render: (v) => agencyTypes.find((x) => x.value === v)?.label,
        },
        {
            title: "تاریخ شروع",
            dataIndex: "start_date",
            render: (d) => dayjs(d).format("YYYY/MM/DD"),
        },
        {
            title: "تاریخ پایان",
            dataIndex: "end_date",
            render: (d) => dayjs(d).format("YYYY/MM/DD"),
        },
        { title: "توضیحات فایل", dataIndex: "filename" },
        {
            title: "عملیات",
            key: "actions",
            render: (_, record) => (
                <Space>
                    <Button type="text" icon={<FaPen />} onClick={() => startEdit(record)} />
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan />}
                        onClick={() => deleteRow(record.id)}
                    />
                </Space>
            ),
        },
    ];

    /* ---------- UI ---------- */
    return (
        <div dir="rtl" className="w-full space-y-6">
            {/* ==== قسمت رادیوباکس‌ها (غیرمتصل به فرم) ==== */}
            <div className="flex gap-3 space-y-2 text-[0.9rem]">
                <div className="text-right gap-6 flex flex-col gap-3">
                    <span>آیا گواهینامه‌های مدیریت کیفیت، زیست‌محیطی انرژی و ... را اخذ نموده‌اید؟</span>
                    <span>آیا محصول تولیدی دارای کد استاندارد ایران (ایران کد) می‌باشد؟</span>
                    <span>آیا محصول دارای ضمانت‌نامه کیفیت (گارانتی) می‌باشد؟</span>
                    <span>آیا محصول خدمات پس از فروش (وارنتی) دارد؟</span>
                    <span>آیا محصول تولیدی بر اساس استاندارد خاصی ارائه می‌گردد؟</span>
                </div>
                <div className="flex flex-col gap-3">
                    <Radio.Group
                        options={yesNo}
                        value={isoCert}
                        onChange={(e) => setIsoCert(e.target.value)}
                        optionType="button"
                        className="flex items-center gap-2"
                    />
                    <Radio.Group
                        options={yesNo}
                        value={iranStd}
                        onChange={(e) => setIranStd(e.target.value)}
                        optionType="button"
                        className="flex items-center gap-2"
                    />
                    <Radio.Group
                        options={yesNo}
                        value={guarantee}
                        onChange={(e) => setGuarantee(e.target.value)}
                        optionType="button"
                        className="flex items-center gap-2"
                    />
                    <Radio.Group
                        options={yesNo}
                        value={warranty}
                        onChange={(e) => setWarranty(e.target.value)}
                        optionType="button"
                        className="flex items-center gap-2"
                    />
                    <Radio.Group
                        options={yesNo}
                        value={specStd}
                        onChange={(e) => setSpecStd(e.target.value)}
                        optionType="button"
                        className="flex items-center gap-2"
                    />
                </div>
            </div>

            <Divider />

            {/* ==== فرم اصلی ==== */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-[0.9rem] text-right">
                {/* ردیف برند و نوع نمایندگی */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* برند (سِلکت) */}
                    <div>
                        <label className="block mb-1">نام برند</label>
                        <Controller
                            name="brand_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    allowClear
                                    className="w-full"
                                    placeholder="انتخاب کنید"
                                    disabled={!!wManual.trim()}
                                    options={brandOptions}
                                    status={getStatus(errors.brand_id)}
                                    onChange={(v) => field.onChange(v ?? null)}
                                />
                            )}
                        />
                        {errors.brand_id && <span className="text-xs text-red-500">{errors.brand_id.message}</span>}
                    </div>

                    {/* نام برند دستی */}
                    <div>
                        <label className="block mb-1">نام برند (در صورت عدم وجود)</label>
                        <Controller
                            name="manual_brand_name"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    allowClear
                                    disabled={!!wBrandId}
                                    placeholder="نام برند را وارد کنید"
                                    status={getStatus(errors.manual_brand_name)}
                                />
                            )}
                        />
                        {errors.manual_brand_name && (
                            <span className="text-xs text-red-500">{errors.manual_brand_name?.message}</span>
                        )}
                    </div>

                    {/* نوع نمایندگی */}
                    <div>
                        <label className="block mb-1">نوع نمایندگی</label>
                        <Controller
                            name="agency_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    placeholder="انتخاب کنید"
                                    options={agencyTypes}
                                    status={getStatus(errors.agency_type_id)}
                                />
                            )}
                        />
                        {errors.agency_type_id && (
                            <span className="text-xs text-red-500">{errors.agency_type_id.message}</span>
                        )}
                    </div>
                </div>

                {/* ردیف تاریخ‌ها و آپلود */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* تاریخ شروع */}
                    <div>
                        <label className="block mb-1">تاریخ شروع</label>
                        <Controller
                            name="start_date"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    className="w-full"
                                    {...field}
                                    status={getStatus(errors.start_date)}
                                    placeholder="انتخاب تاریخ"
                                    onChange={(d) => field.onChange(d)}
                                />
                            )}
                        />
                        {errors.start_date && (
                            <span className="text-xs text-red-500">{errors.start_date.message as string}</span>
                        )}
                    </div>

                    {/* تاریخ پایان */}
                    <div>
                        <label className="block mb-1">تاریخ پایان</label>
                        <Controller
                            name="end_date"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    className="w-full"
                                    {...field}
                                    status={getStatus(errors.end_date)}
                                    placeholder="انتخاب تاریخ"
                                    onChange={(d) => field.onChange(d)}
                                />
                            )}
                        />
                        {errors.end_date && (
                            <span className="text-xs text-red-500">{errors.end_date.message as string}</span>
                        )}
                    </div>

                    {/* دکمه آپلود */}
                    <div className="flex flex-col">
                        <label className="block mb-1 invisible md:visible">&nbsp;</label>
                        <Controller
                            name="filename"
                            control={control}
                            render={({ field }) => (
                                <Upload
                                    beforeUpload={(file) => {
                                        field.onChange(file.name);
                                        return false;
                                    }}
                                    showUploadList={false}
                                >
                                    <Button
                                        icon={<FaUpload />}
                                        className="!w-full !flex !items-center !justify-center !gap-2 !bg-main-yellow !text-main-green"
                                    >
                                        بارگذاری نامه نمایندگی یا اسناد
                                    </Button>
                                </Upload>
                            )}
                        />
                        {errors.filename && (
                            <span className="text-xs text-red-500">{errors.filename.message}</span>
                        )}
                        {watch("filename") && (
                            <span className="text-xs mt-1">فایل انتخاب شده: {watch("filename")}</span>
                        )}
                    </div>
                </div>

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

            {/* ==== جدول ==== */}
            <div className="w-full overflow-x-hidden">
                <div className="overflow-x-auto">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={rows}
                        pagination={{ pageSize: 5 }}
                        className="!min-w-[1000px]"
                        scroll={{ x: true }}
                    />
                </div>
            </div>
        </div>
    );
}
