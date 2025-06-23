// components/BankAccountsForm.tsx
"use client";

import React, {useCallback, useMemo, useState} from "react";
import {Alert, Button, Checkbox, Divider, Input, Space, Spin, Table,} from "antd";
import {FaPen, FaTrashCan} from "react-icons/fa6";
import {Controller, FieldError, useForm,} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import {toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {
    useBankInformations,
    useCreateBankInformation,
    useDeleteBankInformation,
    useUpdateBankInformation,
} from "@/hooks/bankInformations/useBankInformations";
import {BankAccount, BankInformationPayload} from "@/types/types";
import {useVendorStore} from "@/store/vendorStore";

const getStatus = (e?: FieldError) => (e ? "error" : "");

type BankFormValues = Omit<BankAccount, "id">;

const schema: ObjectSchema<BankFormValues> = yup
    .object({
        bank_name: yup.string().required("نام بانک الزامی است"),
        branch: yup.string().required("نام شعبه الزامی است"),
        account_number: yup
            .string()
            .matches(/^\d+$/, "فقط عدد مجاز است")
            .required("شماره حساب الزامی است"),
        iban_number: yup.string().required("شماره شبا الزامی است"),
        card_number: yup.string().required("شماره کارت الزامی است"),
        comments: yup.string().max(500),
        is_primary_account: yup.boolean().default(false),
    })
    .required();

export default function BankAccountsForm() {
    const {vendors} = useVendorStore();
    const vendorId = vendors[0]?.id;

    /* lookup و CRUD hooks */
    const {
        data: accounts = [],
        isLoading: listLoading,
        isError: listError,
    } = useBankInformations(vendorId);
    const createMut = useCreateBankInformation();
    const updateMut = useUpdateBankInformation();
    const deleteMut = useDeleteBankInformation();

    /* react-hook-form */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: {errors},
    } = useForm<BankFormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            bank_name: "",
            branch: "",
            account_number: "",
            iban_number: "",
            card_number: "",
            comments: "",
            is_primary_account: false,
        },
    });

    /* state برای ویرایش و حذف */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    /* پر کردن فرم در ویرایش */
    const startEdit = useCallback(
        (id: number) => {
            const rec = accounts.find((a) => a.id === id);
            if (!rec) return;
            setEditingId(id);
            setValue("bank_name", rec.bank_name);
            setValue("branch", rec.branch);
            setValue("account_number", rec.account_number);
            setValue("iban_number", rec.iban_number);
            setValue("card_number", rec.card_number);
            setValue("comments", rec.comments || "");
            setValue("is_primary_account", rec.is_primary_account || false);
        },
        [accounts, setValue]
    );

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ارسال فرم */
    const onSubmit = (data: BankFormValues) => {
        if (!vendorId) return;
        const payload: BankInformationPayload = {
            vendor_id: vendorId,
            comments: data.comments ?? "",
            ...data,
        };
        if (editingId !== null) {
            updateMut.mutate(
                {id: editingId, body: payload},
                {
                    onSuccess: () => {
                        toastSuccess("حساب ویرایش شد");
                        cancelEdit();
                    },
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess("حساب ذخیره شد");
                    reset();
                },
            });
        }
    };

    /* ردیف‌ها */
    const rows = useMemo(() => accounts, [accounts]);

    /* ستون‌ها */
    const columns: ColumnsType<BankAccount> = [
        {title: "نام بانک", dataIndex: "bank_name"},
        {title: "شعبه", dataIndex: "branch"},
        {title: "شماره حساب", dataIndex: "account_number"},
        {title: "شماره شبا", dataIndex: "iban_number"},
        {title: "شماره کارت", dataIndex: "card_number"},
        {
            title: "حساب اصلی",
            dataIndex: "is_primary_account",
            render: (val: boolean) => (val ? "بله" : "—"),
        },
        {
            title: "عملیات",
            key: "actions",
            render: (_: unknown, record) => {
                const isEditing = record.id === editingId;
                return (
                    <Space>
                        <Button
                            type="text"
                            icon={<FaPen/>}
                            disabled={isEditing}
                            className="!text-yellow-400"
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            icon={<FaTrashCan/>}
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
        <div dir="rtl" className="w-full">
            {/* فرم */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>شما در حالت ویرایش یک حساب هستید</span>
                                <Button size="small" onClick={cancelEdit}>
                                    خروج از ویرایش
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {/* بانک */}
                    <div>
                        <label className="block mb-1">نام بانک</label>
                        <Controller
                            name="bank_name"
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.bank_name)}
                                />
                            )}
                        />
                        {errors.bank_name && (
                            <span className="text-xs text-red-500">
                {errors.bank_name.message}
              </span>
                        )}
                    </div>

                    {/* شعبه */}
                    <div>
                        <label className="block mb-1">شعبه</label>
                        <Controller
                            name="branch"
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.branch)}
                                />
                            )}
                        />
                        {errors.branch && (
                            <span className="text-xs text-red-500">
                {errors.branch.message}
              </span>
                        )}
                    </div>

                    {/* شماره حساب */}
                    <div>
                        <label className="block mb-1">شماره حساب</label>
                        <Controller
                            name="account_number"
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.account_number)}
                                />
                            )}
                        />
                        {errors.account_number && (
                            <span className="text-xs text-red-500">
                {errors.account_number.message}
              </span>
                        )}
                    </div>

                    {/* شماره شبا */}
                    <div>
                        <label className="block mb-1">شماره شبا</label>
                        <Controller
                            name="iban_number"
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.iban_number)}
                                />
                            )}
                        />
                        {errors.iban_number && (
                            <span className="text-xs text-red-500">
                {errors.iban_number.message}
              </span>
                        )}
                    </div>

                    {/* شماره کارت */}
                    <div>
                        <label className="block mb-1">شماره کارت</label>
                        <Controller
                            name="card_number"
                            control={control}
                            render={({field}) => (
                                <Input
                                    {...field}
                                    status={getStatus(errors.card_number)}
                                />
                            )}
                        />
                        {errors.card_number && (
                            <span className="text-xs text-red-500">
                {errors.card_number.message}
              </span>
                        )}
                    </div>

                    {/* حساب اصلی */}
                    <div className="flex items-center mt-6">
                        <Controller
                            name="is_primary_account"
                            control={control}
                            render={({field: {value, onChange, ...rest}}) => (
                                <Checkbox
                                    checked={value}
                                    onChange={(e) => onChange(e.target.checked)}
                                    {...rest}
                                >
                                    حساب اصلی
                                </Checkbox>
                            )}
                        />
                    </div>
                </div>

                {/* توضیحات */}
                <div className="text-[0.9rem] text-right">
                    <label className="block mb-1">توضیحات</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({field}) => (
                            <Input.TextArea
                                {...field}
                                rows={3}
                                status={getStatus(errors.comments)}
                            />
                        )}
                    />
                    {errors.comments && (
                        <span className="text-xs text-red-500">
              {errors.comments.message}
            </span>
                    )}
                </div>

                {/* دکمه ثبت/ویرایش */}
                <div className="flex justify-end gap-2 mt-4">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>لغو</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId
                                ? "!bg-main-yellow !text-black"
                                : "!bg-main-green"
                        }
                        disabled={
                            listLoading ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? "ثبت اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* جدول */}
            {listLoading ? (
                <Spin/>
            ) : listError ? (
                <Alert type="error" showIcon message="خطا در بارگذاری اطلاعات"/>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 5}}
                            className="!min-w-[850px]"
                            scroll={{x: true}}
                            rowClassName={(r) =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف حساب"
                        content="آیا از حذف این حساب مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null && vendorId) {
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess("حذف شد")}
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


