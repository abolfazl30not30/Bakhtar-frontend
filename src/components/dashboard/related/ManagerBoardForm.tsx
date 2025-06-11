// components/ManagerBoardForm.tsx
"use client";

import React, { useState } from "react";
import {
    Select,
    Input,
    Button,
    Table,
    Divider,
    Space,
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, useForm, type FieldError } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type {ObjectSchema} from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";

/* ---------------- help ---------------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------------- fake option lists ---------------- */
const positions = [
    { value: 1, label: "مدیر" },
    { value: 2, label: "عضو هیئت مدیره" },
    { value: 3, label: "کارمند" },
];
const educationDegrees = [
    { value: 1, label: "دیپلم" },
    { value: 2, label: "کاردانی" },
    { value: 3, label: "کارشناسی" },
    { value: 4, label: "کارشناسی ارشد" },
    { value: 5, label: "دکترا" },
];

/* ---------------- internal vs external ---------------- */
const isDomestic = true; // ← اگر false شود، فیلد پاسپورت جایگزین کد ملی می‌شود

/* ---------------- record type ---------------- */
interface BoardMember {
    id: number;
    position_id: number;
    first_name: string;
    last_name: string;
    national_id?: string;
    passport_number?: string;
    education_degree_id: number;
    phone_number: string;
    mobile_number: string;
    email?: string;
    comments?: string;
}

