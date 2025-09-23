"use client";

import React, { useEffect, useRef, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button, Divider, Input, Select, Alert, Card } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import LocaleAwareDatePicker from "@/components/LocaleAwareDatePicker";
import { useCreateVendor, useUpdateVendor } from "@/hooks/vendors/useVendors";
import { useVendorStore } from "@/store/vendorStore";
import { E164_REGEX } from "@/utils/validators";
import { useRouter } from "next/navigation";
import {
    useEducationDegrees,
    useGenders,
    useLegalEntityTypes,
    useVendorCategories,
    useVendorTitles,
} from "@/hooks/lookup/useLookup";
import { LookupItem } from "@/types/types";
import { vendorToForm } from "@/utils/vendorToFrom";
import { toastSuccess } from "@/lib/toast";
import { useLocale, useTranslations } from "next-intl";
import clsx from "clsx";
import {FaUserPlus, FaTrashCan} from "react-icons/fa6";
import PersonPickerModal from "@/components/dashboard/person/PersonPickerModal";

const { Option } = Select;

/* ---------- انواع ---------- */
type LEType = 1 | 2 | 3 | 4 | 5;

/* ---------- PersonMini همگام با مودال ---------- */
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

/* ---------- اینترفیس ---------- */
interface FormValues {
    /* عمومی */
    legal_entity_type_id: LEType;
    vendor_title_id?: number;

    /* عمومیِ حقوقی */
    vendor_category_id?: number;

    /* فیلد مشترک فروشگاهی */
    company_name?: string;

    /* فیلد شخص انتخاب‌شده */
    person_id?: number;

    /* حقوقی داخلی */
    company_english_name?: string;
    trade_name?: string;
    economic_code?: string;
    national_id_code?: string;
    registration_number?: string;
    registration_date?: Dayjs | null;
    workshop_insurance_number?: string;
    vat_number?: string;
    tax_registration_number?: string;
    license_number?: string;

    /* تماس */
    phone_number_1?: string;
    phone_number_2?: string;
    phone_number_3?: string;
    mobile_number?: string;
    fax?: string;
    website?: string;
    email?: string;
    comments?: string;
}

const grid = "flex flex-col md:grid md:grid-cols-3 gap-4";

/* فرم خالی بر اساس نوع */
function getEmptyForm(type: LEType): FormValues {
    return {
        legal_entity_type_id: type,
        vendor_title_id: undefined,
        vendor_category_id: undefined,

        // فقط فروشگاهی:
        company_name: type === 5 ? "" : undefined,

        // فقط حقوقی‌ها:
        company_english_name: "",
        trade_name: "",
        economic_code: "",
        national_id_code: "",
        registration_number: "",
        registration_date: null,
        workshop_insurance_number: "",
        vat_number: "",
        tax_registration_number: "",
        license_number: "",

        // انتخاب شخص
        person_id: undefined,

        // تماس
        phone_number_1: "",
        phone_number_2: "",
        phone_number_3: "",
        mobile_number: "",
        fax: "",
        website: "",
        email: "",
        comments: "",
    };
}

