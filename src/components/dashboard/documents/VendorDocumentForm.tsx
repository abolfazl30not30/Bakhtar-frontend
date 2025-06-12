// components/VendorDocumentForm.tsx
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
} from "antd";
import { FaUpload, FaPen, FaTrashCan } from "react-icons/fa6";
import { Controller, useForm, type FieldError } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";

/* ---------- تایپ رکورد ---------- */
interface DocumentRecord {
    id: number;
    document_title: string;
    filename: string;
    comments?: string;
    document_type_id: number;
}

/* ---------- گزینه‌های نمونه ---------- */
const documentTypes = [
    { value: 1, label: "تصویر آگهی تأسیس" },
    { value: 2, label: "آخرین تغییرات روزنامه رسمی" },
    { value: 3, label: "گواهی ارزش افزوده" },
];

/* ---------- کمک ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- اسکیما ---------- */
type FormValues = Omit<DocumentRecord, "id">;

const schema: ObjectSchema<FormValues> = yup
    .object({
        document_title: yup.string().required("عنوان سند الزامی است"),
        filename: yup.string().required("فایل الزامی است"),
        comments: yup.string().optional(),
        document_type_id: yup
            .number()
            .required("نوع سند الزامی است"),
    })
    .required();

/* ---------- کامپوننت ---------- */
export default function VendorDocumentForm() {
    const [rows, setRows] = useState<DocumentRecord[]>([]);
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
            document_title: "",
            filename: "",
            comments: "",
            document_type_id: undefined,
        },
    });

    const onSubmit = (data: FormValues) => {
        const record: DocumentRecord = {
            id: editingId ?? Date.now(),
            ...data,
        };

        if (editingId) {
            setRows((p) => p.map((r) => (r.id === editingId ? record : r)));
            toastSuccess("مدرک ویرایش شد");
            setEditingId(null);
        } else {
            setRows((p) => [...p, record]);
            toastSuccess("مدرک ذخیره شد");
        }

        reset({
            document_title: "",
            filename: "",
            comments: "",
            document_type_id: undefined,
        });
    };

    const startEdit = (rec: DocumentRecord) => {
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
    const columns: ColumnsType<DocumentRecord> = [
        { title: "عنوان سند", dataIndex: "document_title" },
        {
            title: "نوع سند",
            dataIndex: "document_type_id",
            render: (v) => documentTypes.find((x) => x.value === v)?.label,
        },
        { title: "نام فایل", dataIndex: "filename" },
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
                {/* ردیف اول: عنوان سند و نوع سند */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block mb-1">عنوان سند</label>
                        <Controller
                            name="document_title"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.document_title)} />
                            )}
                        />
                        {errors.document_title && (
                            <span className="text-xs text-red-500">{errors.document_title.message}</span>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1">نوع سند</label>
                        <Controller
                            name="document_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    className="w-full"
                                    {...field}
                                    options={documentTypes}
                                    placeholder="انتخاب کنید"
                                    status={getStatus(errors.document_type_id)}
                                />
                            )}
                        />
                        {errors.document_type_id && (
                            <span className="text-xs text-red-500">{errors.document_type_id.message}</span>
                        )}
                    </div>
                </div>

                {/* دکمه آپلود فایل */}
                <div>
                    <label className="block mb-1">فایل</label>
                    <Controller
                        name="filename"
                        control={control}
                        render={({ field }) => (
                            <Upload
                                beforeUpload={(file) => {
                                    field.onChange(file.name); // فقط نام فایل ذخیره می‌شود
                                    return false; // از آپلود خودکار جلوگیری می‌کنیم
                                }}
                                showUploadList={false}
                            >
                                <Button icon={<FaUpload />} className="!py-4 !px-10 !text-main-green !bg-main-yellow !flex !items-center !gap-2">
                                    انتخاب فایل
                                </Button>
                            </Upload>
                        )}
                    />
                    {errors.filename && (
                        <span className="text-xs text-red-500">{errors.filename.message}</span>
                    )}
                    {watch("filename") && (
                        <p className="text-xs mt-1">فایل انتخاب شده: {watch("filename")}</p>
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
                        className="!min-w-[900px]"
                        scroll={{ x: true }}
                    />
                </div>
            </div>
        </div>
    );
}
