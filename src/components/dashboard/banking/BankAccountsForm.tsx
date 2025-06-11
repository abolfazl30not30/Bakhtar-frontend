// components/BankAccountsForm.tsx
"use client";

import React, { useState } from "react";
import {
    Input,
    Checkbox,
    Button,
    Table,
    Typography,
    Divider,
    Space,
    message,
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

/* ---------- types & validation ---------- */
export interface BankAccount {
    id: number;
    bank_name: string;
    branch: string;
    account_number: string;
    iban_number: string;
    card_number: string;
    comments?: string;
    is_primary_account: boolean;
}

const schema = yup.object({
    bank_name: yup.string().required("نام بانک الزامی است"),
    branch: yup.string().required("نام شعبه الزامی است"),
    account_number: yup
        .string()
        .matches(/^\d+$/, "فقط عدد مجاز است")
        .required("شماره حساب الزامی است"),
    iban_number: yup
        .string()
        .length(24, "شبا باید ۲۴ رقم باشد")
        .required("شماره شبا الزامی است"),
    card_number: yup
        .string()
        .length(16, "کارت باید ۱۶ رقم باشد")
        .required("شماره کارت الزامی است"),
    comments: yup.string().max(500),
    is_primary_account: yup.boolean(),
});

/* ---------- main component ---------- */
export default function BankAccountsForm() {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    /* react-hook-form */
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

    /* ---------- helpers ---------- */
    const onSubmit = (data: Omit<BankAccount, "id">) => {
        if (editingId) {
            // ویرایش
            setAccounts((prev) =>
                prev.map((acc) =>
                    acc.id === editingId ? { ...acc, ...data } : acc
                )
            );
            message.success("حساب ویرایش شد");
            setEditingId(null);
        } else {
            // افزودن
            const newAcc: BankAccount = { id: Date.now(), ...data };
            setAccounts((prev) => [...prev, newAcc]);
            message.success("حساب ذخیره شد");
        }
        reset();
    };

    const startEdit = (record: BankAccount) => {
        setEditingId(record.id);
        Object.entries(record).forEach(([k, v]) =>
            k !== "id" && setValue(k as keyof BankAccount, v as never)
        );
    };

    const deleteAccount = (id: number) => {
        setAccounts((prev) => prev.filter((acc) => acc.id !== id));
        message.success("حساب حذف شد");
    };

    /* ---------- columns for AntD Table ---------- */
    const columns = [
        { title: "نام بانک", dataIndex: "bank_name" },
        { title: "شعبه", dataIndex: "branch" },
        { title: "شماره حساب", dataIndex: "account_number" },
        { title: "شبا", dataIndex: "iban_number" },
        { title: "کارت", dataIndex: "card_number" },
        {
            title: "حساب اصلی",
            dataIndex: "is_primary_account",
            render: (val: boolean) => (val ? "بله" : "—"),
        },
        {
            title: "عملیات",
            key: "actions",
            render: (_: any, record: BankAccount) => (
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

    /* ---------- JSX ---------- */
    return (
        <div dir="rtl" className="bg-white p-6 rounded-lg shadow w-full">
            <Typography.Title level={4} className="!text-right">
                حساب‌های بانکی
            </Typography.Title>

            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* bank_name */}
                    <Controller
                        name="bank_name"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="نام بانک"
                                status={errors.bank_name ? "error" : ""}
                            />
                        )}
                    />

                    {/* branch */}
                    <Controller
                        name="branch"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="شعبه"
                                status={errors.branch ? "error" : ""}
                            />
                        )}
                    />

                    {/* account_number */}
                    <Controller
                        name="account_number"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="شماره حساب"
                                status={errors.account_number ? "error" : ""}
                            />
                        )}
                    />

                    {/* iban_number */}
                    <Controller
                        name="iban_number"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="شماره شبا"
                                status={errors.iban_number ? "error" : ""}
                            />
                        )}
                    />

                    {/* card_number */}
                    <Controller
                        name="card_number"
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                placeholder="شماره کارت"
                                status={errors.card_number ? "error" : ""}
                            />
                        )}
                    />
                </div>

                {/* comments */}
                <Controller
                    name="comments"
                    control={control}
                    render={({ field }) => (
                        <Input.TextArea
                            {...field}
                            rows={3}
                            placeholder="توضیحات"
                            status={errors.comments ? "error" : ""}
                        />
                    )}
                />

                {/* is_primary_account */}
                <Controller
                    name="is_primary_account"
                    control={control}
                    render={({ field }) => (
                        <Checkbox
                            {...field}
                            checked={field.value}
                            className="font-medium"
                        >
                            حساب اصلی
                        </Checkbox>
                    )}
                />

                {/* submit button */}
                <Button
                    type="primary"
                    htmlType="submit"
                    className="!bg-main-green hover:!bg-side-green"
                >
                    {editingId ? "ویرایش اطلاعات" : "ثبت اطلاعات"}
                </Button>
            </form>

            <Divider />

            {/* table */}
            <Table
                rowKey="id"
                columns={columns}
                dataSource={accounts}
                pagination={{ pageSize: 5 }}
                scroll={{ x: "max-content" }}
            />
        </div>
    );
}