/* ---------------- validation schema ---------------- */
const schema: ObjectSchema<Omit<BoardMember, "id">> = yup
    .object({
        position_id: yup.number().required("سمت الزامی است"),
        first_name: yup.string().required("نام الزامی است"),
        last_name: yup.string().required("نام خانوادگی الزامی است"),

        national_id: yup.string().when([], {
            is: () => isDomestic,
            then: (s) => s.matches(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد").required("کد ملی الزامی است"),
            otherwise: (s) => s.optional().nullable(),
        }),
        passport_number: yup.string().when([], {
            is: () => !isDomestic,
            then: (s) => s.required("شماره پاسپورت الزامی است"),
            otherwise: (s) => s.optional().nullable(),
        }),

        education_degree_id: yup.number().required("مدرک تحصیلی الزامی است"),
        phone_number: yup.string().required("تلفن الزامی است"),
        mobile_number: yup.string().required("شماره همراه الزامی است"),
        email: yup.string().email("ایمیل نامعتبر است").optional(),
        comments: yup.string().max(500).optional(),
    })
    .required();

/* ---------------- component ---------------- */
export default function ManagerBoardForm() {
    const [rows, setRows] = useState<BoardMember[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors },
    } = useForm<Omit<BoardMember, "id">>({
        resolver: yupResolver(schema),
        defaultValues: {
            position_id: undefined,
            first_name: "",
            last_name: "",
            national_id: "",
            passport_number: "",
            education_degree_id: undefined,
            phone_number: "",
            mobile_number: "",
            email: "",
            comments: "",
        },
    });

    const onSubmit = (data: Omit<BoardMember, "id">) => {
        if (editingId) {
            setRows((p) => p.map((r) => (r.id === editingId ? { ...r, ...data } : r)));
            toastSuccess("رکورد ویرایش شد");
            setEditingId(null);
        } else {
            setRows((p) => [...p, { id: Date.now(), ...data }]);
            toastSuccess("رکورد ذخیره شد");
        }
        reset();
    };

    const startEdit = (rec: BoardMember) => {
        setEditingId(rec.id);
        (Object.entries(rec) as [keyof Omit<BoardMember, "id">, unknown][]).forEach(
            ([k, v]) => setValue(k, v as never)
        );
    };
    const deleteRow = (id: number) => {
        setRows((p) => p.filter((r) => r.id !== id));
        toastSuccess("حذف شد");
    };

    /* ---------------- table ---------------- */
    const columns: ColumnsType<BoardMember> = [
        { title: "سمت", dataIndex: "position_id", render: (v) => positions.find((x) => x.value === v)?.label },
        { title: "نام", dataIndex: "first_name" },
        { title: "نام خانوادگی", dataIndex: "last_name" },
        {
            title: isDomestic ? "کد ملی" : "شماره پاسپورت",
            render: (_, r) => (isDomestic ? r.national_id : r.passport_number),
        },
        {
            title: "مدرک تحصیلی",
            dataIndex: "education_degree_id",
            render: (v) => educationDegrees.find((x) => x.value === v)?.label,
        },
        { title: "تلفن", dataIndex: "phone_number" },
        { title: "شماره همراه", dataIndex: "mobile_number" },
        {
            title: "عملیات",
            key: "actions",
            render: (_: unknown, record) => (
                <Space>
                    <Button type="text" icon={<FaPen />} onClick={() => startEdit(record)} />
                    <Button type="text" danger icon={<FaTrashCan />} onClick={() => deleteRow(record.id)} />
                </Space>
            ),
        },
    ];

    /* ---------------- UI ---------------- */
    return (
        <div dir="rtl" className="w-full">
            {/* فرم */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* ردیف ۱: سمت / نام / نام خانوادگی */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    <div>
                        <label className="block mb-1">سمت</label>
                        <Controller
                            name="position_id"
                            control={control}
                            render={({ field }) => (
                                <Select {...field} className="w-full" options={positions} placeholder="انتخاب کنید" status={getStatus(errors.position_id)} />
                            )}
                        />
                        {errors.position_id && <span className="text-xs text-red-500">{errors.position_id.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">نام</label>
                        <Controller name="first_name" control={control} render={({ field }) => <Input {...field} status={getStatus(errors.first_name)} />} />
                        {errors.first_name && <span className="text-xs text-red-500">{errors.first_name.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">نام خانوادگی</label>
                        <Controller name="last_name" control={control} render={({ field }) => <Input {...field} status={getStatus(errors.last_name)} />} />
                        {errors.last_name && <span className="text-xs text-red-500">{errors.last_name.message}</span>}
                    </div>
                </div>

                {/* ردیف ۲: کدملی/پاسپورت | مدرک تحصیلی | تلفن */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    <div>
                        <label className="block mb-1">{isDomestic ? "کد ملی" : "شماره پاسپورت"}</label>
                        <Controller
                            name={isDomestic ? "national_id" : "passport_number"}
                            control={control}
                            render={({ field }) => <Input {...field} status={getStatus(isDomestic ? errors.national_id : errors.passport_number)} />}
                        />
                        {isDomestic && errors.national_id && <span className="text-xs text-red-500">{errors.national_id.message}</span>}
                        {!isDomestic && errors.passport_number && <span className="text-xs text-red-500">{errors.passport_number.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">مدرک تحصیلی</label>
                        <Controller
                            name="education_degree_id"
                            control={control}
                            render={({ field }) => (
                                <Select {...field} className="w-full" options={educationDegrees} placeholder="انتخاب کنید" status={getStatus(errors.education_degree_id)} />
                            )}
                        />
                        {errors.education_degree_id && <span className="text-xs text-red-500">{errors.education_degree_id.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">تلفن</label>
                        <Controller name="phone_number" control={control} render={({ field }) => <Input {...field} status={getStatus(errors.phone_number)} />} />
                        {errors.phone_number && <span className="text-xs text-red-500">{errors.phone_number.message}</span>}
                    </div>
                </div>

                {/* ردیف ۳: موبایل | ایمیل */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller name="mobile_number" control={control} render={({ field }) => <Input {...field} status={getStatus(errors.mobile_number)} />} />
                        {errors.mobile_number && <span className="text-xs text-red-500">{errors.mobile_number.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller name="email" control={control} render={({ field }) => <Input {...field} status={getStatus(errors.email)} />} />
                        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
                    </div>
                </div>

                {/* توضیحات */}
                <div className="text-[0.9rem] text-right">
                    <label className="block mb-1">توضیحات</label>
                    <Controller name="comments" control={control} render={({ field }) => <Input.TextArea {...field} rows={4} />} />
                </div>

                {/* دکمه */}
                <div className="mt-6 flex justify-end">
                    <Button type="primary" htmlType="submit" className="!py-3 !px-10 !bg-main-green hover:!bg-side-green">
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
                        className="!min-w-[950px]"
                        scroll={{ x: true }}
                    />
                </div>
            </div>
        </div>
    );
}
