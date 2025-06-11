// components/VendorAddressForm.tsx
"use client";

import React, { useMemo, useState } from "react";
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

/* ---------- ثابت‌ها ---------- */
const iranId = 1;

/* ---------- تایپ رکورد ---------- */
interface AddressRecord {
    id: number;
    address_type_id: number;
    country_id: number;
    province_id?: number;
    city_id?: number;
    district?: string;
    postal_code: string;
    phone_number: string;
    phone_number_1?: string;
    phone_number_2?: string;
    phone_number_3?: string;
    mobile_number?: string;
    fax?: string;
    address: string;
}

/* ---------- گزینه‌های نمونه ---------- */
const addressTypes = [
    { value: 1, label: "منزل" },
    { value: 2, label: "محل کار" },
];
const countries = [
    { value: iranId, label: "ایران" },
    { value: 2, label: "ترکیه" },
    { value: 3, label: "آلمان" },
];
const provinces = [
    { value: 1, label: "تهران" },
    { value: 2, label: "قزوین" },
];
const citiesByProvince: Record<number, { value: number; label: string }[]> = {
    1: [
        { value: 1, label: "تهران" },
        { value: 2, label: "ری" },
    ],
    2: [
        { value: 3, label: "قزوین" },
        { value: 4, label: "آبیک" },
    ],
};

/* ---------- کمک‌ها ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- اسکیما ---------- */
const schema: ObjectSchema<Omit<AddressRecord, "id">> = yup
    .object({
        address_type_id: yup.number().required(),
        country_id: yup.number().required("کشور الزامی است"),

        province_id: yup.number().when("country_id", {
            is: iranId,
            then: (s) => s.required("استان الزامی است"),
            otherwise: (s) => s.optional().nullable(),
        }),
        city_id: yup.number().when("country_id", {
            is: iranId,
            then: (s) => s.required("شهر الزامی است"),
            otherwise: (s) => s.optional().nullable(),
        }),
        district: yup.string().when("country_id", {
            is: (val: number) => val !== iranId,
            then: (s) => s.required("منطقه الزامی است"),
            otherwise: (s) => s.optional(),
        }),

        postal_code: yup
            .string()
            .matches(/^\d{4,10}$/, "کدپستی نامعتبر است")
            .required("کدپستی الزامی است"),

        phone_number: yup.string().required("تلفن ۱ الزامی است"),
        phone_number_1: yup.string().optional(),
        phone_number_2: yup.string().optional(),
        phone_number_3: yup.string().optional(),
        mobile_number: yup.string().optional(),
        fax: yup.string().optional(),
        address: yup.string().required("نشانی الزامی است"),
    })
    .required();

