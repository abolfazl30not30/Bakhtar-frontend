// components/BankAccountsForm.tsx
"use client";

import React, { useState } from "react";
import {
    Input,
    Checkbox,
    Button,
    Table,
    Divider,
    Space,
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {Controller, type FieldError, useForm} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toastSuccess } from "@/lib/toast";
import type { ColumnsType } from "antd/es/table"
import {ObjectSchema} from "yup";

/* ---------- types & validation ---------- */
export interface BankAccount {
    id: number;
    bank_name: string;
    branch: string;
    account_number: string;
    iban_number: string;
    card_number: string;
    comments?: string;
    is_primary_account?: boolean;
}

const getStatus = (err?: FieldError) => (err ? "error" : "");

const schema :ObjectSchema<Omit<BankAccount, "id">>  = yup.object({
    bank_name: yup.string().required("نام بانک الزامی است"),
    branch: yup.string().required("نام شعبه الزامی است"),
    account_number: yup
        .string()
        .matches(/^\d+$/, "فقط عدد مجاز است")
        .required("شماره حساب الزامی است"),
    iban_number: yup.string().required("شماره شبا الزامی است"),
    card_number: yup.string().required("شماره کارت الزامی است"),
    comments: yup.string().max(500),
    is_primary_account: yup.boolean(),
});

/* ---------- main component ---------- */
export default function BankAccountsForm() {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors },
    } = useForm<Omit<BankAccount, "id">>({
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

    const onSubmit = (data: Omit<BankAccount, "id">) => {
        if (editingId) {
            setAccounts((prev) =>
                prev.map((acc) =>
                    acc.id === editingId ? { ...acc, ...data } : acc
                )
            );
            toastSuccess("حساب ویرایش شد");
            setEditingId(null);
        } else {
            const newAcc: BankAccount = { id: Date.now(), ...data };
            setAccounts((prev) => [...prev, newAcc]);
            toastSuccess("حساب ذخیره شد");
        }
        reset();
    };

    const startEdit = (record: BankAccount) => {
        setEditingId(record.id);

        (Object.entries(record) as [keyof Omit<BankAccount, "id">, unknown][])
            .forEach(([k, v]) => setValue(k, v as never));
    };


    const deleteAccount = (id: number) => {
        setAccounts((prev) => prev.filter((acc) => acc.id !== id));
        toastSuccess("حساب حذف شد");
    };

    const columns:ColumnsType<BankAccount> = [
        { title: "نام بانک", dataIndex: "bank_name" },
        { title: "شعبه", dataIndex: "branch" },
        { title: "شماره حساب", dataIndex: "account_number" },
        { title: "شماره شبا", dataIndex: "iban_number" },
        { title: "شماره کارت", dataIndex: "card_number" },
        {
            title: "حساب اصلی",
            dataIndex: "is_primary_account",
            render: (val: boolean) => (val ? "بله" : "—"),
        },
        {
            title: "عملیات",
            key: "actions",
            render: (_: unknown, record) => (
                <Space>
                    <Button
                        type="text"
                        icon={<FaPen />}
                        onClick={() => startEdit(record)}
                    />
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan />}
                        onClick={() => deleteAccount(record.id)}
                    />
                </Space>
            ),
        },
    ];

    return (
        <>
            <div dir="rtl" className="w-full">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="text-[0.9rem] text-right grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* نام بانک */}
                        <div>
                            <label className="block mb-1">نام بانک</label>
                            <Controller
                                name="bank_name"
                                control={control}
                                render={({ field }) => (
                                    <Input {...field} status={getStatus(errors.bank_name)} />
                                )}
                            />
                            {errors.bank_name && (
                                <span className="text-xs text-red-500">{errors.bank_name.message}</span>
                            )}
                        </div>

                        {/* شعبه */}
                        <div>
                            <label className="block mb-1">شعبه</label>
                            <Controller
                                name="branch"
                                control={control}
                                render={({ field }) => (
                                    <Input {...field} status={getStatus(errors.branch)} />
                                )}
                            />
                            {errors.branch && (
                                <span className="text-xs text-red-500">{errors.branch.message}</span>
                            )}
                        </div>

                        {/* شماره حساب */}
                        <div>
                            <label className="block mb-1">شماره حساب</label>
                            <Controller
                                name="account_number"
                                control={control}
                                render={({ field }) => (
                                    <Input {...field} status={getStatus(errors.account_number)} />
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
                                render={({ field }) => (
                                    <Input {...field} status={getStatus(errors.iban_number)} />
                                )}
                            />
                            {errors.iban_number && (
                                <span className="text-xs text-red-500">{errors.iban_number.message}</span>
                            )}
                        </div>

                        {/* شماره کارت */}
                        <div>
                            <label className="block mb-1">شماره کارت</label>
                            <Controller
                                name="card_number"
                                control={control}
                                render={({ field }) => (
                                    <Input {...field} status={getStatus(errors.card_number)} />
                                )}
                            />
                            {errors.card_number && (
                                <span className="text-xs text-red-500">{errors.card_number.message}</span>
                            )}
                        </div>

                        {/* حساب اصلی */}
                        <div className="flex items-center mt-6">
                            <Controller
                                name="is_primary_account"
                                control={control}
                                render={({ field: { value, onChange, ...rest } }) => (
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
                            render={({ field }) => (
                                <Input.TextArea
                                    {...field}
                                    rows={3}
                                    status={getStatus(errors.comments)}
                                />
                            )}
                        />
                        {errors.comments && (
                            <span className="text-xs text-red-500">{errors.comments.message}</span>
                        )}
                    </div>

                    {/* دکمه */}
                    <div className="mt-6 flex justify-end">
                        <Button
                            type="primary"
                            htmlType="submit"
                            className="!py-3 !px-8 !bg-main-green hover:!bg-side-green"
                        >
                            {editingId ? "ویرایش اطلاعات" : "درج اطلاعات"}
                        </Button>
                    </div>
                </form>

                <Divider />

                <div className="w-full overflow-x-hidden">
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={accounts}
                            pagination={{ pageSize: 5 }}
                            className="!min-w-[850px]"
                            scroll={{ x: true }}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
