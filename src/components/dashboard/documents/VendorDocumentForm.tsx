"use client";

import React, { useCallback, useState } from "react";
import {
    Alert,
    Button,
    Divider,
    Input,
    Select,
    Space,
    Spin,
    Table,
    Tag,
    Upload
} from "antd";
import { FaPen, FaTrashCan, FaUpload } from "react-icons/fa6";
import {
    Controller,
    FieldError,
    useForm
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastError, toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import { useDocumentTypes } from "@/hooks/lookup/useLookup";
import {
    useCreateDocument,
    useDeleteDocument,
    useDocuments,
    useUpdateDocument
} from "@/hooks/documents/useDocuments";
import { useUploadFile } from "@/hooks/fileIO/useFile";
import { downloadFile } from "@/api/files/fileService";
import { Document, DocumentPayload } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";
import { useLocale, useTranslations } from "next-intl";
import { PiWarningCircleFill } from "react-icons/pi";

const { Dragger } = Upload;
const getStatus = (e?: FieldError) => (e ? "error" : "");

interface FormValues {
    filename: string;
    comments?: string;
    document_type_id: number;
}

export default function VendorDocumentForm() {
    const t = useTranslations("documents");
    const locale = useLocale() as "fa" | "en";

    /* ---------- yup schema ---------- */
    const schema: ObjectSchema<FormValues> = yup
        .object({
            filename: yup
                .string()
                .required(t("validation.fileRequired")),
            comments: yup.string().optional(),
            document_type_id: yup
                .number()
                .required(t("validation.docTypeRequired"))
        })
        .required();

    /* ---------- vendor ---------- */
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;
    const legalEntityTypeId = vendors[0]?.legal_entity_type?.id;
    const mandatoryKey = {
        1: "mandatoryNote4",
        2: "mandatoryNote5",
        3: "mandatoryNote1",
        4: "mandatoryNote2",
        5: "mandatoryNote3",
    }[legalEntityTypeId as 1 | 2 | 3 | 4 | 5] ?? "mandatoryNote";
    /* ---------- look-up ---------- */
    const { data: docTypes = [], isLoading: dtLoading } =
        useDocumentTypes();

    /* ---------- CRUD ---------- */
    const {
        data: docs = [],
        isLoading: listLoading,
        isError: listError
    } = useDocuments(vendorId);
    const createMut = useCreateDocument();
    const updateMut = useUpdateDocument();
    const deleteMut = useDeleteDocument();

    /* ---------- file upload ---------- */
    const uploadFileMut = useUploadFile();

    /* ---------- form ---------- */
    const {
        handleSubmit,
        control,
        watch,
        reset,
        setValue,
        formState: { errors }
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            filename: "",
            comments: "",
            document_type_id: undefined
        }
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const startEdit = useCallback(
        (id: number) => {
            const rec = docs.find(d => d.id === id);
            if (!rec) return;
            setEditingId(id);
            setValue("filename", rec.filename);
            setValue("comments", rec.comments);
            setValue("document_type_id", rec.document_type.id);
        },
        [docs, setValue]
    );

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ---------- submit ---------- */
    const onSubmit = (data: FormValues) => {
        if (!vendorId) return;
        const payload: DocumentPayload = {
            vendor_id: vendorId,
            document_title: "",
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
    const rows = docs.map((d: Document) => ({
        id: d.id,
        filename: d.filename,
        comments: d.comments,
        document_type_id: d.document_type.id,
        type_label:
            locale === "fa" ? d.document_type.title : d.document_type.en_title
    }));

    const columns: ColumnsType<typeof rows[number]> = [
        { title: t("table.docType"), dataIndex: "type_label" },
        {
            title: t("table.file"),
            dataIndex: "filename",
            render: (fname: string) => (
                <a
                    onClick={async () => {
                        try {
                            const blob = await downloadFile(fname);
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = fname;
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            URL.revokeObjectURL(url);
                        } catch {
                            toastError(t("downloadError"));
                        }
                    }}
                >
                    {fname}
                </a>
            )
        },
        { title: t("table.comments"), dataIndex: "comments" },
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
                            onClick={() => startEdit(record.id)}
                            className="!text-yellow-400"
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
            {/* mandatory notice */}
            <div className="mb-5 flex items-center gap-2">
                <PiWarningCircleFill className="text-[1.5rem] text-main-yellow" />
                <span className="text-[0.8rem] text-side-green">{t(mandatoryKey)}</span>
            </div>

            {/* form */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
            >
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                {t("editModeMessage")}
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* doc type */}
                    <div>
                        <label className="block mb-1">{t("table.docType")}</label>
                        <Controller
                            name="document_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    options={docTypes.map(t => ({
                                        value: t.id,
                                        label: locale === "fa" ? t.title : t.en_title
                                    }))}
                                    status={getStatus(errors.document_type_id)}
                                />
                            )}
                        />
                        {errors.document_type_id && (
                            <span className="text-xs text-red-500">
                {errors.document_type_id.message}
              </span>
                        )}
                    </div>
                </div>

                {/* file upload */}
                <div>
                    <label className="block mb-1">{t("table.file")}</label>
                    <div className="relative w-full md:w-1/2">
                        <Controller
                            name="filename"
                            control={control}
                            render={({ field }) => (
                                <Dragger
                                    multiple={false}
                                    showUploadList={false}
                                    disabled={uploadFileMut.isPending}
                                    beforeUpload={file => {
                                        uploadFileMut.mutate(file, {
                                            onSuccess: fname => field.onChange(fname)
                                        });
                                        return false;
                                    }}
                                    className="!py-10"
                                >
                                    <div className="my-2 flex items-center justify-center gap-2">
                                        <FaUpload className="text-[1rem] text-main-green" />
                                        <span className="text-[1rem] font-bold">{t("upload.title")}</span>
                                    </div>
                                    <p className="ant-upload-hint text-sm text-gray-500">
                                        {t("upload.subtitle")}
                                    </p>
                                </Dragger>
                            )}
                        />

                        {uploadFileMut.isPending && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                                <Spin />
                            </div>
                        )}
                    </div>

                    {watch("filename") && !uploadFileMut.isPending && (
                        <Tag className="!p-2 !mt-2 !bg-main-yellow">
                            <span>{watch("filename")}</span>
                            <button
                                className="cursor-pointer text-red-500 mx-2"
                                onClick={() => setValue("filename", "")}
                            >
                                <FaTrashCan />
                            </button>
                        </Tag>
                    )}

                    {errors.filename && (<span className="text-xs text-red-500 block mt-1">{errors.filename.message}</span>
                    )}
                </div>

                {/* comments */}
                <div>
                    <label className="block mb-1">{t("table.comments")}</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({ field }) => <Input.TextArea {...field} rows={3} />}
                    />
                </div>

                {/* buttons */}
                <div className="flex justify-end gap-2">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>{t("cancel")}</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={`!py-3 !px-10 ${
                            editingId ? "!bg-main-yellow" : "!bg-main-green"
                        }`}
                        loading={createMut.isPending || updateMut.isPending}
                        disabled={
                            listLoading ||
                            dtLoading ||
                            uploadFileMut.isPending ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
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
                            dataSource={rows}
                            pagination={{ pageSize: 5 }}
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