export default function VendorInitialInfoForm() {
    const t = useTranslations("initial");
    const tPicker = useTranslations("personPicker");
    const locale = useLocale() as "fa" | "en";
    const router = useRouter();

    const { vendors, setVendors } = useVendorStore();
    const editingVendor = vendors.length > 0 ? vendors[0] : null;

    /* ---------- lookups ---------- */
    const { data: genderOpts = [], isLoading: gL } = useGenders();
    const { data: vendorTitleOpts = [], isLoading: tL } = useVendorTitles();
    const { data: vendorCategoryOpts = [], isLoading: cL } = useVendorCategories();
    const { data: educationDegreeOpts = [], isLoading: eL } = useEducationDegrees();
    const { data: legalEntityOpts = [], isLoading: lL } = useLegalEntityTypes();

    const renderOptions = (list?: LookupItem[]) =>
        list?.map((o) => (
            <Option key={o.id} value={o.id}>
                {locale === "fa" ? o.title : o.en_title}
            </Option>
        ));

    /* ---------- انتخاب شخص ---------- */
    const [selectedPerson, setSelectedPerson] = useState<PersonMini | null>(null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [personError, setPersonError] = useState<string | null>(null);

    /* ---------- اعتبارسنجی ---------- */
    const required = (schema: yup.AnyObject) => schema.required(t("error.required"));
    const MOBILE_MSG = t("error.invalidMobile");
    const PHONE_MSG = t("error.invalidPhone");
    const FAX_MSG = t("error.invalidFax");

    const optionalPhone = yup
        .string()
        .matches(E164_REGEX, { message: PHONE_MSG, excludeEmptyString: true })
        .notRequired();

    const optionalFax = yup
        .string()
        .matches(E164_REGEX, { message: FAX_MSG, excludeEmptyString: true })
        .notRequired();

    const schemaByType: Record<LEType, yup.AnySchema> = {
        /* حقیقی خارجی (۱) */
        1: yup.object({
            vendor_title_id: required(yup.number()),
            person_id: required(yup.number()),
            phone_number_1: required(yup.string().matches(E164_REGEX, PHONE_MSG)),
            fax: optionalFax,
            email: required(yup.string().email()),
            comments: yup.string().max(1000).optional(),
        }),

        /* حقوقی خارجی (۲) — بدون تغییر نسبت به قبل */
        2: yup.object({
            vendor_title_id: required(yup.number()),
            company_name: required(yup.string()),
            vendor_category_id: required(yup.number()),
            trade_name: required(yup.string()),
            license_number: required(yup.string()),
            tax_registration_number: required(yup.string()),
            registration_date: required(yup.mixed<Dayjs>()),
            phone_number_1: required(yup.string().matches(E164_REGEX, PHONE_MSG)),
            phone_number_2: optionalPhone,
            phone_number_3: optionalPhone,
            fax: optionalFax,
            email: required(yup.string().email()),
            mobile_number: yup.string().matches(E164_REGEX, MOBILE_MSG).required(t("error.required")),
        }),

        /* حقوقی داخلی (۳) — بدون تغییر نسبت به قبل */
        3: yup.object({
            vendor_title_id: required(yup.number()),
            company_name: required(yup.string()),
            vendor_category_id: required(yup.number()),
            company_english_name: required(yup.string()),
            trade_name: required(yup.string()),
            economic_code: required(yup.string().matches(/^\d{12}$/, t("error.invalidEconomic"))),
            national_id_code: required(yup.string().matches(/^\d{11}$/, t("error.invalidNICode"))),
            registration_number: required(yup.string()),
            registration_date: required(yup.mixed<Dayjs>()),
            workshop_insurance_number: required(yup.string()),
            phone_number_1: required(yup.string().matches(E164_REGEX, PHONE_MSG)),
            phone_number_2: optionalPhone,
            phone_number_3: optionalPhone,
            fax: optionalFax,
            email: required(yup.string().email()),
            mobile_number: yup.string().matches(E164_REGEX, MOBILE_MSG).required(t("error.required")),
        }),

        /* حقیقی داخلی (۴) */
        4: yup.object({
            vendor_title_id: required(yup.number()),
            person_id: required(yup.number()),
            phone_number_1: required(yup.string().matches(E164_REGEX, PHONE_MSG)),
            fax: optionalFax,
            email: required(yup.string().email()),
            comments: yup.string().max(1000).optional(),
        }),

        /* فروشگاهی (۵) */
        5: yup.object({
            vendor_title_id: required(yup.number()),
            person_id: required(yup.number()),
            company_name: required(yup.string()),
            phone_number_1: required(yup.string().matches(E164_REGEX, PHONE_MSG)),
            fax: optionalFax,
            email: required(yup.string().email()),
            comments: yup.string().max(1000).optional(),
        }),
    };

    const dynamicSchema = yup.lazy((v: FormValues) => schemaByType[v.legal_entity_type_id]);

    /* ---------- فرم ---------- */
    const { control, handleSubmit, reset, setValue, formState } = useForm<FormValues>({
        resolver: yupResolver(dynamicSchema),
        defaultValues: editingVendor ? vendorToForm(editingVendor) : { legal_entity_type_id: 3 },
        shouldUnregister: true,
    });

    const entityType = useWatch({ control, name: "legal_entity_type_id" });

    /* بار اول: اگر در حالت ویرایش و شخص وجود دارد، آن را ست کن */
    const firstLoadRef = useRef(true);
    useEffect(() => {
        if (editingVendor && firstLoadRef.current) {
            reset(vendorToForm(editingVendor));
            // اگر نوع شخصی است و vendor.person موجود است:
            if ([1, 4, 5].includes(editingVendor.legal_entity_type.id) && editingVendor.person) {
                const p = editingVendor.person;
                setSelectedPerson({
                    id: p.id,
                    first_name: p.first_name,
                    last_name: p.last_name,
                    national_id: p.national_id,
                    passport_number: p.passport_number,
                    mobile_number: p.mobile_number,
                    email: p.email,
                    gender: p.gender,
                    education_degree: p.education_degree,
                });
                setValue("person_id", p.id, { shouldValidate: true });
            }
            firstLoadRef.current = false;
        }
    }, [editingVendor, reset, setValue]);

    /* ---------- mutations ---------- */
    const createVendor = useCreateVendor();
    const updateVendor = useUpdateVendor();

    /* ---------- PersonCard ---------- */
    const PersonCard = () =>
        selectedPerson ? (
            <Card size="small" className="!bg-gray-50">
                <div>
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan />}
                        onClick={() => {
                            setSelectedPerson(null);
                            setValue("person_id", undefined, { shouldValidate: true });
                            setPersonError(null);
                        }}/>
                </div>
                <div className="mr-10 grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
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
                message={t("noPersonSelected")}
                description={t("pleasePickPerson")}
            />
        );

    /* ---------- submit ---------- */
    const onSubmit: SubmitHandler<FormValues> = (data) => {
        // اطمینان از انتخاب شخص برای 1/4/5
        if ([1, 4, 5].includes(data.legal_entity_type_id) && !data.person_id) {
            setPersonError(t("pleasePickPerson"));
            return;
        }

        const payload = {
            ...data,
            registration_date: data.registration_date?.toDate().toISOString(),
            // birth_date دیگر در این فرم ارسال نمی‌شود؛ شخص از قبل در person موجود است
            has_iso_certification: editingVendor?.has_iso_certification ?? false,
            has_iran_standard: editingVendor?.has_iran_standard ?? false,
            has_guarantee: editingVendor?.has_guarantee ?? false,
            has_warranty: editingVendor?.has_warranty ?? false,
            has_specific_standard: editingVendor?.has_specific_standard ?? false,
            // نکته: برای 1/4/5 فقط person_id و سایر فیلدهای خواسته‌شده ارسال می‌شوند
        };

        if (editingVendor) {
            updateVendor.mutate(
                { id: editingVendor.id, body: payload },
                {
                    onSuccess: (updated) => {
                        setVendors(vendors.map((v) => (v.id === updated.id ? updated : v)));
                        toastSuccess(t("toast.updated"));
                        router.push("/dashboard/activity");
                    },
                }
            );
        } else {
            createVendor.mutate(payload, {
                onSuccess: (created) => {
                    setVendors([created]);
                    toastSuccess(t("toast.saved"));
                    router.push("/dashboard/activity");
                },
            });
        }
    };

    /* ---------- UI ---------- */
    return (
        <div
            dir={locale === "fa" ? "rtl" : "ltr"}
            className={clsx("p-6 bg-white shadow rounded text-[0.9rem]", locale === "fa" ? "text-right" : "text-left")}
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* انتخاب شخصیت حقوقی */}
                <div>
                    <label className="block mb-1">{t("legalEntity")}</label>
                    <Controller
                        name="legal_entity_type_id"
                        control={control}
                        render={({ field, fieldState }) => (
                            <>
                                <Select
                                    {...field}
                                    loading={lL}
                                    onChange={(val: LEType) => {
                                        field.onChange(val);
                                        setSelectedPerson(null);
                                        setPersonError(null);
                                        reset(getEmptyForm(val));
                                    }}
                                    status={fieldState.error ? "error" : ""}
                                    className="w-full md:w-1/2"
                                >
                                    {renderOptions(legalEntityOpts)}
                                </Select>
                                {fieldState.error && (
                                    <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                )}
                            </>
                        )}
                    />
                </div>

                <Divider />

                {/* ======= بلوک انتخاب شخص برای 1/4/5 ======= */}
                {[1, 4, 5].includes(entityType as LEType) && (
                    <div className="space-y-3">
                        {/* فیلد مخفی برای person_id تا در اعتبارسنجی استفاده شود */}
                        <Controller
                            name="person_id"
                            control={control}
                            render={() => null}
                        />

                        <div className="flex items-center justify-between mb-2">
                            <div className="font-medium">{t("pickPersonTitle")}</div>
                            <Button
                                type="primary"
                                icon={<FaUserPlus />}
                                onClick={() => {
                                    setPersonError(null);
                                    setPickerOpen(true);
                                }}
                                disabled={!!selectedPerson}
                            >
                                {t("pickPersonBtn")}
                            </Button>
                        </div>

                        <PersonCard />
                        {personError && <div className="text-xs text-red-500 mt-1">{personError}</div>}
                    </div>
                )}

                {/* ------------------ فروشگاهی (۵) ------------------ */}
                {entityType === 5 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">{t("title")}</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={tL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام فروشگاه */}
                        <div>
                            <label className="block mb-1">{t("shopName")}</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">{t("phone1")}</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">{t("fax")}</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">{t("email")}</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">{t("comments")}</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input.TextArea {...field} rows={3} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* ------------------ حقوقی داخلی (۳) ------------------ */}
                {entityType === 3 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">{t("title")}</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={tL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام شرکت */}
                        <div>
                            <label className="block mb-1">{t("companyName")}</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نوع شرکت */}
                        <div>
                            <label className="block mb-1">{t("companyType")}</label>
                            <Controller
                                name="vendor_category_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={cL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorCategoryOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام انگلیسی شرکت */}
                        <div>
                            <label className="block mb-1">{t("companyNameEn")}</label>
                            <Controller
                                name="company_english_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام تجاری */}
                        <div>
                            <label className="block mb-1">{t("tradeName")}</label>
                            <Controller
                                name="trade_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* کد اقتصادی */}
                        <div>
                            <label className="block mb-1">{t("economicCode")}</label>
                            <Controller
                                name="economic_code"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* شناسه ملی */}
                        <div>
                            <label className="block mb-1">{t("nationalIdCode")}</label>
                            <Controller
                                name="national_id_code"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره ثبت */}
                        <div>
                            <label className="block mb-1">{t("registrationNumber")}</label>
                            <Controller
                                name="registration_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ ثبت */}
                        <div>
                            <label className="block mb-1">{t("registrationDate")}</label>
                            <Controller
                                name="registration_date"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره بیمه کارگاه */}
                        <div>
                            <label className="block mb-1">{t("insuranceNumber")}</label>
                            <Controller
                                name="workshop_insurance_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن‌ها */}
                        <div>
                            <label className="block mb-1">{t("phone1")}</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        <div>
                            <label className="block mb-1">{t("phone2")}</label>
                            <Controller
                                name="phone_number_2"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        <div>
                            <label className="block mb-1">{t("phone3")}</label>
                            <Controller
                                name="phone_number_3"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">{t("mobile")}</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">{t("fax")}</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* وبسایت */}
                        <div>
                            <label className="block mb-1">{t("website")}</label>
                            <Controller
                                name="website"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">{t("email")}</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">{t("comments")}</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input.TextArea {...field} rows={3} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* ------------------ حقوقی خارجی (۲) ------------------ */}
                {entityType === 2 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">{t("title")}</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={tL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام شرکت */}
                        <div>
                            <label className="block mb-1">{t("companyName")}</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نوع شرکت */}
                        <div>
                            <label className="block mb-1">{t("companyType")}</label>
                            <Controller
                                name="vendor_category_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={cL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorCategoryOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام تجاری */}
                        <div>
                            <label className="block mb-1">{t("tradeName")}</label>
                            <Controller
                                name="trade_name"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* License number */}
                        <div>
                            <label className="block mb-1">{t("licenseNumber")}</label>
                            <Controller
                                name="license_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* Tax registration number */}
                        <div>
                            <label className="block mb-1">{t("taxRegNumber")}</label>
                            <Controller
                                name="tax_registration_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ ثبت */}
                        <div>
                            <label className="block mb-1">{t("registrationDate")}</label>
                            <Controller
                                name="registration_date"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن‌ها */}
                        <div>
                            <label className="block mb-1">{t("phone1")}</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        <div>
                            <label className="block mb-1">{t("phone2")}</label>
                            <Controller
                                name="phone_number_2"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        <div>
                            <label className="block mb-1">{t("phone3")}</label>
                            <Controller
                                name="phone_number_3"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">{t("mobile")}</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">{t("fax")}</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* وبسایت */}
                        <div>
                            <label className="block mb-1">{t("website")}</label>
                            <Controller
                                name="website"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">{t("email")}</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">{t("comments")}</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input.TextArea {...field} rows={3} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* ------------------ حقیقی داخلی (۴) ------------------ */}
                {entityType === 4 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">{t("title")}</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={tL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">{t("phone1")}</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">{t("fax")}</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">{t("email")}</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">{t("comments")}</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input.TextArea {...field} rows={3} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* ------------------ حقیقی خارجی (۱) ------------------ */}
                {entityType === 1 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">{t("title")}</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Select {...field} allowClear loading={tL} className="w-full" status={fieldState.error ? "error" : ""}>
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">{t("phone1")}</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">{t("fax")}</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">{t("email")}</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input {...field} value={field.value ?? ""} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">{t("comments")}</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({ field, fieldState }) => (
                                    <>
                                        <Input.TextArea {...field} rows={3} status={fieldState.error ? "error" : ""} />
                                        {fieldState.error && <span className="text-red-500 text-xs">{fieldState.error.message}</span>}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* دکمه‌ها */}
                <div className="flex justify-between pt-6">
                    <Button
                        type="primary"
                        loading={createVendor.isPending || updateVendor.isPending || formState.isSubmitting}
                        htmlType="submit"
                    >
                        {t("button.next")}
                    </Button>
                </div>
            </form>

            {/* مودال انتخاب شخص */}
            {[1, 4, 5].includes(entityType as LEType) && (
                <PersonPickerModal
                    open={pickerOpen}
                    onClose={() => setPickerOpen(false)}
                    vendor={{
                        legal_entity_type: { id: entityType },
                    }}
                    onPersonSelected={(p: PersonMini) => {
                        setSelectedPerson({
                            id: p.id,
                            first_name: p.first_name,
                            last_name: p.last_name,
                            national_id: p.national_id ?? null,
                            passport_number: p.passport_number ?? null,
                            mobile_number: p.mobile_number,
                            email: p.email,
                            gender: p.gender ?? null,
                            education_degree: p.education_degree ?? null,
                        });
                        setValue("person_id", p.id, { shouldValidate: true });
                        setPersonError(null);
                        setPickerOpen(false);
                    }}
                />
            )}
        </div>
    );
}
