"use client";

import React, {useEffect, useMemo, useState} from "react";
import {Alert, Button, Divider, Radio, Select, Space, Spin, Table, Tag, Upload} from "antd";
import {FaPen, FaTrashCan, FaUpload} from "react-icons/fa6";
import {Controller, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import dayjs, {Dayjs} from "dayjs";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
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
import {useLocale, useTranslations} from "next-intl";
import {useUpdateVendor} from "@/hooks/vendors/useVendors";
import {PiWarningCircleFill} from "react-icons/pi";

const {Dragger} = Upload;
const getStatus = (err?: unknown) => (err ? "error" : "");

type FormValues = {
    brand_id?: number;
    start_date: Dayjs | null;
    end_date: Dayjs | null;
    agency_type_id?: number;
    filename: string;
};

export default function VendorAgencyForm() {
    const t = useTranslations("agencies");
    const locale = useLocale() as "fa" | "en";

    /* ----- vendor context ----- */
    const {vendors, setVendors} = useVendorStore();
    const editingVendor = vendors.length ? vendors[0] : null;
    const vendorId = editingVendor?.id;
    const updateVendorMut = useUpdateVendor();

    /* ----- yes / no radios ----- */
    const yesNo = useMemo(
        () => [
            {label: t("yes"), value: true},
            {label: t("no"), value: false}
        ],
        [t]
    );

    /* ----- boolean flags on vendor ----- */
    const [isoCert, setIsoCert] = useState<boolean | null>(
        editingVendor?.has_iso_certification ?? null
    );
    const [iranStd, setIranStd] = useState<boolean | null>(
        editingVendor?.has_iran_standard ?? null
    );
    const [guarantee, setGuarantee] = useState<boolean | null>(
        editingVendor?.has_guarantee ?? null
    );
    const [warranty, setWarranty] = useState<boolean | null>(
        editingVendor?.has_warranty ?? null
    );
    const [specStd, setSpecStd] = useState<boolean | null>(
        editingVendor?.has_specific_standard ?? null
    );
    const [historyWithBakhtar, setHistoryWithBakhtar] = useState<boolean | null>(
        editingVendor?.has_history_with_bakhtar ?? null
    );

    useEffect(() => {
        if (!editingVendor) return;
        setIsoCert(editingVendor.has_iso_certification);
        setIranStd(editingVendor.has_iran_standard);
        setGuarantee(editingVendor.has_guarantee);
        setWarranty(editingVendor.has_warranty);
        setSpecStd(editingVendor.has_specific_standard);
        setHistoryWithBakhtar(editingVendor.has_history_with_bakhtar);
    }, [editingVendor]);

    type BoolField =
        | "has_iso_certification"
        | "has_iran_standard"
        | "has_guarantee"
        | "has_warranty"
        | "has_specific_standard"
        | "has_history_with_bakhtar";

    const handleBoolChange = (
        field: BoolField,
        value: boolean,
        setter: (v: boolean) => void
    ) => {
        if (!editingVendor) return;
        setter(value);
        setVendors(
            vendors.map(v =>
                v.id === editingVendor.id ? {...v, [field]: value} : v
            )
        );
        updateVendorMut.mutate({
            id: editingVendor.id,
            body: {[field]: value}
        });
    };

    /* ----- look-ups ----- */
    const {data: brands = []} = useBrands();
    const {data: agencyTypes = []} = useAgencyTypes();

    /* ----- CRUD for agency-brand ----- */
    const {
        data: agencies = [],
        isLoading,
        isError
    } = useAgencyBrands(vendorId);
    const createMut = useCreateAgencyBrand();
    const updateMut = useUpdateAgencyBrand();
    const deleteMut = useDeleteAgencyBrand();

    /* ----- file upload ----- */
    const uploadMut = useUploadFile();

    /* ----- validation schema (with translations) ----- */
    const schema: ObjectSchema<FormValues> = useMemo(
        () =>
            yup
                .object({
                    brand_id: yup
                        .number()
                        .required(t("validation.brandRequired")),
                    start_date: yup
                        .mixed<Dayjs>()
                        .required(t("validation.startRequired")),
                    end_date: yup
                        .mixed<Dayjs>()
                        .nullable()
                        .required(t("validation.endRequired")),
                    agency_type_id: yup
                        .number()
                        .nullable()
                        .required(t("validation.agencyTypeRequired")),
                    filename: yup.string().required(t("validation.fileRequired")),
                })
                .required(),
        [t]
    );

    /* ----- react-hook-form ----- */
    const {
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: {errors}
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: {
            brand_id: undefined,
            start_date: null,
            end_date: null,
            agency_type_id: undefined,
            filename: ""
        }
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ----- onSubmit ----- */
    const onSubmit = (data: FormValues) => {
        if (!vendorId) return;

        const payload: AgencyBrandPayload = {
            vendor_id: vendorId,
            brand_id: data.brand_id!,
            agency_type_id: data.agency_type_id!,
            start_date: data.start_date!.toISOString(),
            end_date: data.end_date!.toISOString(),
            filename: data.filename ?? "",
            manual_brand_name: ""
        };

        if (editingId) {
            updateMut.mutate(
                {id: editingId, body: payload},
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

    /* ----- table rows & columns ----- */
    const rows = agencies.map((a: AgencyBrand) => ({
        id: a.id,
        brand_label: locale === "fa" ? a.brand.title : a.brand.en_title,
        agency_type_label:
            locale === "fa" ? a.agency_type.title : a.agency_type.en_title,
        start: dayjs(a.start_date).format("YYYY/MM/DD"),
        end: dayjs(a.end_date).format("YYYY/MM/DD"),
        filename: a.filename
    }));

    const columns: ColumnsType<typeof rows[number]> = [
        {title: t("table.brand"), dataIndex: "brand_label"},
        {title: t("table.agencyType"), dataIndex: "agency_type_label"},
        {title: t("table.start"), dataIndex: "start"},
        {title: t("table.end"), dataIndex: "end"},
        {
            title: t("table.file"),
            dataIndex: "filename",
            render: (f: string) => (
                <a
                    onClick={async () => {
                        try {
                            const blob = await downloadFile(f);
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = f;
                            a.click();
                            URL.revokeObjectURL(url);
                        } catch {
                            toastError(t("downloadError"));
                        }
                    }}
                >
                    {f}
                </a>
            )
        },
        {
            title: t("table.operations"),
            render: (_, r) => (
                <Space>
                    <Button
                        type="text"
                        icon={<FaPen/>}
                        disabled={editingId === r.id}
                        onClick={() => {
                            const found = agencies.find(x => x.id === r.id)!;
                            setEditingId(r.id);
                            setValue("brand_id", found.brand.id);
                            setValue("agency_type_id", found.agency_type.id);
                            setValue("start_date", dayjs(found.start_date));
                            setValue("end_date", dayjs(found.end_date));
                            setValue("filename", found.filename);
                        }}
                        className="!text-yellow-400"
                    />
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan/>}
                        disabled={editingId === r.id}
                        onClick={() => setToDeleteId(r.id)}
                    />
                </Space>
            )
        }
    ];

    /* ---------- JSX ---------- */
    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className={"w-full text-[0.9rem] rtl:text-right ltr:text-left"}>
            {/* --- Boolean questions section --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <span>{t("questions.isoCert")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={isoCert}
                        disabled={updateMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange(
                                "has_iso_certification",
                                e.target.value,
                                setIsoCert
                            )
                        }
                    />
                </div>
                <div>
                    <span>{t("questions.iranStd")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={iranStd}
                        disabled={updateMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange("has_iran_standard", e.target.value, setIranStd)
                        }
                    />
                </div>
                <div>
                    <span>{t("questions.guarantee")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={guarantee}
                        disabled={updateMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange("has_guarantee", e.target.value, setGuarantee)
                        }
                    />
                </div>
                <div>
                    <span>{t("questions.warranty")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={warranty}
                        disabled={updateMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange("has_warranty", e.target.value, setWarranty)
                        }
                    />
                </div>
                <div>
                    <span>{t("questions.specStd")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={specStd}
                        disabled={updateMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange(
                                "has_specific_standard",
                                e.target.value,
                                setSpecStd
                            )
                        }
                    />
                </div>

                <div>
                    <span>{t("questions.history")}</span>
                </div>
                <div>
                    <Radio.Group
                        className="radio-thick"
                        options={yesNo}
                        value={historyWithBakhtar}
                        disabled={updateVendorMut.isPending}
                        optionType="button"
                        onChange={e =>
                            handleBoolChange(
                                "has_history_with_bakhtar",
                                e.target.value,
                                setHistoryWithBakhtar
                            )
                        }
                    />
                </div>
            </div>
            <Divider/>
            <div className="mb-5 flex items-center gap-2">
                <PiWarningCircleFill className="text-[1.5rem] text-main-yellow" />
                <span className="text-[0.8rem] text-side-green">{t("mandatoryNote")}</span>
            </div>
            {/* --- form --- */}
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
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* brand */}
                    <div>
                        <label className="block mb-1">{t("table.brand")}</label>
                        <Controller
                            name="brand_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    filterOption={(input, option) =>
                                        (option?.label ?? "")
                                            .toString()
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                    options={brands.map(b => ({
                                        value: b.id,
                                        label: locale === "fa" ? b.title : b.en_title
                                    }))}
                                    showSearch
                                    status={getStatus(errors.brand_id)}
                                    placeholder={t("placeholderSelectBrand")}
                                />
                            )}
                        />
                        {errors.brand_id && (
                            <span className="text-xs text-red-500">
                {errors.brand_id.message}
              </span>
                        )}
                    </div>

                    {/* agency type */}
                    <div>
                        <label className="block mb-1">{t("table.agencyType")}</label>
                        <Controller
                            name="agency_type_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    options={agencyTypes.map(a => ({
                                        value: a.id,
                                        label: locale === "fa" ? a.title : a.en_title
                                    }))}
                                    status={getStatus(errors.agency_type_id)}
                                    placeholder={t("placeholderSelectAgencyType")}
                                />
                            )}
                        />
                        {errors.agency_type_id && (
                            <span className="text-xs text-red-500">
                {errors.agency_type_id.message}
              </span>
                        )}
                    </div>

                    {/* start date */}
                    <div>
                        <label className="block mb-1">{t("table.start")}</label>
                        <Controller
                            name="start_date"
                            control={control}
                            render={({field, fieldState}) => (
                                <>
                                    <LocaleAwareDatePicker
                                        value={field.value}
                                        onChange={v => field.onChange(v)}
                                        status={fieldState.error ? "error" : undefined}
                                    />
                                    {fieldState.error && (
                                        <span className="text-xs text-red-500">
                      {fieldState.error.message}
                    </span>
                                    )}
                                </>
                            )}
                        />
                    </div>

                    {/* end date */}
                    <div>
                        <label className="block mb-1">{t("table.end")}</label>
                        <Controller
                            name="end_date"
                            control={control}
                            render={({field, fieldState}) => (
                                <>
                                    <LocaleAwareDatePicker
                                        value={field.value}
                                        onChange={v => field.onChange(v)}
                                        status={fieldState.error ? "error" : undefined}
                                    />
                                    {fieldState.error && (
                                        <span className="text-xs text-red-500">
                      {fieldState.error.message}
                    </span>
                                    )}
                                </>
                            )}
                        />
                    </div>

                    {/* file upload */}
                    <div>
                        <Controller
                            name="filename"
                            control={control}
                            render={({field}) => (
                                <div className="relative">
                                    <Dragger
                                        disabled={uploadMut.isPending}
                                        multiple={false}
                                        showUploadList={false}
                                        beforeUpload={file => {
                                            uploadMut.mutate(file, {onSuccess: field.onChange});
                                            return false;
                                        }}
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <FaUpload className="my-2 text-main-green"/>
                                            <p>{t("upload.title")}</p>
                                        </div>
                                        <p className="text-xs text-neutral-400">
                                            {t("upload.subtitle")}
                                        </p>
                                    </Dragger>

                                    {uploadMut.isPending && (
                                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                                            <Spin/>
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                        {watch("filename") && !uploadMut.isPending && (
                            <Tag className="!p-2 !mt-2 !bg-main-yellow">
                                <span>{watch("filename")}</span>
                                <button
                                    className="cursor-pointer text-red-500 mx-2"
                                    onClick={() => setValue("filename", "")}
                                >
                                    <FaTrashCan/>
                                </button>
                            </Tag>
                        )}
                        {errors.filename && (<span className="text-xs text-red-500">{errors.filename.message}</span>
                        )}
                    </div>
                </div>

                {/* buttons */}
                <div className="flex justify-end gap-2">
                    {editingId && <Button onClick={cancelEdit}>{t("cancel")}</Button>}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={`!px-10 !py-3 ${
                            editingId ? "!bg-main-yellow" : "!bg-main-green"
                        }`}
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* --- table --- */}
            {isLoading ? (
                <Spin/>
            ) : isError ? (
                <Alert type="error" showIcon message={t("fetchError")}/>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 5}}
                            rowClassName={r =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                            scroll={{x: true}}
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title={t("confirmDeleteTitle")}
                        content={t("confirmDeleteContent")}
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId && vendorId) {
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess(t("toastDeleteSuccess"))}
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
