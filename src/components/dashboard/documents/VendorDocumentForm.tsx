// components/VendorDocumentForm.tsx
"use client";

import React, {useCallback, useState} from "react";
import {Alert, Button, Divider, Input, Select, Space, Spin, Table, Tag, Upload} from "antd";
import {FaPen, FaTrashCan, FaUpload} from "react-icons/fa6";
import {Controller, type FieldError, useForm,} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import {toastError, toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import {useDocumentTypes} from "@/hooks/lookup/useLookup";
import {useCreateDocument, useDeleteDocument, useDocuments, useUpdateDocument,} from "@/hooks/documents/useDocuments";
import {useUploadFile} from "@/hooks/fileIO/useFile";
import {downloadFile} from "@/api/files/fileService";
import {Document, DocumentPayload} from "@/types/types";
import {useVendorStore} from "@/store/vendorStore";
import {useLocale} from "next-intl";
import {PiWarningCircleFill} from "react-icons/pi";

const {Dragger} = Upload;

const getStatus = (e?: FieldError) => (e ? "error" : "");

interface FormValues {
    filename:string,
    comments?:string,
    document_type_id:number
}

const schema: ObjectSchema<FormValues> = yup.object({
        // document_title: yup.string().required("عنوان سند الزامی است"),
        filename: yup.string().required("فایل الزامی است"),
        comments: yup.string().optional(),
        document_type_id: yup.number().required("نوع سند الزامی است"),
    })
    .required();

export default function VendorDocumentForm() {
    const {vendors} = useVendorStore();
    const vendorId = vendors[0]?.id;

    const locale = useLocale() as 'fa' | 'en';
    // lookup document types
    const {data: docTypes = [], isLoading: dtLoading} = useDocumentTypes();

    // CRUD hooks
    const {
        data: docs = [],
        isLoading: listLoading,
        isError: listError,
    } = useDocuments(vendorId);

    const createMut = useCreateDocument();
    const updateMut = useUpdateDocument();
    const deleteMut = useDeleteDocument();

    // file upload hook
    const uploadFileMut = useUploadFile();

    // form setup
    const {
        handleSubmit,
        control,
        watch,
        reset,
        setValue,
        formState: {errors},
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            // document_title: "",
            filename: "",
            comments: "",
            document_type_id: undefined,
        },
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    // fill form for edit
    const startEdit = useCallback(
        (id: number) => {
            const rec = docs.find((d) => d.id === id);
            if (!rec) return;
            setEditingId(id);
            // setValue("document_title", rec.document_title);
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

    // submit handler
    const onSubmit = (data: FormValues) => {
        if (!vendorId) return;
        const payload: DocumentPayload = {
            vendor_id: vendorId,
            document_title: "",
            comments :data.comments ??"",
            ...data,
        };
        if (editingId !== null) {
            updateMut.mutate(
                {id: editingId, body: payload},
                {
                    onSuccess: () => {
                        toastSuccess("مدرک ویرایش شد");
                        cancelEdit();
                    },
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess("مدرک ذخیره شد");
                    reset();
                },
            });
        }
    };

    // table rows
    const rows = docs.map((d: Document) => ({
            id: d.id,
            // document_title: d.document_title,
            filename: d.filename,
            comments: d.comments,
            document_type_id: d.document_type.id,
            type_label:
                locale === "fa"
                    ? d.document_type.title
                    : d.document_type.en_title,
        }))

    // table columns
    const columns: ColumnsType<typeof rows[number]> = [
        // { title: "عنوان سند", dataIndex: "document_title" },
        {
            title: "نوع سند",
            dataIndex: "type_label",
        },
        {
            title: "نام فایل",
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
                            toastError("خطا در دانلود فایل");
                        }
                    }}
                >
                    {fname}
                </a>
            ),
        },
        {title: "توضیحات", dataIndex: "comments"},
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
                            onClick={() => startEdit(record.id)}
                            className="!text-yellow-400"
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
            <div className="mb-5 flex items-center gap-2">
                <PiWarningCircleFill className="text-[1.5rem] text-main-yellow"/>
                <span className="text-[0.8rem] text-side-green">بازگذاری تصویر ( آگهی تاسیس ) , ( آخرین تغییرات روزنامه رسمی)  و ( گواهی ارزش افزوده) الزامی است</span>
            </div>
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-right">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                شما در حالت ویرایش سند هستید
                                <Button size="small" onClick={cancelEdit}>
                                    لغو ویرایش
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/*<div>*/}
                    {/*    <label className="block mb-1">عنوان سند</label>*/}
                    {/*    <Controller*/}
                    {/*        name="document_title"*/}
                    {/*        control={control}*/}
                    {/*        render={({ field }) => (*/}
                    {/*            <Input {...field} status={getStatus(errors.document_title)} />*/}
                    {/*        )}*/}
                    {/*    />*/}
                    {/*    {errors.document_title && (<span className="text-xs text-red-500">{errors.document_title.message}</span>*/}
                    {/*    )}*/}
                    {/*</div>*/}
                    <div>
                        <label className="block mb-1">نوع سند</label>
                        <Controller
                            name="document_type_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    options={docTypes.map((t) => ({
                                        value: t.id,
                                        label:
                                            locale === "fa" ? t.title : t.en_title,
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

                {/* آپلود فایل */}
                <div>
                    <label className="block mb-1">فایل</label>
                    <div className="relative w-full md:w-1/2">
                        <Controller
                            name="filename"
                            control={control}
                            render={({field}) => (
                                <Dragger
                                    multiple={false}
                                    showUploadList={false}
                                    disabled={uploadFileMut.isPending}
                                    beforeUpload={(file) => {
                                        uploadFileMut.mutate(file, {
                                            onSuccess: (fname) => field.onChange(fname),
                                        });
                                        return false;
                                    }}
                                    className="!py-10"
                                >
                                    <div className="my-2 flex justify-center items-center gap-2 ">
                                        <FaUpload className="text-[1rem] font-bold text-main-green"/>
                                        <span className="text-[1rem] font-bold">
                                            آپلود فایل
                                        </span>
                                    </div>
                                    <p className="ant-upload-hint text-sm text-gray-500">
                                        فایل را اینجا بکشید یا کلیک کنید
                                    </p>
                                </Dragger>
                            )}
                        />

                        {/* loading spinner overlay */}
                        {uploadFileMut.isPending && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                                <Spin/>
                            </div>
                        )}
                    </div>

                    {/* once uploaded, show removable tag */}
                    {watch("filename") && !uploadFileMut.isPending && (
                        <Tag className="!p-2 !mt-2 !bg-main-yellow">
                            <span className="">{watch("filename")}</span>
                            <button className="cursor-pointer text-[1rem] text- text-red-500 mx-2" onClick={() => setValue("filename", "")}>
                                <FaTrashCan/>
                            </button>
                        </Tag>
                    )}

                    {errors.filename && (
                        <span className="text-xs text-red-500 block mt-1">{errors.filename.message}</span>
                    )}
                </div>


                <div>
                    <label className="block mb-1">توضیحات</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({field}) => <Input.TextArea {...field} rows={3}/>}
                    />
                </div>

                <div className="flex justify-end gap-2">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>لغو</Button>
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
                        {editingId ? "ثبت اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider/>

            {listLoading ? (
                <Spin/>
            ) : listError ? (
                <Alert type="error" showIcon message="خطا در بارگذاری مدارک"/>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 5}}
                            scroll={{x: true}}
                            rowClassName={(r) =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف مدرک"
                        content="آیا از حذف این مدرک مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null && vendorId) {
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess("مدرک حذف شد")}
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
