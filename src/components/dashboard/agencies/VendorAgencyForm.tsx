// components/VendorAgencyForm.tsx
"use client";

import React, {useEffect, useState} from "react";
import {Alert, Button, Divider, Radio, Select, Space, Spin, Table, Tag, Upload} from "antd";
import {FaPen, FaTrashCan, FaUpload} from "react-icons/fa6";
import {Controller, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import dayjs, {Dayjs} from "dayjs";
import * as yup from "yup";
import {ObjectSchema} from "yup";
import type {ColumnsType} from "antd/es/table";

import {
    useAgencyBrands,
    useCreateAgencyBrand,
    useDeleteAgencyBrand,
    useUpdateAgencyBrand
} from "@/hooks/agencyBrands/useAgencyBrands";
import {useAgencyTypes, useBrands} from "@/hooks/lookup/useLookup";
import {useUploadFile} from "@/hooks/fileIO/useFile";
import {downloadFile} from "@/api/files/fileService";
import {useVendorStore} from "@/store/vendorStore";
import {toastError, toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import LocaleAwareDatePicker from "@/components/LocaleAwareDatePicker";
import {AgencyBrand, AgencyBrandPayload} from "@/types/types";
import {useLocale} from "next-intl";
import {useUpdateVendor} from "@/hooks/vendors/useVendors";

const {Dragger} = Upload;
const getStatus = (err?: unknown) => (err ? "error" : "");

const yesNo = [
    {label: "بله", value: true},
    {label: "خیر", value: false},
];

type FormValues = {
    brand_id?: number;
    start_date: Dayjs | null;
    end_date: Dayjs | null;
    agency_type_id?: number;
    filename?: string;
};

const schema: ObjectSchema<FormValues> = yup.object({
    brand_id: yup.number().required("انتخاب برند الزامی است"),
    start_date: yup.mixed<Dayjs>().required("تاریخ شروع الزامی است"),
    end_date: yup.mixed<Dayjs>().nullable().required("تاریخ پایان الزامی است"),
    agency_type_id: yup.number().nullable().required("نوع نمایندگی الزامی است"),
    filename: yup.string().optional(),
}).required();

export default function VendorAgencyForm() {

    const {vendors, setVendors} = useVendorStore();
    const editingVendor = vendors.length ? vendors[0] : null;
    const vendorId = vendors[0]?.id;

    const [isoCert, setIsoCert] = useState<boolean | null>(editingVendor?.has_iso_certification ?? null);
    const [iranStd, setIranStd] = useState<boolean | null>(editingVendor?.has_iran_standard ?? null);
    const [guarantee, setGuarantee] = useState<boolean | null>(editingVendor?.has_guarantee ?? null);
    const [warranty, setWarranty] = useState<boolean | null>(editingVendor?.has_warranty ?? null);
    const [specStd, setSpecStd] = useState<boolean | null>(editingVendor?.has_specific_standard ?? null);
    useEffect(() => {
        if (!editingVendor) return;       // هنوز لود نشده
        setIsoCert(editingVendor.has_iso_certification);
        setIranStd(editingVendor.has_iran_standard);
        setGuarantee(editingVendor.has_guarantee);
        setWarranty(editingVendor.has_warranty);
        setSpecStd(editingVendor.has_specific_standard);
    }, [editingVendor]);
    /* هوک آپدیت وندور */
    const updateVendorMut = useUpdateVendor();

    type BoolField =
        | "has_iso_certification"
        | "has_iran_standard"
        | "has_guarantee"
        | "has_warranty"
        | "has_specific_standard";

    const handleBoolChange = (
        field: BoolField,
        value: boolean,
        setter: (v: boolean) => void
    ) => {
        if (!editingVendor) return;

        setter(value);

        const updated = vendors.map(v =>
            v.id === editingVendor.id ? {...v, [field]: value} : v
        );

        setVendors(updated);

        updateVendorMut.mutate({
            id: editingVendor.id,
            body: {[field]: value},
        });
    };

    /* -------- وابسته به فروشنده -------- */

    const locale = useLocale() as "fa" | "en";

    /* -------- داده‌های lookup -------- */
    const {data: brands = []} = useBrands();
    const {data: agencyTypes = []} = useAgencyTypes();

    /* -------- CRUD -------- */
    const {data: agencies = [], isLoading, isError} = useAgencyBrands(vendorId);
    const createMut = useCreateAgencyBrand();
    const updateMut = useUpdateAgencyBrand();
    const deleteMut = useDeleteAgencyBrand();

    /* -------- آپلود فایل -------- */
    const uploadMut = useUploadFile();

    /* -------- فرم -------- */
    const {
        control, handleSubmit, reset, watch, setValue, formState: {errors}
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            brand_id: undefined,
            start_date: null,
            end_date: null,
            agency_type_id: undefined,
            filename: "",
        }
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* -------- ارسال فرم -------- */
    const onSubmit = (data: FormValues) => {
        if (!vendorId) return;
        const payload: AgencyBrandPayload = {
            vendor_id: vendorId!,
            brand_id: data.brand_id!,
            agency_type_id: data.agency_type_id!,
            start_date: data.start_date!.toISOString(),
            end_date: data.end_date!.toISOString(),
            filename: data.filename ?? "",
            manual_brand_name: "",
        };

        if (editingId) {
            updateMut.mutate(
                {id: editingId, body: payload},
                {
                    onSuccess: () => {
                        toastSuccess("ویرایش شد");
                        cancelEdit();
                    }
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess("ثبت شد");
                    reset();
                }
            });
        }
    };

    /* -------- داده‌های جدول -------- */
    const rows = agencies.map((a: AgencyBrand) => ({
        id: a.id,
        brand_label: a.brand.title + "-" + a.brand.en_title,
        agency_type_label: locale === "fa" ? a.agency_type.title : a.agency_type.en_title,
        start: dayjs(a.start_date).format("YYYY/MM/DD"),
        end: dayjs(a.end_date).format("YYYY/MM/DD"),
        filename: a.filename
    }));

    const columns: ColumnsType<typeof rows[number]> = [
        {title: "برند", dataIndex: "brand_label"},
        {title: "نوع نمایندگی", dataIndex: "agency_type_label"},
        {title: "شروع", dataIndex: "start"},
        {title: "پایان", dataIndex: "end"},
        {
            title: "فایل",
            dataIndex: "filename",
            render: (f: string) => (
                <a onClick={async () => {
                    try {
                        const blob = await downloadFile(f);
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = f;
                        a.click();
                        URL.revokeObjectURL(url);
                    } catch {
                        toastError("دانلود نشد");
                    }
                }}>{f}</a>
            )
        },
        {
            title: "عملیات",
            render: (_, r) => (
                <Space>
                    <Button
                        type="text" icon={<FaPen/>} disabled={editingId === r.id}
                        onClick={() => {
                            setEditingId(r.id);
                            setValue("brand_id", agencies.find(x => x.id === r.id)!.brand.id);
                            setValue("agency_type_id", agencies.find(x => x.id === r.id)!.agency_type.id);
                            setValue("start_date", dayjs(agencies.find(x => x.id === r.id)!.start_date));
                            setValue("end_date", dayjs(agencies.find(x => x.id === r.id)!.end_date));
                            setValue("filename", agencies.find(x => x.id === r.id)!.filename);
                        }}
                        className="!text-yellow-400"
                    />
                    <Button
                        type="text" danger icon={<FaTrashCan/>}
                        disabled={editingId === r.id}
                        onClick={() => setToDeleteId(r.id)}
                    />
                </Space>
            )
        }
    ];

    /* -------- JSX -------- */
    return (
        <div dir="rtl" className="w-full">
            <div className="flex gap-3 space-y-2 text-[0.9rem]">
                <div className="text-right gap-6 flex flex-col gap-3">
                    <span>آیا گواهینامه‌های مدیریت کیفیت، زیست‌محیطی انرژی و ... را اخذ نموده‌اید؟</span>
                    <span>آیا محصول تولیدی دارای کد استاندارد ایران (ایران کد) می‌باشد؟</span>
                    <span>آیا محصول دارای ضمانت‌نامه کیفیت (گارانتی) می‌باشد؟</span>
                    <span>آیا محصول خدمات پس از فروش (وارنتی) دارد؟</span>
                    <span>آیا محصول تولیدی بر اساس استاندارد خاصی ارائه می‌گردد؟</span>
                </div>
                <div className="flex flex-col gap-3">
                    <Radio.Group
                        options={yesNo}
                        value={isoCert}
                        disabled={updateMut.isPending}
                        optionType="button"
                        className="flex items-center gap-2"
                        onChange={e => handleBoolChange("has_iso_certification", e.target.value, setIsoCert)}
                    />

                    <Radio.Group
                        options={yesNo}
                        value={iranStd}
                        disabled={updateMut.isPending}
                        optionType="button"
                        className="flex items-center gap-2"
                        onChange={e => handleBoolChange("has_iran_standard", e.target.value, setIranStd)}
                    />

                    <Radio.Group
                        options={yesNo}
                        value={guarantee}
                        disabled={updateMut.isPending}
                        optionType="button"
                        className="flex items-center gap-2"
                        onChange={e => handleBoolChange("has_guarantee", e.target.value, setGuarantee)}
                    />

                    <Radio.Group
                        options={yesNo}
                        value={warranty}
                        disabled={updateMut.isPending}
                        optionType="button"
                        className="flex items-center gap-2"
                        onChange={e => handleBoolChange("has_warranty", e.target.value, setWarranty)}
                    />

                    <Radio.Group
                        options={yesNo}
                        value={specStd}
                        disabled={updateMut.isPending}
                        optionType="button"
                        className="flex items-center gap-2"
                        onChange={e => handleBoolChange("has_specific_standard", e.target.value, setSpecStd)}
                    />

                </div>
            </div>

            <Divider/>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-right text-[0.9rem]">
                {/* برند و نوع نمایندگی */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block mb-1">برند</label>
                        <Controller name="brand_id" control={control}
                                    render={({field}) => (
                                        <Select {...field}
                                                className="w-full" options={brands.map(b => ({
                                            value: b.id, label: b?.title + "-" + b?.en_title
                                        }))}
                                                status={getStatus(errors.brand_id)}
                                        />
                                    )}
                        />
                        {errors.brand_id && (<span className="text-xs text-red-500">{errors.brand_id.message}</span>)}
                    </div>
                    <div>
                        <label className="block mb-1">نوع نمایندگی</label>
                        <Controller name="agency_type_id" control={control}
                                    render={({field}) => (
                                        <Select {...field}
                                                className="w-full"
                                                options={agencyTypes.map(a => ({
                                                    value: a.id, label: locale === "fa" ? a.title : a.en_title
                                                }))}
                                                status={getStatus(errors.agency_type_id)}
                                        />
                                    )}
                        />
                        {errors.agency_type_id && (
                            <span className="text-xs text-red-500">{errors.agency_type_id.message}</span>)}
                    </div>
                    <div>
                        <label className="block mb-1">تاریخ شروع</label>
                        <Controller name="start_date" control={control}
                                    render={({field, fieldState}) => (
                                        <>
                                            <LocaleAwareDatePicker
                                                value={field.value} onChange={v => field.onChange(v)}
                                                status={fieldState.error ? "error" : undefined}/>
                                            {fieldState.error && <span
                                                className="text-xs text-red-500">{fieldState.error.message}</span>}
                                        </>
                                    )}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تاریخ پایان</label>
                        <Controller name="end_date" control={control}
                                    render={({field, fieldState}) => (
                                        <>
                                            <LocaleAwareDatePicker
                                                value={field.value} onChange={v => field.onChange(v)}
                                                status={fieldState.error ? "error" : undefined}/>
                                            {fieldState.error && <span
                                                className="text-xs text-red-500">{fieldState.error.message}</span>}
                                        </>
                                    )}
                        />
                    </div>
                    <div>
                        <Controller name="filename" control={control}
                                    render={({field}) => (
                                        <div className="relative">
                                            <Dragger
                                                disabled={uploadMut.isPending}
                                                multiple={false} showUploadList={false}
                                                beforeUpload={file => {
                                                    uploadMut.mutate(file, {onSuccess: field.onChange});
                                                    return false;
                                                }}
                                            >
                                                <div className="flex items-center justify-center gap-2">
                                                    <FaUpload className="my-2 text-main-green"/>
                                                    <p>بارگذاری نامه نمایندگی یا اسناد</p>
                                                </div>
                                                <p className="text-xs text-neutral-400">فایل را بکشید یا انتخاب کنید</p>
                                            </Dragger>
                                            {uploadMut.isPending && (
                                                <div
                                                    className="absolute inset-0 bg-white/60 flex items-center justify-center">
                                                    <Spin/>
                                                </div>
                                            )}
                                        </div>
                                    )}
                        />
                        {watch("filename") && !uploadMut.isPending && (
                            <Tag className="!p-2 !mt-2 !bg-main-yellow">
                                <span className="">{watch("filename")}</span>
                                <button className="cursor-pointer text-[1rem] text- text-red-500 mx-2"
                                        onClick={() => setValue("filename", "")}>
                                    <FaTrashCan/>
                                </button>
                            </Tag>
                        )}
                        {errors.filename && <span className="text-xs text-red-500">{errors.filename.message}</span>}
                    </div>
                </div>

                <div className="flex justify-end gap-2">
                    {editingId && <Button onClick={cancelEdit}>لغو</Button>}
                    <Button type="primary" htmlType="submit"
                            className={`!px-10 !py-3 ${editingId ? "!bg-main-yellow" : "!bg-main-green"}`}
                            loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? "ثبت اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* === جدول === */}
            {isLoading ? (
                <Spin/>
            ) : isError ? (
                <Alert type="error" showIcon message="خطا در بارگذاری داده‌ها"/>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table rowKey="id" columns={columns} dataSource={rows}
                               pagination={{pageSize: 5}}
                               rowClassName={r => r.id === editingId ? "bg-yellow-100/60" : ""}
                               scroll={{x: true}}/>
                    </div>
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف نمایندگی"
                        content="از حذف این سطر مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId && vendorId)
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess("حذف شد")}
                                );
                            setToDeleteId(null);
                        }}
                    />
                </>
            )}
        </div>
    );
}