/* ---------- کامپوننت ---------- */
export default function VendorAddressForm() {
    const [rows, setRows] = useState<AddressRecord[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    const {
        handleSubmit,
        control,
        watch,
        reset,
        setValue,
        formState: { errors },
    } = useForm<Omit<AddressRecord, "id">>({
        resolver: yupResolver(schema),
        defaultValues: {
            address_type_id: undefined,
            country_id: iranId,
            province_id: undefined,
            city_id: undefined,
            district: "",
            postal_code: "",
            phone_number: "",
            phone_number_1: "",
            phone_number_2: "",
            phone_number_3: "",
            mobile_number: "",
            fax: "",
            address: "",
        },
    });

    const selectedCountry = watch("country_id");
    const selectedProvince = watch("province_id");
    const cityOptions = useMemo(
        () => (selectedProvince ? citiesByProvince[selectedProvince] || [] : []),
        [selectedProvince]
    );

    const onSubmit = (data: Omit<AddressRecord, "id">) => {
        if (editingId) {
            setRows((p) => p.map((r) => (r.id === editingId ? { ...r, ...data } : r)));
            toastSuccess("آدرس ویرایش شد");
            setEditingId(null);
        } else {
            setRows((p) => [...p, { id: Date.now(), ...data }]);
            toastSuccess("آدرس ذخیره شد");
        }
        reset();
    };

    const startEdit = (rec: AddressRecord) => {
        setEditingId(rec.id);
        (Object.entries(rec) as [keyof Omit<AddressRecord, "id">, unknown][]).forEach(
            ([k, v]) => setValue(k, v as never)
        );
    };
    const deleteRow = (id: number) => {
        setRows((p) => p.filter((r) => r.id !== id));
        toastSuccess("حذف شد");
    };

    /* ---------- جدول ---------- */
    const columns: ColumnsType<AddressRecord> = [
        { title: "نوع آدرس", dataIndex: "address_type_id", render: (v) => addressTypes.find((x) => x.value === v)?.label },
        { title: "کشور", dataIndex: "country_id", render: (v) => countries.find((x) => x.value === v)?.label },
        {
            title: "استان / منطقه",
            render: (_, r) =>
                r.country_id === iranId
                    ? provinces.find((x) => x.value === r.province_id)?.label
                    : r.district,
        },
        {
            title: "شهر",
            render: (_, r) =>
                r.country_id === iranId
                    ? cityOptions.concat(...Object.values(citiesByProvince)).find((x) => x.value === r.city_id)?.label
                    : "—",
        },
        { title: "کدپستی", dataIndex: "postal_code" },
        { title: "تلفن ۱", dataIndex: "phone_number" },
        { title: "موبایل", dataIndex: "mobile_number" },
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

    /* ---------- UI ---------- */
    return (
        <div dir="rtl" className="w-full">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* ردیف اول: نوع آدرس / کشور / استان یا منطقه */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {/* نوع آدرس */}
                    <div>
                        <label className="block mb-1">نوع آدرس</label>
                        <Controller
                            name="address_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select className='w-full' {...field} options={addressTypes} placeholder="انتخاب کنید" status={getStatus(errors.address_type_id)} />
                            )}
                        />
                        {errors.address_type_id && <span className="text-xs text-red-500">{errors.address_type_id.message}</span>}
                    </div>

                    {/* کشور */}
                    <div>
                        <label className="block mb-1">کشور</label>
                        <Controller
                            name="country_id"
                            control={control}
                            render={({ field }) => (
                                <Select className='w-full' {...field} options={countries} placeholder="انتخاب کنید" status={getStatus(errors.country_id)} />
                            )}
                        />
                        {errors.country_id && <span className="text-xs text-red-500">{errors.country_id.message}</span>}
                    </div>

                    {/* استان یا منطقه */}
                    {selectedCountry === iranId ? (
                        <div>
                            <label className="block mb-1">استان</label>
                            <Controller
                                name="province_id"
                                control={control}
                                render={({ field }) => (
                                    <Select className='w-full' {...field} options={provinces} placeholder="انتخاب کنید" status={getStatus(errors.province_id)} />
                                )}
                            />
                            {errors.province_id && <span className="text-xs text-red-500">{errors.province_id.message}</span>}
                        </div>
                    ) : (
                        <div>
                            <label className="block mb-1">منطقه</label>
                            <Controller
                                name="district"
                                control={control}
                                render={({ field }) => <Input {...field} status={getStatus(errors.district)} />}
                            />
                            {errors.district && <span className="text-xs text-red-500">{errors.district.message}</span>}
                        </div>
                    )}
                </div>

                {/* ردیف دوم: شهر (ایران) یا خالی + کدپستی + تلفن ۱ */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {selectedCountry === iranId && (
                        <div>
                            <label className="block mb-1">شهر</label>
                            <Controller
                                name="city_id"
                                control={control}
                                render={({ field }) => (
                                    <Select className='w-full' {...field} options={cityOptions} placeholder="انتخاب کنید" status={getStatus(errors.city_id)} />
                                )}
                            />
                            {errors.city_id && <span className="text-xs text-red-500">{errors.city_id.message}</span>}
                        </div>
                    )}

                    <div>
                        <label className="block mb-1">کدپستی</label>
                        <Controller
                            name="postal_code"
                            control={control}
                            render={({ field }) => <Input {...field} status={getStatus(errors.postal_code)} />}
                        />
                        {errors.postal_code && <span className="text-xs text-red-500">{errors.postal_code.message}</span>}
                    </div>

                    <div>
                        <label className="block mb-1">تلفن ۱</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({ field }) => <Input {...field} status={getStatus(errors.phone_number)} />}
                        />
                        {errors.phone_number && <span className="text-xs text-red-500">{errors.phone_number.message}</span>}
                    </div>
                </div>

                {/* ردیف سوم: تلفن۲، تلفن۳، موبایل */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    <div>
                        <label className="block mb-1">تلفن ۲</label>
                        <Controller name="phone_number_1" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن ۳</label>
                        <Controller name="phone_number_2" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller name="mobile_number" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                </div>

                {/* ردیف چهارم: فکس */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller name="fax" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                </div>

                {/* نشانی */}
                <div className="text-[0.9rem] text-right">
                    <label className="block mb-1">نشانی</label>
                    <Controller
                        name="address"
                        control={control}
                        render={({ field }) => <Input.TextArea {...field} rows={4} status={getStatus(errors.address)} />}
                    />
                    {errors.address && <span className="text-xs text-red-500">{errors.address.message}</span>}
                </div>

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
                        className="!min-w-[1000px]"
                        scroll={{ x: true }}
                    />
                </div>
            </div>
        </div>
    );
}
