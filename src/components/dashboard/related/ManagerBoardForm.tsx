"use client";

import React, {useCallback, useMemo, useState} from "react";
import {Alert, Button, Card, Divider, Input, Select, Space, Spin, Table,} from "antd";
import {FaPen, FaTrashCan, FaUserPlus} from "react-icons/fa6";
import {PiWarningCircleFill} from "react-icons/pi";
import {Controller, FieldError, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import clsx from "clsx";

import {toastError, toastSuccess} from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {useStaffPositions} from "@/hooks/lookup/useLookup";
import {useCreateStaff, useDeleteStaff, useStaffs, useUpdateStaff} from "@/hooks/staffs/useStaffs";
import {LookupItem, Staff} from "@/types/types";
import {useVendorStore} from "@/store/vendorStore";
import {useLocale, useTranslations} from "next-intl";
import {E164_REGEX} from "@/utils/validators";
import PersonPickerModal from "@/components/dashboard/person/PersonPickerModal";

/** Modal برای انتخاب/ساخت شخص */

/* ---------- helpers ---------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

/* ---------- فرم فقط فیلدهای غیرشخصی ---------- */
interface StaffForm {
    position_id?: number;
    phone_number?: string;
    email?: string;
    comments?: string;
}

type PersonMini = {
    id: number;
    first_name: string;
    last_name: string;
    national_id?: string | null;
    passport_number?: string | null;
    mobile_number: string;
    email: string;
    gender?: LookupItem | null;
    education_degree?: LookupItem | null;
};

export default function ManagerBoardForm() {
    const t = useTranslations("staff");
    const tPicker = useTranslations("personPicker");
    const locale = useLocale() as "fa" | "en";

    /* --- Vendor context --- */
    const {vendors} = useVendorStore();
    const vendor = vendors[0];
    const vendorId = vendor?.id;
    const legalEntityTypeId = vendor?.legal_entity_type?.id;
    const isLegal = legalEntityTypeId === 3 || legalEntityTypeId === 2;

    /* --- انتخاب شخص --- */
    const [selectedPerson, setSelectedPerson] = useState<PersonMini | null>(null);
    const [personError, setPersonError] = useState<string | null>(null);
    const [pickerOpen, setPickerOpen] = useState(false);

    // پاک کردن انتخاب شخص
    const clearSelectedPerson = useCallback(() => {
        setSelectedPerson(null);
        setPersonError(null);
    }, []);

    /* --- حذف/ویرایش --- */
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);

    /* ---------- lookups ---------- */
    const {data: positions = [], isLoading: posLoading} = useStaffPositions();

    /* ---------- validation ---------- */
    const schema: ObjectSchema<StaffForm> = useMemo(
        () =>
            yup
                .object({
                    position_id: yup.number().required(t("validation.positionRequired")),
                    phone_number: yup
                        .string()
                        .required(t("validation.phoneRequired"))
                        .matches(E164_REGEX, t("validation.phoneInvalid")),
                    email: yup
                        .string()
                        .required(t("validation.emailRequired"))
                        .email(t("validation.emailInvalid")),
                    comments: yup.string().max(500, t("validation.commentsMax")).optional(),
                })
                .required(),
        [t]
    );

    /* ---------- react-hook-form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: {errors},
    } = useForm<StaffForm>({
        resolver: yupResolver(schema),
        defaultValues: {
            position_id: undefined,
            phone_number: "",
            email: "",
            comments: "",
        },
    });

    /* ---------- CRUD ---------- */
    const {
        data: staffs = [],
        isLoading: staffLoading,
        isError: staffError,
    } = useStaffs(vendorId);

    const createMut = useCreateStaff();
    const updateMut = useUpdateStaff();
    const deleteMut = useDeleteStaff();

    /* ---------- rows (خواندن از person) ---------- */
    const rows = staffs.map((s: Staff) => ({
        id: s.id,
        position_id: s.position.id,
        position_label: locale === "fa" ? s.position.title : s.position.en_title,
        first_name: s.person.first_name,
        last_name: s.person.last_name,
        national_id: s.person.national_id,
        passport_number: s.person.passport_number,
        education_degree_label:
            locale === "fa" ? s.person.education_degree?.title : s.person.education_degree?.en_title,
        phone_number: s.phone_number,
        mobile_number: s.person.mobile_number,
        email: s.email,
        person_id: s.person.id,
        comments: s.comments,
    }));

    /* ---------- start edit ---------- */
    const startEdit = useCallback(
        (recId: number) => {
            const rec = rows.find((r) => r.id === recId);
            if (!rec) return;
            setEditingId(rec.id);

            // ست کردن شخص انتخابی برای کارت
            setSelectedPerson({
                id: rec.person_id,
                first_name: rec.first_name,
                last_name: rec.last_name,
                national_id: rec.national_id,
                passport_number: rec.passport_number,
                mobile_number: rec.mobile_number,
                email: rec.email, // توجه: email نمایش داده شده از staff است؛ اگر ایمیل شخص لازم است جدایش نگه دارید
                gender: undefined,
                education_degree: rec.education_degree_label
                    ? ({id: 0, title: rec.education_degree_label, en_title: rec.education_degree_label} as LookupItem)
                    : undefined,
            });

            // فیلدهای فرم (غیرشخصی)
            setValue("position_id", rec.position_id);
            setValue("phone_number", rec.phone_number);
            setValue("email", rec.email ?? "");
            setValue("comments", rec.comments ?? "");
        },
        [rows, setValue]
    );

    const cancelEdit = () => {
        setEditingId(null);
        setSelectedPerson(null);
        setPersonError(null);
        reset();
    };

    /* ---------- submit ---------- */
    const onSubmit = (data: StaffForm) => {
        if (!vendorId) return;

        if (!selectedPerson?.id) {
            setPersonError(tPicker("validation.nationalOrIgnore")); // پیام مناسب‌تری اگر خواستی بگذار
            toastError(tPicker("validation.nationalOrIgnore"));
            return;
        }

        const payload = {
            vendor_id: vendorId,
            person_id: selectedPerson.id,
            position_id: data.position_id!,
            phone_number: data.phone_number!,
            email: data.email!,
            comments: data.comments ?? "",
        };

        if (editingId) {
            updateMut.mutate(
                {id: editingId, body: payload},
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        cancelEdit();
                    },
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess(t("toastCreateSuccess"));
                    setSelectedPerson(null);
                    reset();
                },
            });
        }
    };

    /* ---------- columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {title: t("table.position"), dataIndex: "position_label"},
        {title: t("table.firstName"), dataIndex: "first_name"},
        {title: t("table.lastName"), dataIndex: "last_name"},
        {
            title: t("table.idOrPassport"),
            render: (_, r) => r?.national_id || r?.passport_number || "-",
        },
        {title: t("table.educationDegree"), dataIndex: "education_degree_label"},
        {title: t("table.phone"), dataIndex: "phone_number"},
        {title: t("table.mobile"), dataIndex: "mobile_number"},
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
                            icon={<FaPen/>}
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            disabled={isEditingRow}
                            icon={<FaTrashCan/>}
                            onClick={() => setToDeleteId(record.id)}
                        />
                    </Space>
                );
            },
        },
    ];

    /* ---------- کارت نمایش شخص ---------- */
    const PersonCard = () =>
        selectedPerson ? (
            <Card
                size="small"
                className="!bg-gray-50"
            >
                <div>
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan/>}
                        onClick={clearSelectedPerson}
                    />
                </div>
                <div className="mr-0 md:mr-10 grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                    <div>
                        <strong>{tPicker("result.firstName")}:</strong> {selectedPerson.first_name}
                    </div>
                    <div>
                        <strong>{tPicker("result.lastName")}:</strong> {selectedPerson.last_name}
                    </div>
                    <div>
                        <strong>{tPicker("result.mobile")}:</strong> {selectedPerson.mobile_number}
                    </div>
                    <div>
                        <strong>{tPicker("result.email")}:</strong> {selectedPerson.email}
                    </div>
                    <div>
                        <strong>{tPicker("result.nationalOrPassport")}:</strong>{" "}
                        {selectedPerson.national_id || selectedPerson.passport_number || "-"}
                    </div>
                    {selectedPerson.education_degree && (
                        <div>
                            <strong>{tPicker("result.education")}:</strong>{" "}
                            {locale === "fa"
                                ? selectedPerson.education_degree.title
                                : selectedPerson.education_degree.en_title}
                        </div>
                    )}
                </div>
            </Card>
        ) : (
            <Alert
                type="warning"
                showIcon
                message={t("noPersonSelected") /* پیام i18n اضافه کن */}
                description={t("pleasePickPerson") /* پیام i18n اضافه کن */}
            />
        );

    /* ---------- render ---------- */
    return (
        <div
            dir={locale === "fa" ? "rtl" : "ltr"}
            className={clsx("w-full text-[0.9rem]", locale === "fa" ? "text-right" : "text-left")}
        >
            {isLegal && (
                <div className="mb-5 flex items-center gap-2">
                    <PiWarningCircleFill className="text-[1.5rem] text-main-yellow"/>
                    <span className="text-[0.8rem] text-side-green">{t("warningLegal")}</span>
                </div>
            )}

            {/* ---- انتخاب شخص + کارت ---- */}
            <div className="flex items-center justify-between mb-3">
                <div className="font-medium">{t("pickPersonTitle") /* i18n */}</div>
                <Button
                    type="primary"
                    icon={<FaUserPlus/>}
                    onClick={() => {
                        setPersonError(null);
                        setPickerOpen(true);
                    }}
                    disabled={!!selectedPerson} // وقتی شخص انتخاب شده است، غیرفعال
                >
                    {t("pickPersonBtn") /* i18n */}
                </Button>
            </div>

            <PersonCard/>
            {personError && <div className="text-xs text-red-500 mt-1">{personError}</div>}

            <Divider/>

            {/* form: فقط فیلدهای غیرشخصی */}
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
                            render={({field}) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={posLoading}
                                    placeholder={t("placeholderSelect")}
                                    options={(positions as LookupItem[]).map((p) => ({
                                        value: p.id,
                                        label: locale === "fa" ? p.title : p.en_title,
                                    }))}
                                    status={getStatus(errors.position_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.position_id && (
                            <span className="text-xs text-red-500">{errors.position_id.message}</span>
                        )}
                    </div>

                    {/* phone */}
                    <div>
                        <label className="block mb-1">{t("table.phone")}</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({field}) => (
                                <Input {...field} status={getStatus(errors.phone_number)}/>
                            )}
                        />
                        {errors.phone_number && (
                            <span className="text-xs text-red-500">{errors.phone_number.message}</span>
                        )}
                    </div>

                    {/* email */}
                    <div>
                        <label className="block mb-1">{t("email")}</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({field}) => <Input {...field} status={getStatus(errors.email)}/>}
                        />
                        {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
                    </div>
                </div>

                {/* comments */}
                <div>
                    <label className="block mb-1">{t("comments")}</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({field}) => <Input.TextArea {...field} rows={4}/>}
                    />
                </div>

                {/* buttons */}
                <div className="mt-6 flex justify-end gap-2">
                    {editingId !== null && <Button onClick={cancelEdit}>{t("cancel")}</Button>}

                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            editingId
                                ? "!py-3 !px-10 !text-black !bg-main-yellow hover:!bg-main-yellow"
                                : "!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                        }
                        disabled={posLoading || createMut.isPending || updateMut.isPending}
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* table */}
            {staffLoading ? (
                <Spin/>
            ) : staffError ? (
                <Alert type="error" showIcon message={t("fetchError")}/>
            ) : (
                <div>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{pageSize: 8}}
                            className="!min-w-[950px]"
                            scroll={{x: true}}
                            rowClassName={(record) => (record.id === editingId ? "bg-yellow-100/60" : "")}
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
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess(t("toastDeleteSuccess"))}
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </div>
            )}

            {/* ---- Person Picker Modal ---- */}
            <PersonPickerModal
                open={pickerOpen}
                onClose={() => setPickerOpen(false)}
                vendor={vendor}
                onPersonSelected={(p: PersonMini) => {
                    const chosen = p as PersonMini;
                    setSelectedPerson({
                        id: chosen.id,
                        first_name: chosen.first_name,
                        last_name: chosen.last_name,
                        national_id: chosen.national_id ?? null,
                        passport_number: chosen.passport_number ?? null,
                        mobile_number: chosen.mobile_number,
                        email: chosen.email,
                        gender: chosen.gender ?? null,
                        education_degree: chosen.education_degree ?? null,
                    });
                    setPersonError(null);
                    setPickerOpen(false);
                    if (editingId !== null) {
                        // اگر در حالت ویرایش بودیم و شخص را تغییر دادیم، همان id در payload استفاده خواهد شد
                    }
                }}
            />
        </div>
    );
}
