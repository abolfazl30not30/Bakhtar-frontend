"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
    Alert,
    Button,
    Divider,
    Input,
    Select,
    Space,
    Spin,
    Table
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import { PiWarningCircleFill } from "react-icons/pi";
import {
    Controller,
    FieldError,
    useForm
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { ObjectSchema } from "yup";
import * as yup from "yup";
import type { ColumnsType } from "antd/es/table";

import { toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {
    useEducationDegrees,
    useStaffPositions
} from "@/hooks/lookup/useLookup";
import {
    useCreateStaff,
    useDeleteStaff,
    useStaffs,
    useUpdateStaff
} from "@/hooks/staffs/useStaffs";
import { LookupItem, Staff, StaffPayload } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";

import { useLocale, useTranslations } from "next-intl";
import clsx from "clsx";
import {E164_REGEX, isValidIranNationalId} from "@/utils/validators";

/* ---------- helpers ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- type ---------- */
interface StaffForm {
    position_id?: number;
    first_name?: string;
    last_name?: string;
    national_id?: string;
    passport_number?: string;
    education_degree_id?: number;
    phone_number?: string;
    mobile_number?: string;
    email?: string;
    comments?: string;
}

/* ---------- component ---------- */
export default function ManagerBoardForm() {
    const t = useTranslations("staff");       // <── translations hook
    const locale = useLocale() as "fa" | "en";

    /* vendor context */
    const { vendors } = useVendorStore();
    const vendor = vendors[0];
    const vendorId = vendor?.id;
    const legalEntityTypeId = vendor?.legal_entity_type?.id;
    const isDomestic = !(legalEntityTypeId === 1 || legalEntityTypeId === 2);
    const isLegal = legalEntityTypeId === 3 || legalEntityTypeId === 2;

    const [toDeleteId, setToDeleteId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);

    /* ---------- lookup queries ---------- */
    const {
        data: positions = [],
        isLoading: posLoading
    } = useStaffPositions();

    const {
        data: degrees = [],
        isLoading: degLoading
    } = useEducationDegrees();

    /* ---------- validation schema (dynamic) ---------- */
    const schema: ObjectSchema<StaffForm> = useMemo(
        () =>
            yup
                .object({
                    position_id: yup
                        .number()
                        .required(t("validation.positionRequired")),
                    first_name: yup
                        .string()
                        .required(t("validation.firstNameRequired")),
                    last_name: yup
                        .string()
                        .required(t("validation.lastNameRequired")),
                    national_id: yup.string().when([], {
                        is: () => isDomestic,
                        then: s =>
                            s
                                .test("iran-id",t("validation.nationalIdDigits"), (v) => !!v && isValidIranNationalId(v))
                                .required(t("validation.nationalIdRequired")),
                        otherwise: s => s.optional().nullable()
                    }),
                    passport_number: yup.string().when([], {
                        is: () => !isDomestic,
                        then: s => s.required(t("validation.passportRequired")),
                        otherwise: s => s.optional().nullable()
                    }),
                    education_degree_id: yup
                        .number()
                        .required(t("validation.educationDegreeRequired")),
                    phone_number: yup
                        .string()
                        .required(t("validation.phoneRequired")).matches(E164_REGEX,t("validation.phoneInvalid")),
                    mobile_number: yup
                        .string()
                        .required(t("validation.mobileRequired")).matches(E164_REGEX,t("validation.mobileInvalid")),
                    email: yup
                        .string()
                        .transform((v, orig) => (orig === "" ? undefined : v))
                        .email(t("validation.emailInvalid"))
                        .when("position_id", {
                            is: (pid: number | undefined) => pid !== 1 && pid !== 2,
                            then: s => s.required(t("validation.emailRequired")),
                            otherwise: s => s.optional(),
                        }),
                    comments: yup
                        .string()
                        .max(500, t("validation.commentsMax"))
                        .optional()
                })
                .required(),
        [t, isDomestic]
    );

    /* ---------- react-hook-form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors }
    } = useForm<StaffForm>({
        resolver: yupResolver(schema),
        defaultValues: {
            position_id: undefined,
            first_name: "",
            last_name: "",
            national_id: "",
            passport_number: "",
            education_degree_id: undefined,
            phone_number: "",
            mobile_number: "",
            email: "",
            comments: ""
        }
    });

    /* ---------- CRUD queries ---------- */
    const {
        data: staffs = [],
        isLoading: staffLoading,
        isError: staffError
    } = useStaffs(vendorId);

    const createMut = useCreateStaff();
    const updateMut = useUpdateStaff();
    const deleteMut = useDeleteStaff();

    /* ---------- rows ---------- */
    const rows = staffs.map((s: Staff) => ({
        id: s.id,
        position_id: s.position.id,
        position_label:
            locale === "fa" ? s.position.title : s.position.en_title,
        first_name: s.first_name,
        last_name: s.last_name,
        national_id: s.national_id,
        passport_number: s.passport_number,
        education_degree_id: s.education_degree.id,
        education_degree_label:
            locale === "fa"
                ? s.education_degree.title
                : s.education_degree.en_title,
        phone_number: s.phone_number,
        mobile_number: s.mobile_number,
        email: s.email,
        comments: s.comments
    }));

    /* ---------- editing helpers ---------- */
    const startEdit = useCallback(
        (recId: number) => {
            const rec = rows.find(r => r.id === recId);
            if (!rec) return;
            setEditingId(rec.id);

            setValue("position_id", rec.position_id);
            setValue("first_name", rec.first_name);
            setValue("last_name", rec.last_name);
            setValue("national_id", rec.national_id ?? "");
            setValue("passport_number", rec.passport_number ?? "");
            setValue("education_degree_id", rec.education_degree_id);
            setValue("phone_number", rec.phone_number);
            setValue("mobile_number", rec.mobile_number);
            setValue("email", rec.email ?? "");
            setValue("comments", rec.comments ?? "");
        },
        [rows, setValue]
    );

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ---------- submit ---------- */
    const onSubmit = (data: StaffForm) => {
        if (!vendorId) return;

        const payload: StaffPayload = {
            vendor_id: vendorId,
            position_id: data.position_id!,
            first_name: data.first_name!,
            last_name: data.last_name!,
            national_id: data.national_id ?? "",
            passport_number: data.passport_number ?? "",
            education_degree_id: data.education_degree_id!,
            phone_number: data.phone_number!,
            mobile_number: data.mobile_number!,
            email: data.email ?? "",
            comments: data.comments ?? ""
        };

        if (editingId) {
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

    /* ---------- table columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        { title: t("table.position"), dataIndex: "position_label" },
        { title: t("table.firstName"), dataIndex: "first_name" },
        { title: t("table.lastName"), dataIndex: "last_name" },
        {
            title: t("table.idOrPassport"),
            render: (_, r) => r?.national_id || r?.passport_number
        },
        {
            title: t("table.educationDegree"),
            dataIndex: "education_degree_label"
        },
        { title: t("table.phone"), dataIndex: "phone_number" },
        { title: t("table.mobile"), dataIndex: "mobile_number" },
        {
            title: t("table.operations"),
            key: "actions",
            render: (_: unknown, record) => {
                const isEditingRow = record.id === editingId;
                return (
                    <Space>
                        <Button
                            type="text"
                            disabled={isEditingRow}
                            className="!text-yellow-400"
                            icon={<FaPen />}
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            disabled={isEditingRow}
                            icon={<FaTrashCan />}
                            onClick={() => setToDeleteId(record.id)}
                        />
                    </Space>
                );
            }
        }
    ];

    /* ---------- render ---------- */
    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className={clsx("w-full text-[0.9rem]",locale ==="fa" ? "text-right" : "text-left")}>
            {isLegal && (
                <div className="mb-5 flex items-center gap-2">
                    <PiWarningCircleFill className="text-[1.5rem] text-main-yellow" />
                    <span className="text-[0.8rem] text-side-green">
            {t("warningLegal")}
          </span>
                </div>
            )}

            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex items-center justify-between">
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                {/* row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* position */}
                    <div>
                        <label className="block mb-1">{t("table.position")}</label>
                        <Controller
                            name="position_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={posLoading}
                                    placeholder={t("placeholderSelect")}
                                    options={positions.map((p: LookupItem) => ({
                                        value: p.id,
                                        label: locale === "fa" ? p.title : p.en_title
                                    }))}
                                    status={getStatus(errors.position_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.position_id && (
                            <span className="text-xs text-red-500">
                {errors.position_id.message}
              </span>
                        )}
                    </div>

                    {/* first name */}
                    <div>
                        <label className="block mb-1">{t("table.firstName")}</label>
                        <Controller
                            name="first_name"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.first_name)} />
                            )}
                        />
                        {errors.first_name && (
                            <span className="text-xs text-red-500">
                {errors.first_name.message}
              </span>
                        )}
                    </div>

                    {/* last name */}
                    <div>
                        <label className="block mb-1">{t("table.lastName")}</label>
                        <Controller
                            name="last_name"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.last_name)} />
                            )}
                        />
                        {errors.last_name && (
                            <span className="text-xs text-red-500">
                {errors.last_name.message}
              </span>
                        )}
                    </div>
                </div>

                {/* row 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* national / passport */}
                    <div>
                        <label className="block mb-1">
                            {isDomestic ? t("nationalId") : t("passportNumber")}
                        </label>
                        <Controller
                            name={isDomestic ? "national_id" : "passport_number"}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    status={getStatus(
                                        isDomestic ? errors.national_id : errors.passport_number
                                    )}
                                />
                            )}
                        />
                        {isDomestic && errors.national_id && (
                            <span className="text-xs text-red-500">
                {errors.national_id.message}
              </span>
                        )}
                        {!isDomestic && errors.passport_number && (
                            <span className="text-xs text-red-500">
                {errors.passport_number.message}
              </span>
                        )}
                    </div>

                    {/* degree */}
                    <div>
                        <label className="block mb-1">
                            {t("table.educationDegree")}
                        </label>
                        <Controller
                            name="education_degree_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={degLoading}
                                    placeholder={t("placeholderSelect")}
                                    options={degrees.map((d: LookupItem) => ({
                                        value: d.id,
                                        label: locale === "fa" ? d.title : d.en_title
                                    }))}
                                    status={getStatus(errors.education_degree_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.education_degree_id && (
                            <span className="text-xs text-red-500">
                {errors.education_degree_id.message}
              </span>
                        )}
                    </div>

                    {/* phone */}
                    <div>
                        <label className="block mb-1">{t("table.phone")}</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} type="number" status={getStatus(errors.phone_number)} />
                            )}
                        />
                        {errors.phone_number && (
                            <span className="text-xs text-red-500">
                {errors.phone_number.message}
              </span>
                        )}
                    </div>
                </div>

                {/* row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* mobile */}
                    <div>
                        <label className="block mb-1">{t("table.mobile")}</label>
                        <Controller
                            name="mobile_number"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} type="number" status={getStatus(errors.mobile_number)} />
                            )}
                        />
                        {errors.mobile_number && (
                            <span className="text-xs text-red-500">
                {errors.mobile_number.message}
              </span>
                        )}
                    </div>

                    {/* email */}
                    <div>
                        <label className="block mb-1">{t("email")}</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.email)} />
                            )}
                        />
                        {errors.email && (
                            <span className="text-xs text-red-500">
                {errors.email.message}
              </span>
                        )}
                    </div>
                </div>

                {/* comments */}
                <div>
                    <label className="block mb-1">{t("comments")}</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({ field }) => <Input.TextArea {...field} rows={4} />}
                    />
                </div>

                {/* buttons */}
                <div className="mt-6 flex justify-end gap-2">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>{t("cancel")}</Button>
                    )}

                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId
                                ? "!py-3 !px-10 !text-black !bg-main-yellow hover:!bg-main-yellow"
                                : "!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                        }
                        disabled={
                            posLoading ||
                            degLoading ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* table */}
            {staffLoading ? (
                <Spin />
            ) : staffError ? (
                <Alert type="error" showIcon message={t("fetchError")} />
            ) : (
                <div>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{ pageSize: 8 }}
                            className="!min-w-[950px]"
                            scroll={{ x: true }}
                            rowClassName={record =>
                                record.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title={t("confirmDeleteTitle")}
                        content={t("confirmDeleteContent")}
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null) {
                                deleteMut.mutate(
                                    { id: toDeleteId, vendorId },
                                    { onSuccess: () => toastSuccess(t("toastDeleteSuccess")) }
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </div>
            )}
        </div>
    );
}
