"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
    Alert,
    Button,
    Checkbox,
    Divider,
    Input,
    Space,
    Spin,
    Table
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {
    Controller,
    FieldError,
    useForm
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {
    useBankInformations,
    useCreateBankInformation,
    useDeleteBankInformation,
    useUpdateBankInformation
} from "@/hooks/bankInformations/useBankInformations";
import { BankAccount, BankInformationPayload } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";
import { useLocale, useTranslations } from "next-intl";

const getStatus = (e?: FieldError) => (e ? "error" : "");

type BankFormValues = Omit<BankAccount, "id">;

export default function BankAccountsForm() {
    const t = useTranslations("bank");
    const locale = useLocale() as "fa" | "en";

    /* ---------- schema ---------- */
    const schema: ObjectSchema<BankFormValues> = useMemo(
        () =>
            yup
                .object({
                    bank_name: yup
                        .string()
                        .required(t("validation.bankRequired")),
                    branch: yup.string().required(t("validation.branchRequired")),
                    account_number: yup
                        .string()
                        .matches(/^\d+$/, t("validation.numbersOnly"))
                        .required(t("validation.accountRequired")),
                    iban_number: yup
                        .string()
                        .required(t("validation.ibanRequired")),
                    card_number: yup
                        .string()
                        .required(t("validation.cardRequired")),
                    comments: yup.string().max(500),
                    is_primary_account: yup.boolean().default(false)
                })
                .required(),
        [t]
    );

    /* ---------- vendor ---------- */
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;

    /* ---------- CRUD hooks ---------- */
    const {
        data: accounts = [],
        isLoading: listLoading,
        isError: listError
    } = useBankInformations(vendorId);

    const createMut = useCreateBankInformation();
    const updateMut = useUpdateBankInformation();
    const deleteMut = useDeleteBankInformation();

    /* ---------- form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors }
    } = useForm<BankFormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            bank_name: "",
            branch: "",
            account_number: "",
            iban_number: "",
            card_number: "",
            comments: "",
            is_primary_account: false
        }
    });

    /* ---------- editing state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const startEdit = useCallback(
        (id: number) => {
            const rec = accounts.find(a => a.id === id);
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

    /* ---------- submit ---------- */
    const onSubmit = (data: BankFormValues) => {
        if (!vendorId) return;
        const payload: BankInformationPayload = {
            vendor_id: vendorId,
            comments: data.comments ?? "",
            ...data
        };

        if (editingId !== null) {
            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        cancelEdit();
                    }
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess(t("toastCreateSuccess"));
                    reset();
                }
            });
        }
    };

    /* ---------- table ---------- */
    const columns: ColumnsType<BankAccount> = [
        { title: t("table.bank"), dataIndex: "bank_name" },
        { title: t("table.branch"), dataIndex: "branch" },
        { title: t("table.account"), dataIndex: "account_number" },
        { title: t("table.iban"), dataIndex: "iban_number" },
        { title: t("table.card"), dataIndex: "card_number" },
        {
            title: t("table.primary"),
            dataIndex: "is_primary_account",
            render: (val: boolean) => (val ? t("yes") : "—")
        },
        {
            title: t("table.operations"),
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
            }
        }
    ];

    /* ---------- render ---------- */
    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className={"w-full text-[0.9rem] rtl:text-right ltr:text-left"}>
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* bank name */}
                    <div>
                        <label className="block mb-1">{t("table.bank")}</label>
                        <Controller
                            name="bank_name"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.bank_name)} />
                            )}
                        />
                        {errors.bank_name && (
                            <span className="text-xs text-red-500">
                {errors.bank_name.message}
              </span>
                        )}
                    </div>

                    {/* branch */}
                    <div>
                        <label className="block mb-1">{t("table.branch")}</label>
                        <Controller
                            name="branch"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.branch)} />
                            )}
                        />
                        {errors.branch && (
                            <span className="text-xs text-red-500">
                {errors.branch.message}
              </span>
                        )}
                    </div>

                    {/* account number */}
                    <div>
                        <label className="block mb-1">{t("table.account")}</label>
                        <Controller
                            name="account_number"
                            control={control}
                            render={({ field }) => (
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

                    {/* iban */}
                    <div>
                        <label className="block mb-1">{t("table.iban")}</label>
                        <Controller
                            name="iban_number"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.iban_number)} />
                            )}
                        />
                        {errors.iban_number && (
                            <span className="text-xs text-red-500">
                {errors.iban_number.message}
              </span>
                        )}
                    </div>

                    {/* card */}
                    <div>
                        <label className="block mb-1">{t("table.card")}</label>
                        <Controller
                            name="card_number"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.card_number)} />
                            )}
                        />
                        {errors.card_number && (
                            <span className="text-xs text-red-500">
                {errors.card_number.message}
              </span>
                        )}
                    </div>

                    {/* primary account */}
                    <div className="flex items-center mt-6">
                        <Controller
                            name="is_primary_account"
                            control={control}
                            render={({ field: { value, onChange, ...rest } }) => (
                                <Checkbox
                                    checked={value}
                                    onChange={e => onChange(e.target.checked)}
                                    {...rest}
                                >
                                    {t("table.primary")}
                                </Checkbox>
                            )}
                        />
                    </div>
                </div>

                {/* comments */}
                <div className="text-[0.9rem]">
                    <label className="block mb-1">{t("table.comments")}</label>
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
                        <span className="text-xs text-red-500">
              {errors.comments.message}
            </span>
                    )}
                </div>

                {/* buttons */}
                <div className="flex justify-end gap-2 mt-4">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>{t("cancel")}</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId ? "!bg-main-yellow !text-black" : "!bg-main-green"
                        }
                        disabled={
                            listLoading || createMut.isPending || updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* table */}
            {listLoading ? (
                <Spin />
            ) : listError ? (
                <Alert type="error" showIcon message={t("fetchError")} />
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={accounts}
                            pagination={{ pageSize: 5 }}
                            className="!min-w-[850px]"
                            scroll={{ x: true }}
                            rowClassName={r =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title={t("confirmDeleteTitle")}
                        content={t("confirmDeleteContent")}
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null && vendorId) {
                                deleteMut.mutate(
                                    { id: toDeleteId, vendorId },
                                    { onSuccess: () => toastSuccess(t("toastDeleteSuccess")) }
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
