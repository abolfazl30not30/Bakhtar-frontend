// components/VendorAddressForm.tsx
"use client";

import React, { useState } from "react";
import {
    Select,
    Input,
    Button,
    Table,
    Divider,
    Space,
    Spin,
    Alert,
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {
    Controller,
    useForm,
    useWatch,
    type FieldError,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {
    useAddressTypes,
    useCountries,
    useProvinces,
    useCities,
} from "@/hooks/lookup/useLookup";
import {
    useVendorAddresses,
    useCreateAddress,
    useUpdateAddress,
    useDeleteAddress,
} from "@/hooks/addresses/useAddresses";
import { AddressPayloadPartial} from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";
import {useLocale} from "next-intl";

const getStatus = (e?: FieldError) => (e ? "error" : "");

type AddressForm = {
    address_type_id?: number ;
    country_id?: number;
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
};

/* ---------- validation schema ---------- */
const iranId = 107;

const schema: ObjectSchema<AddressForm> = yup
    .object({
        address_type_id: yup.number().required("نوع آدرس الزامی است"),
        country_id: yup.number().required("کشور الزامی است"),
        province_id: yup
            .number()
            .when("country_id", {
                is: iranId,
                then: (s) => s.required("استان الزامی است"),
                otherwise: (s) => s.optional().nullable(),
            }),
        city_id: yup
            .number()
            .when("country_id", {
                is: iranId,
                then: (s) => s.required("شهر الزامی است"),
                otherwise: (s) => s.optional().nullable(),
            }),
        district: yup
            .string()
            .when("country_id", {
                is: (v: number) => v !== iranId,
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

export default function VendorAddressForm() {
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;

    const locale = useLocale()
    
    /* ---------- form setup ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors },
    } = useForm<AddressForm>({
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

    /* ---------- lookup hooks ---------- */
    const {
        data: addressTypes = [],
        isLoading: atLoading,
    } = useAddressTypes();
    const {
        data: countries = [],
        isLoading: cLoading,
    } = useCountries();
    const selectedCountry = useWatch({ name: "country_id", control });
    const {
        data: provinces = [],
        isLoading: pLoading,
    } = useProvinces(selectedCountry);
    const selectedProvince = useWatch({ name: "province_id", control });
    const {
        data: cities = [],
        isLoading: cityLoading,
    } = useCities(selectedProvince);

    /* ---------- CRUD hooks ---------- */
    const {
        data: rows = [],
        isLoading: listLoading,
        isError: listError,
    } = useVendorAddresses(vendorId);
    const createMut = useCreateAddress();
    const updateMut = useUpdateAddress();
    const deleteMut = useDeleteAddress();


    /* ---------- editing state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const startEdit = (id: number) => {
        const rec = rows.find((r) => r.id === id);
        if (!rec) return;
        setEditingId(id);
        setValue("address_type_id",rec.address_type.id)
        setValue("country_id",  rec.country?.id   ?? undefined);
        setValue("province_id", rec.province?.id  ?? undefined);
        setValue("city_id",     rec.city?.id      ?? undefined);
        setValue("district",rec.district)
        setValue("postal_code",rec.postal_code)
        setValue("phone_number",rec.phone_number)
        setValue("phone_number_1",rec.phone_number_1)
        setValue("phone_number_2",rec.phone_number_2)
        setValue("phone_number_3",rec.phone_number_3)
        setValue("mobile_number",rec.mobile_number)
        setValue("fax",rec.fax)
        setValue("address",rec.address)
    }


    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ---------- submit handler ---------- */
    const onSubmit = (data: AddressForm) => {
        if (!vendorId) return;
        const payload: AddressPayloadPartial = {
            vendor_id: vendorId,...data
        };

        if (editingId !== null) {
            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess("آدرس ویرایش شد");
                        cancelEdit();
                    },
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess("آدرس ذخیره شد");
                    reset();
                },
            });
        }
    };

    /* ---------- table columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {
            title: "نوع آدرس",
            dataIndex: "address_type_id",
            render: (_, r) =>
                locale === "fa" ? r.address_type.title : r.address_type.en_title,
        },
        {
            title: "کشور",
            dataIndex: "country_id",
            render: (_, r) =>
                r.country
                    ? locale === "fa"
                        ? r.country.full_name
                        : r.country.en_full_name
                    : "—",
        },
        {
            title: "استان / منطقه",
            render: (_, r) =>
                r.province
                    ? locale === "fa"
                        ? r.province.full_name
                        : r.province.en_full_name
                    : r.district ?? "—",
        },
        {
            title: "شهر",
            render: (_, r) =>
                r.city
                    ? locale === "fa"
                        ? r.city.full_name
                        : r.city.en_full_name
                    : "—",
        },
        { title: "کدپستی", dataIndex: "postal_code" },
        { title: "تلفن ۱", dataIndex: "phone_number" },
        {
            title: "عملیات",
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
                            loading={
                                deleteMut.isPending &&
                                deleteMut.variables?.id === record.id
                            }
                        />
                    </Space>
                );
            },
        },
    ];

    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className="w-full text-[0.9rem] rtl:text-right ltr:text-left">
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>شما در حالت ویرایش یک آدرس هستید</span>
                                <Button size="small" onClick={cancelEdit}>
                                    خروج از ویرایش
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block mb-1">نوع آدرس</label>
                        <Controller
                            name="address_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    loading={atLoading}
                                    className="w-full"
                                    options={addressTypes.map((t) => ({
                                        value: t.id,
                                        label: t.title,
                                    }))}
                                    status={getStatus(errors.address_type_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.address_type_id && (<span className="text-xs text-red-500">{errors.address_type_id.message}</span>)}
                    </div>
                    <div>
                        <label className="block mb-1">کشور</label>
                        <Controller
                            name="country_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    loading={cLoading}
                                    className="w-full"
                                    options={countries.map((c) => ({
                                        value: c.id,
                                        label: c.full_name,
                                    }))}
                                    placeholder="کشور"
                                    status={getStatus(errors.country_id)}
                                />
                            )}
                        />
                        {errors.country_id && (<span className="text-xs text-red-500">{errors.country_id.message}</span>)}
                    </div>
                    {selectedCountry === iranId ? (
                        <div>
                            <label className="block mb-1">استان</label>
                            <Controller
                                name="province_id"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        loading={pLoading}
                                        className="w-full"
                                        options={provinces.map((p) => ({
                                            value: p.id,
                                            label: p.full_name,
                                        }))}
                                        status={getStatus(errors.province_id)}
                                    />
                                )}
                            />
                            {errors.province_id && (<span className="text-xs text-red-500">{errors.province_id.message}</span>)}
                        </div>
                    ) : (
                        <div>
                            <label className="block mb-1">منطقه</label>
                            <Controller
                                name="district"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        status={getStatus(errors.district)}
                                    />
                                )}
                            />
                            {errors.district && (<span className="text-xs text-red-500">{errors.district.message}</span>)}
                        </div>
                    )}


                    {selectedCountry === iranId && (
                        <div>
                            <label className="block mb-1">شهر</label>
                            <Controller
                                name="city_id"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        loading={cityLoading}
                                        {...field}
                                        className="w-full"
                                        options={cities.map((c) => ({
                                            value: c.id,
                                            label: c.full_name,
                                        }))}
                                        status={getStatus(errors.city_id)}
                                    />
                                )}
                            />
                            {errors.city_id && (<span className="text-xs text-red-500">{errors.city_id.message}</span>)}
                        </div>
                    )}

                    <div>
                        <label className="block mb-1">کدپستی</label>
                        <Controller
                            name="postal_code"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.postal_code)}
                                />
                            )}
                        />
                        {errors.postal_code && (<span className="text-xs text-red-500">{errors.postal_code.message}</span>)}
                    </div>
                    <div>
                        <label className="block mb-1">تلفن ۱</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.phone_number)}
                                />
                            )}
                        />
                        {errors.postal_code && (<span className="text-xs text-red-500">{errors.postal_code.message}</span>)}
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 2</label>
                        <Controller name="phone_number_1" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن ۳</label>
                        <Controller name="phone_number_2" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                    <div>
                        <label className="block mb-1">موبایل</label>
                        <Controller name="mobile_number" control={control} render={({ field }) => <Input {...field} />} />
                    </div>
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller name="fax" control={control} render={({ field }) => <Input {...field}  />} />
                    </div>
                </div>
                <div>
                    <label className="block mb-1">نشانی</label>
                    <Controller
                        name="address"
                        control={control}
                        render={({ field }) => (
                            <Input.TextArea
                                {...field}
                                rows={3}
                                status={getStatus(errors.address)}
                            />
                        )}
                    />
                    {errors.address && (<span className="text-xs text-red-500">{errors.address.message}</span>)}
                </div>

                <div className="flex justify-end gap-2">
                    {editingId !== null && <Button onClick={cancelEdit}>لغو</Button>}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={editingId ? "!bg-main-yellow" : "!bg-main-green"}
                        loading={createMut.isPending || updateMut.isPending}
                        disabled={listLoading || createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? "ثبت اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider />

            {listLoading ? (
                <Spin />
            ) : listError ? (
                <Alert type="error" showIcon message="خطا در بارگذاری آدرس‌ها" />
            ) : (
                <>
                <div className="overflow-x-auto">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={rows}
                        pagination={{ pageSize: 5 }}
                        scroll={{ x: true }}
                        rowClassName={(r) => (r.id === editingId ? "bg-yellow-100/60" : "")}
                    />
                </div>
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف آدرس"
                        content="آیا از حذف این آدرس مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null && vendorId) {
                                deleteMut.mutate(
                                    { id: toDeleteId, vendorId },
                                    { onSuccess: () => toastSuccess("آدرس حذف شد") }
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
