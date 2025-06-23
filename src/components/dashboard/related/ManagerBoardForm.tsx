// components/ManagerBoardForm.tsx
"use client";

import React, {useCallback, useMemo, useState} from "react";
import {Alert, Button, Divider, Input, Select, Space, Spin, Table} from "antd";
import {FaPen, FaTrashCan} from "react-icons/fa6";
import {Controller, FieldError, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import {toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {useEducationDegrees, useStaffPositions} from "@/hooks/lookup/useLookup";
import {useCreateStaff, useDeleteStaff, useStaffs, useUpdateStaff,} from "@/hooks/staffs/useStaffs";
import {LookupItem, Staff, StaffPayload} from "@/types/types";
import {useVendorStore} from "@/store/vendorStore";
import {useLocale} from "next-intl";
import {PiWarningCircleFill} from "react-icons/pi";

/* ---------- helpers ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- type ---------- */
interface StaffForm {
    position_id?: number;
    first_name?: string;
    last_name?: string;
    national_id?: string;
    passport_number?: string;
    education_degree_id?: number;
    phone_number?: string;
    mobile_number?: string;
    email?: string;
    comments?: string;
}

/* ---------- component ---------- */
export default function ManagerBoardForm() {
    /* vendor context */
    const {vendors} = useVendorStore();
    const vendor = vendors[0];
    const vendorId = vendor?.id;
    const legalEntityTypeId = vendor?.legal_entity_type?.id;
    const isDomestic = !(legalEntityTypeId === 1 || legalEntityTypeId === 2); // ایرانی؟
    const isLegal = legalEntityTypeId === 3 || legalEntityTypeId === 2;
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const locale = useLocale() as "fa" | "en";

    /* ---------- lookup queries ---------- */
    const {
        data: positions = [],
        isLoading: posLoading,
    } = useStaffPositions();

    const {
        data: degrees = [],
        isLoading: degLoading,
    } = useEducationDegrees();

    /* ---------- dynamic schema ---------- */
    const schema: ObjectSchema<StaffForm> = useMemo(
        () =>
            yup
                .object({
                    position_id: yup.number().required("سمت الزامی است"),
                    first_name: yup.string().required("نام الزامی است"),
                    last_name: yup.string().required("نام خانوادگی الزامی است"),

                    national_id: yup
                        .string()
                        .when([], {
                            is: () => isDomestic,
                            then: (s) => s.matches(/^\d{10}$/, "کد ملی باید ۱۰ رقم باشد").required("کد ملی الزامی است"),
                            otherwise: (s) => s.optional().nullable(),
                        }),
                    passport_number: yup
                        .string()
                        .when([], {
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
                .required(),
        [isDomestic]
    );

    /* ---------- react-hook-form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: {errors},
    } = useForm<StaffForm>({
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

    /* ---------- CRUD queries ---------- */
    const {
        data: staffs = [],
        isLoading: staffLoading,
        isError: staffError,
    } = useStaffs(vendorId);

    const createMut = useCreateStaff();
    const updateMut = useUpdateStaff();
    const deleteMut = useDeleteStaff();

    /* ---------- rows ---------- */
    const rows = useMemo(
        () =>
            staffs.map((s: Staff) => ({
                id: s.id,
                position_id: s.position.id,
                position_label: locale === "fa" ? s.position.title : s.position.en_title,
                first_name: s.first_name,
                last_name: s.last_name,
                national_id: s.national_id,
                passport_number: s.passport_number,
                education_degree_id: s.education_degree.id,
                education_degree_label: locale === "fa" ? s.education_degree.title : s.education_degree.en_title,
                phone_number: s.phone_number,
                mobile_number: s.mobile_number,
                email: s.email,
                comments: s.comments,
            })),
        [staffs, locale]
    );

    /* ---------- editing state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);

    const startEdit = useCallback(
        (recId: number) => {
            const rec = rows.find((r) => r.id === recId);
            if (!rec) return;

            setEditingId(rec.id);
            // fill form
            setValue("position_id", rec.position_id);
            setValue("first_name", rec.first_name);
            setValue("last_name", rec.last_name);
            setValue("national_id", rec.national_id ?? "");
            setValue("passport_number", rec.passport_number ?? "");
            setValue("education_degree_id", rec.education_degree_id);
            setValue("phone_number", rec.phone_number);
            setValue("mobile_number", rec.mobile_number);
            setValue("email", rec.email ?? "");
            setValue("comments", rec.comments ?? "");
        },
        [rows, setValue]
    );

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    // const deleteRow = useCallback(
    //     (id: number) => {
    //         if (!vendorId) return;
    //         deleteMut.mutate(
    //             { id, vendorId },
    //             { onSuccess: () => toastSuccess("حذف شد") }
    //         );
    //     },
    //     [vendorId, deleteMut]
    // );

    /* ---------- submit ---------- */
    const onSubmit = (data: StaffForm) => {
        if (!vendorId) return;

        const payload: StaffPayload = {
            vendor_id: vendorId,
            position_id: data.position_id!,
            first_name: data.first_name!,
            last_name: data.last_name!,
            national_id: data.national_id ?? "",
            passport_number: data.passport_number ?? "",
            education_degree_id: data.education_degree_id!,
            phone_number: data.phone_number!,
            mobile_number: data.mobile_number!,
            email: data.email ?? "",
            comments: data.comments ?? "",
        };

        if (editingId) {
            updateMut.mutate(
                {id: editingId, body: payload},
                {
                    onSuccess: () => {
                        toastSuccess("رکورد ویرایش شد");
                        cancelEdit();
                    },
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess("رکورد ذخیره شد");
                    reset();
                },
            });
        }
    };

    /* ---------- table columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {title: "سمت", dataIndex: "position_label"},
        {title: "نام", dataIndex: "first_name"},
        {title: "نام خانوادگی", dataIndex: "last_name"},
        {
            title: "كدملی/شماره پاسپورت",
            render: (_, r) => (r?.national_id || r?.passport_number),
        },
        {title: "مدرک تحصیلی", dataIndex: "education_degree_label"},
        {title: "تلفن", dataIndex: "phone_number"},
        {title: "شماره همراه", dataIndex: "mobile_number"},
        {
            title: "عملیات",
            key: "actions",
            render: (_: unknown, record) => {
                const isEditingRow = record.id === editingId;
                return (
                    <Space>
                        <Button
                            type="text"
                            disabled={isEditingRow}
                            className="!text-yellow-400"
                            icon={<FaPen/>}
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            disabled={isEditingRow}
                            icon={<FaTrashCan/>}
                            // به‌جای حذف مستقیم، آی‌دی را برای نمایش مودال ست می‌کنیم
                            onClick={() => setToDeleteId(record.id)}
                        />
                    </Space>
                );
            },
        },
    ];

    /* ---------- render ---------- */
    return (
        <div dir="rtl" className="w-full text-[0.9rem] text-right">
            {
                isLegal && (
                    <div className="mb-5 flex items-center gap-2">
                        <PiWarningCircleFill className="text-[1.5rem] text-main-yellow"/>
                        <span className="text-[0.8rem] text-side-green">درج اطلاعات مدیر عامل و تمام اعضای هیئت مدیره اجباری است</span>
                    </div>
                )
            }
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex items-center justify-between">
                                <span>شما در حالت ویرایش یک رکورد هستید</span>
                                <Button size="small" onClick={cancelEdit}>
                                    خروج از ویرایش
                                </Button>
                            </div>
                        }
                    />
                )}

                {/* row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
                    {/* position */}
                    <div>
                        <label className="block mb-1">سمت</label>
                        <Controller
                            name="position_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={posLoading}
                                    placeholder="انتخاب کنید"
                                    options={positions.map((p: LookupItem) => ({
                                        value: p.id,
                                        label: locale === "fa" ? p.title : p.en_title,
                                    }))}
                                    status={getStatus(errors.position_id)}
                                    allowClear
                                    showSearch
                                />
                            )}
                        />
                        {errors.position_id && (
                            <span className="text-xs text-red-500">{errors.position_id.message}</span>
                        )}
                    </div>

                    {/* first name */}
                    <div>
                        <label className="block mb-1">نام</label>
                        <Controller
                            name="first_name"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.first_name)}/>
                            )}
                        />
                        {errors.first_name && (
                            <span className="text-xs text-red-500">{errors.first_name.message}</span>
                        )}
                    </div>

                    {/* last name */}
                    <div>
                        <label className="block mb-1">نام خانوادگی</label>
                        <Controller
                            name="last_name"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.last_name)}/>
                            )}
                        />
                        {errors.last_name && (
                            <span className="text-xs text-red-500">{errors.last_name.message}</span>
                        )}
                    </div>
                </div>

                {/* row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {/* national id / passport */}
                    <div>
                        <label className="block mb-1">
                            {isDomestic ? "کد ملی" : "شماره پاسپورت"}
                        </label>
                        <Controller
                            name={isDomestic ? "national_id" : "passport_number"}
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(
                                        isDomestic ? errors.national_id : errors.passport_number
                                    )}
                                />
                            )}
                        />
                        {isDomestic && errors.national_id && (
                            <span className="text-xs text-red-500">
                {errors.national_id.message}
              </span>
                        )}
                        {!isDomestic && errors.passport_number && (
                            <span className="text-xs text-red-500">
                {errors.passport_number.message}
              </span>
                        )}
                    </div>

                    {/* degree */}
                    <div>
                        <label className="block mb-1">مدرک تحصیلی</label>
                        <Controller
                            name="education_degree_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={degLoading}
                                    placeholder="انتخاب کنید"
                                    options={degrees.map((d: LookupItem) => ({
                                        value: d.id,
                                        label: locale === "fa" ? d.title : d.en_title,
                                    }))}
                                    status={getStatus(errors.education_degree_id)}
                                    allowClear
                                    showSearch
                                />
                            )}
                        />
                        {errors.education_degree_id && (
                            <span className="text-xs text-red-500">
                {errors.education_degree_id.message}
              </span>
                        )}
                    </div>

                    {/* phone */}
                    <div>
                        <label className="block mb-1">تلفن</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.phone_number)}/>
                            )}
                        />
                        {errors.phone_number && (
                            <span className="text-xs text-red-500">
                {errors.phone_number.message}
              </span>
                        )}
                    </div>
                </div>

                {/* row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {/* mobile */}
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile_number"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.mobile_number)}/>
                            )}
                        />
                        {errors.mobile_number && (
                            <span className="text-xs text-red-500">
                {errors.mobile_number.message}
              </span>
                        )}
                    </div>

                    {/* email */}
                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.email)}/>
                            )}
                        />
                        {errors.email && (
                            <span className="text-xs text-red-500">{errors.email.message}</span>
                        )}
                    </div>
                </div>

                {/* comments */}
                <div className="text-[0.9rem] text-right">
                    <label className="block mb-1">توضیحات</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({field}) => <Input.TextArea {...field} rows={4}/>}
                    />
                </div>

                {/* buttons */}
                <div className="mt-6 flex justify-end gap-2">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>لغو</Button>
                    )}

                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId
                                ? "!py-3 !px-10 !text-black !bg-main-yellow hover:!bg-main-yellow"
                                : "!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                        }
                        disabled={
                            posLoading ||
                            degLoading ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? "ویرایش اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* table */}
            {staffLoading ? (
                <Spin/>
            ) : staffError ? (
                <Alert type="error" showIcon message="خطا در واکشی لیست پرسنل"/>
            ) : (
                <div>
                    {/* … فرم و جدول … */}
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 8}}
                            className="!min-w-[950px]"
                            scroll={{x: true}}
                            rowClassName={(record) =>
                                record.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>

                    {/* مودال تأیید حذف */}
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف سطر"
                        content="آیا از حذف این سطر مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null) {
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess("حذف شد")}
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </div>
            )}
        </div>
    );
}
