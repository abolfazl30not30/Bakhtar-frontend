// components/VendorBrandForm.tsx
"use client";

import React, {useState} from "react";
import {Alert, Button, Divider, Input, Select, Space, Spin, Table} from "antd";
import {FaPen, FaTrashCan} from "react-icons/fa6";
import {Controller, FieldError, useForm, useWatch} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import {toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {useBrands} from "@/hooks/lookup/useLookup"; // useStaffPositions → useBrands
import {
    useCreateSupportedBrand,
    useDeleteSupportedBrand,
    useSupportedBrands,
    useUpdateSupportedBrand,
} from "@/hooks/supportedBrands/useSupportedBrands";
import {LookupItem, SupportedBrand, SupportedBrandPayload} from "@/types/types";
import {useVendorStore} from "@/store/vendorStore";
// import {useLocale} from "next-intl";

/* ---------- کمک ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- نوع فرم ---------- */
interface BrandForm {
    brand_id?: number;
    manual_brand_name?: string;
    comments?: string;
}

/* ---------- کامپوننت ---------- */
export default function VendorBrandForm() {
    /* ---------- schema اعتبارسنجی ---------- */
    const schema: ObjectSchema<BrandForm> = yup
        .object({
            brand_id: yup.number().default(null),
            manual_brand_name: yup.string().trim().default(""),
            comments: yup.string().default(""),
        })
        .test(
            "brand-required",
            "حداقل یکی از دو فیلد «برند» یا «نام دستی» باید پر شود",
            (v) => !!v?.brand_id || !!v?.manual_brand_name?.trim()
        )
        .required();

    /* ---------- فرم ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: {errors},
    } = useForm<BrandForm>({
        resolver: yupResolver(schema),
        defaultValues: {brand_id: undefined, manual_brand_name: "", comments: ""},
    });

    const {vendors} = useVendorStore();
    const vendorId = vendors[0]?.id;

    // const locale = useLocale() as "fa" | "en";

    /* ---------- lookup برندها ---------- */
    const {data: brands = [], isLoading: brandsLoading} = useBrands();

    /* ---------- CRUD ---------- */
    const {
        data: items = [],
        isLoading: listLoading,
        isError: listError,
    } = useSupportedBrands(vendorId);

    const createMut = useCreateSupportedBrand();
    const updateMut = useUpdateSupportedBrand();
    const deleteMut = useDeleteSupportedBrand();

    /* ---------- ویرایش و حذف ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const startEdit = (id: number) => {
        const rec = items.find((x) => x.id === id);
        if (!rec) return;
        setEditingId(id);
        // مقداردهی فرم
        setValue("brand_id", rec.brand.id);
        setValue("manual_brand_name", rec.manual_brand_name);
        setValue("comments", rec.comments);
    }

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };


    /* برای غیرفعال‌سازی متقابل */
    // const watchedBrand = useWatch({ control, name: "brand_id" });
    const watchedManual = useWatch({control, name: "manual_brand_name"});

    /* ---------- ثبت فرم ---------- */
    const onSubmit = (data: BrandForm) => {
        if (!vendorId) return;
        const payload: SupportedBrandPayload = {
            vendor_id: vendorId,
            brand_id: data.brand_id!,
            manual_brand_name: data.manual_brand_name || "",
            comments: data.comments || "",
        };

        if (editingId !== null) {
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

    /* ---------- ردیف‌ها برای جدول ---------- */
    const rows = items.map((r: SupportedBrand) => ({
        id: r.id,
        brand_id: r.brand.id,
        brand_label: `${r.brand.title} - ${r.brand.en_title}`,
        manual_brand_name: r.manual_brand_name,
        comments: r.comments,
    }))

    /* ---------- ستون‌های جدول ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {
            title: "برند",
            render: (_, r) =>
                r.brand_id
                    ? r.brand_label
                    : r.manual_brand_name,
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
                            className="!text-yellow-400"
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            icon={<FaTrashCan/>}
                            disabled={isEditing}
                            onClick={() => setToDeleteId(record.id)}
                        />
                    </Space>
                );
            },
        },
    ];

    return (
        <div dir="rtl" className="w-full">
            {/* فرم */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-right">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>شما در حالت ویرایش هستید</span>
                                <Button size="small" onClick={cancelEdit}>
                                    خروج از ویرایش
                                </Button>
                            </div>
                        }
                    />
                )}

                {/* برند انتخاب‌شده */}
                <div className="flex flex-col gap-4">
                    <div>
                        <label className="block mb-1">برند</label>
                        <Controller
                            name="brand_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={brandsLoading}
                                    placeholder="انتخاب برند"
                                    options={brands.map((b: LookupItem) => ({
                                        value: b.id,
                                        label: `${b?.title}-${b?.en_title}`,
                                    }))}
                                    disabled={!!watchedManual?.trim()}
                                    showSearch
                                    allowClear
                                    status={getStatus(errors.brand_id)}
                                    onChange={(v) => field.onChange(v ?? null)}
                                />
                            )}
                        />
                        {errors.brand_id && (<span className="text-xs text-red-500">{errors.brand_id.message}</span>)}
                        <div className="my-3 flex flex-col text-[0.9rem] gap-3">
                            <span>
                                برندهایی که در قسمت نمایندگی وارد شده است نیازی به درج در این قسمت ندارند.
                            </span>
                            <span className="text-main-green">
                                در صورت وجود عدم وجود برند در لیست از طریق ایمیل  example@google.com  با ادمین در ارتباط باشید.
                            </span>
                        </div>
                    </div>
                    {/* نام دستی */}
                    {/*<div>*/}
                    {/*    <label className="block mb-1">نام برند (در صورت نبودن)</label>*/}
                    {/*    <Controller*/}
                    {/*        name="manual_brand_name"*/}
                    {/*        control={control}*/}
                    {/*        render={({ field }) => (*/}
                    {/*            <Input*/}
                    {/*                {...field}*/}
                    {/*                disabled={!!watchedBrand}*/}
                    {/*                placeholder="نام برند را وارد کنید"*/}
                    {/*                status={getStatus(errors.manual_brand_name)}*/}
                    {/*            />*/}
                    {/*        )}*/}
                    {/*    />*/}
                    {/*    {errors.manual_brand_name && (<span className="text-xs text-red-500">{errors.manual_brand_name.message}</span>*/}
                    {/*    )}*/}
                    {/*</div>*/}

                    {/* توضیحات */}
                    <div>
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({field}) => <Input.TextArea {...field} rows={2}/>}
                        />
                    </div>
                </div>

                {/* دکمه ثبت/ویرایش */}
                <div className="flex justify-end mt-4 gap-2">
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
                            brandsLoading ||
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

            {/* جدول */}
            {listLoading ? (
                <Spin/>
            ) : listError ? (
                <Alert type="error" showIcon message="خطا در بارگذاری داده‌ها"/>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 5}}
                            className="!min-w-[800px]"
                            scroll={{x: true}}
                            rowClassName={(r) =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف برند"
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
                </>
            )}
        </div>
    );
}
