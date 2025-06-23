// src/components/dashboard/inital-info/VendorInitialInfoForm.tsx
"use client";

import React, {useEffect} from "react";
import {Controller, SubmitHandler, useForm, useWatch,} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {Button, Divider, Input, Select} from "antd";
import type {Dayjs} from "dayjs";
import dayjs from "dayjs";
import LocaleAwareDatePicker from "@/components/LocaleAwareDatePicker";
import {useCreateVendor, useUpdateVendor,} from "@/hooks/vendors/useVendors";
import {useVendorStore} from "@/store/vendorStore";

import {useRouter} from "next/navigation";
import {
    useEducationDegrees,
    useGenders,
    useLegalEntityTypes,
    useVendorCategories,
    useVendorTitles
} from "@/hooks/lookup/useLookup";
import {LookupItem} from "@/types/types";
import {vendorToForm} from "@/utils/vendorToFrom";
import {toastSuccess} from "@/lib/toast";
import {useLocale} from "next-intl";
import clsx from "clsx";


const {Option} = Select;

function getEmptyForm(type: LEType): FormValues {
    return {
        legal_entity_type_id: type,

        vendor_title_id: undefined,
        vendor_category_id: undefined,

        company_name: "",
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

        gender_id: undefined,
        first_name: "",
        last_name: "",
        national_id:"",
        passport_number: "",
        birth_date: null,
        education_degree_id: undefined,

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

/* ---------- انواع ---------- */
type LEType = 1 | 2 | 3 | 4 | 5;



/* ---------- اینترفیس ---------- */
interface FormValues {
    /* عمومی */
    legal_entity_type_id: LEType;
    vendor_title_id?: number; // عنوان

    /* عمومیِ حقوقی */
    vendor_category_id?: number; // نوع شرکت

    /* مشترک حقوقی */
    company_name?: string;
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

    /* مشترک حقیقی */
    gender_id?: number;
    first_name?: string;
    last_name?: string;
    national_id?:string;
    passport_number?: string;
    birth_date?: Dayjs | null;
    education_degree_id?: number;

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

/* ---------- ولیدیشن ---------- */
const required = (schema: yup.AnyObject) => schema.required("این فیلد ضروری است");

const schemaByType: Record<LEType, yup.AnySchema> = {
    /* فروشگاهی */
    5: yup.object({
        vendor_title_id: required(yup.number()),
        company_name: required(yup.string()),
        gender_id: required(yup.number()),
        first_name: required(yup.string()),
        last_name: required(yup.string()),
        national_id: required(yup.string()),
        birth_date: required(yup.mixed<Dayjs>()),
        education_degree_id: required(yup.number()),
        email: required(yup.string().email()),
        phone_number_1: required(yup.string()),
    }),

    /* حقوقی خارجی */
    2: yup.object({
        vendor_title_id: required(yup.number()),
        company_name: required(yup.string()),
        vendor_category_id: required(yup.number()),
        trade_name: required(yup.string()),
        license_number: required(yup.string()),
        tax_registration_number: required(yup.string()),
        registration_date: required(yup.mixed<Dayjs>()),
        phone_number_1: required(yup.string()),
        email: required(yup.string().email()),
    }),

    /* حقوقی داخلی */
    3: yup.object({
        vendor_title_id: required(yup.number()),
        company_name: required(yup.string()),
        vendor_category_id: required(yup.number()),
        company_english_name: required(yup.string()),
        trade_name: required(yup.string()),
        economic_code: required(yup.string()),
        national_id_code: required(yup.string()),
        registration_number: required(yup.string()),
        registration_date: required(yup.mixed<Dayjs>()),
        workshop_insurance_number: required(yup.string()),
        vat_number: required(yup.string()),
        phone_number_1: required(yup.string()),
        email: required(yup.string().email()),
    }),

    /* حقیقی داخلی */
    4: yup.object({
        vendor_title_id: required(yup.number()),
        gender_id: required(yup.number()),
        first_name: required(yup.string()),
        last_name: required(yup.string()),
        national_id: required(yup.string()),
        birth_date: required(yup.mixed<Dayjs>()),
        education_degree_id: required(yup.number()),
        phone_number_1: required(yup.string()),
        email: required(yup.string().email()),
    }),

    /* حقیقی خارجی */
    1: yup.object({
        vendor_title_id: required(yup.number()),
        gender_id: required(yup.number()),
        first_name: required(yup.string()),
        last_name: required(yup.string()),
        passport_number: required(yup.string()),
        birth_date: required(yup.mixed<Dayjs>()),
        education_degree_id: required(yup.number()),
        phone_number_1: required(yup.string()),
        email: required(yup.string().email()),
    }),
};

const dynamicSchema = yup.lazy((v: FormValues) => {
    return schemaByType[v.legal_entity_type_id];
});

const grid = "flex flex-col md:grid md:grid-cols-3 gap-4";

export default function VendorInitialInfoForm() {
    /* ---------- store & router ---------- */
    const {vendors, setVendors} = useVendorStore();
    const locale = useLocale() as 'fa' | 'en';
    const editingVendor = vendors.length > 0 ? vendors[0] : null;
    console.log("editingVendor", editingVendor);
    const router = useRouter();

    const {control, handleSubmit, reset, formState} = useForm<FormValues>({
        resolver: yupResolver(dynamicSchema),
        defaultValues: editingVendor
            ? vendorToForm(editingVendor)
            : {legal_entity_type_id: 3},
        shouldUnregister: true,
    });


    /* ---------- mutations ---------- */
    const createVendor = useCreateVendor();
    const updateVendor = useUpdateVendor();


    const {data: genderOpts = [], isLoading: gL} = useGenders();
    const {data: vendorTitleOpts = [], isLoading: tL} = useVendorTitles();
    const {data: vendorCategoryOpts = [], isLoading: cL} = useVendorCategories();
    const {data: educationDegreeOpts = [], isLoading: eL} = useEducationDegrees();
    const {data: LegalEntityOpts = [], isLoading: lL} = useLegalEntityTypes();

    const renderOptions = (list?: LookupItem[]) =>
        list?.map((o) => (
            <Option key={o.id} value={o.id}>
                {locale==="fa"? o.title : o.en_title}
            </Option>
        ));

    const entityType = useWatch({control, name: "legal_entity_type_id"});

    const firstLoadRef = React.useRef(true);
    useEffect(() => {
        if (editingVendor && firstLoadRef.current) {
            reset(vendorToForm(editingVendor));
            firstLoadRef.current = false;
        }
    }, [editingVendor, reset]);

    const onSubmit: SubmitHandler<FormValues> = (data) => {
        const payload = {
            ...data,
            registration_date: data.registration_date?.toDate().toISOString(),
            birth_date: data.birth_date?.toDate().toISOString(),

            has_iso_certification: editingVendor?.has_iso_certification ?? false,
            has_iran_standard: editingVendor?.has_iran_standard ?? false,
            has_guarantee: editingVendor?.has_guarantee ?? false,
            has_warranty: editingVendor?.has_warranty ?? false,
            has_specific_standard: editingVendor?.has_specific_standard ?? false,
        };
        if (editingVendor) {
            /* ----------- PUT ----------- */
            updateVendor.mutate(
                {id: editingVendor.id, body: payload},
                {
                    onSuccess: (updated) => {
                        setVendors(
                            vendors.map((v) => (v.id === updated.id ? updated : v))
                        );
                        toastSuccess("ویرایش اطلاعات اولیه با موفقیت انجام شد")
                        router.push("/dashboard/activity");
                    },
                }
            );
        } else {
            /* ----------- POST ----------- */
            createVendor.mutate(payload, {
                onSuccess: (created) => {
                    setVendors([created])
                    toastSuccess("ثبت اطلاعات اولیه با موفقیت انجام شد")
                    router.push("/dashboard/activity");
                },
            });
        }
    };

    /* ---------- فرم ---------- */
    return (
        <div dir={locale === "fa" ? "rtl" : "ltr"} className={clsx("p-6 bg-white shadow rounded text-[0.9rem]",locale ==="fa" ? "text-right" : "text-left")}>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
            >
                {/* انتخاب شخصیت حقوقی */}
                <div>
                    <label className="block mb-1">شخصیت تامین‌کننده</label>
                    <Controller
                        name="legal_entity_type_id"
                        control={control}
                        render={({field, fieldState}) => (
                            <>
                                <Select  {...field} loading={lL} onChange={(val) => {
                                    field.onChange(val);
                                    reset(getEmptyForm(val));
                                }} status={fieldState.error ? "error" : ""} className="w-full md:w-1/2">
                                    {renderOptions(LegalEntityOpts)}
                                </Select>
                                {fieldState.error && (
                                    <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                )}
                            </>
                        )}
                    />
                </div>

                <Divider/>

                {/* ------------------ فروشگاهی ------------------ */}
                {entityType === 5 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">عنوان</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={tL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام فروشگاه */}
                        <div>
                            <label className="block mb-1">نام فروشگاه</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* جنسیت */}
                        <div>
                            <label className="block mb-1">جنسیت</label>
                            <Controller
                                name="gender_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={gL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(genderOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام */}
                        <div>
                            <label className="block mb-1">نام</label>
                            <Controller
                                name="first_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام خانوادگی */}
                        <div>
                            <label className="block mb-1">نام خانوادگی</label>
                            <Controller
                                name="last_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* کد ملی */}
                        <div>
                            <label className="block mb-1">کد ملی</label>
                            <Controller
                                name="national_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ تولد */}
                        <div>
                            <label className="block mb-1">تاریخ تولد</label>
                            <Controller
                                name="birth_date"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* مدرک تحصیلی */}
                        <div>
                            <label className="block mb-1">مدرک تحصیلی</label>
                            <Controller
                                name="education_degree_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={eL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(educationDegreeOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">ایمیل</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن */}
                        <div>
                            <label className="block mb-1">تلفن</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">شماره همراه</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">فکس</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">توضیحات</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input.TextArea
                                            {...field}
                                            rows={3}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}

                {/* ------------------ حقوقی داخلی ------------------ */}
                {entityType === 3 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">عنوان</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={tL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام شرکت */}
                        <div>
                            <label className="block mb-1">نام شرکت</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نوع شرکت */}
                        <div>
                            <label className="block mb-1">نوع شرکت</label>
                            <Controller
                                name="vendor_category_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={cL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorCategoryOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام انگلیسی شرکت */}
                        <div>
                            <label className="block mb-1">نام انگلیسی شرکت</label>
                            <Controller
                                name="company_english_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام تجاری */}
                        <div>
                            <label className="block mb-1">نام تجاری</label>
                            <Controller
                                name="trade_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* کد اقتصادی */}
                        <div>
                            <label className="block mb-1">کد اقتصادی</label>
                            <Controller
                                name="economic_code"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شناسه ملی */}
                        <div>
                            <label className="block mb-1">شناسه ملی</label>
                            <Controller
                                name="national_id_code"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره ثبت */}
                        <div>
                            <label className="block mb-1">شماره ثبت</label>
                            <Controller
                                name="registration_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ ثبت */}
                        <div>
                            <label className="block mb-1">تاریخ ثبت</label>
                            <Controller
                                name="registration_date"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره بیمه کارگاه */}
                        <div>
                            <label className="block mb-1">شماره بیمه کارگاه</label>
                            <Controller
                                name="workshop_insurance_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره شناسایی مالیات بر ارزش افزوده */}
                        <div>
                            <label className="block mb-1">شماره شناسایی مالیات بر ارزش افزوده</label>
                            <Controller
                                name="vat_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">تلفن 1</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 2 */}
                        <div>
                            <label className="block mb-1">تلفن 2</label>
                            <Controller
                                name="phone_number_2"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 3 */}
                        <div>
                            <label className="block mb-1">تلفن 3</label>
                            <Controller
                                name="phone_number_3"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">شماره همراه</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">فکس</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* وبسایت */}
                        <div>
                            <label className="block mb-1">وبسایت</label>
                            <Controller
                                name="website"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">ایمیل</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">توضیحات</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input.TextArea
                                            {...field}
                                            rows={3}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}


                {/* ------------------ حقوقی خارجی ------------------ */}
                {entityType === 2 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">عنوان</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={tL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام شرکت */}
                        <div>
                            <label className="block mb-1">نام شرکت</label>
                            <Controller
                                name="company_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نوع شرکت */}
                        <div>
                            <label className="block mb-1">نوع شرکت</label>
                            <Controller
                                name="vendor_category_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={cL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorCategoryOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام تجاری */}
                        <div>
                            <label className="block mb-1">نام تجاری</label>
                            <Controller
                                name="trade_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* License number */}
                        <div>
                            <label className="block mb-1">License number</label>
                            <Controller
                                name="license_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* Tax registration number */}
                        <div>
                            <label className="block mb-1">Tax registration number</label>
                            <Controller
                                name="tax_registration_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ ثبت */}
                        <div>
                            <label className="block mb-1">تاریخ ثبت</label>
                            <Controller
                                name="registration_date"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">تلفن 1</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 2 */}
                        <div>
                            <label className="block mb-1">تلفن 2</label>
                            <Controller
                                name="phone_number_2"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 3 */}
                        <div>
                            <label className="block mb-1">تلفن 3</label>
                            <Controller
                                name="phone_number_3"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">شماره همراه</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">فکس</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* وبسایت */}
                        <div>
                            <label className="block mb-1">وبسایت</label>
                            <Controller
                                name="website"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">ایمیل</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">توضیحات</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input.TextArea
                                            {...field}
                                            rows={3}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}


                {/* ------------------ حقیقی داخلی ------------------ */}
                {entityType === 4 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">عنوان</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={tL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* جنسیت */}
                        <div>
                            <label className="block mb-1">جنسیت</label>
                            <Controller
                                name="gender_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={gL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(genderOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام */}
                        <div>
                            <label className="block mb-1">نام</label>
                            <Controller
                                name="first_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام خانوادگی */}
                        <div>
                            <label className="block mb-1">نام خانوادگی</label>
                            <Controller
                                name="last_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* کد ملی */}
                        <div>
                            <label className="block mb-1">کد ملی</label>
                            <Controller
                                name="national_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ تولد */}
                        <div>
                            <label className="block mb-1">تاریخ تولد</label>
                            <Controller
                                name="birth_date"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* مدرک تحصیلی */}
                        <div>
                            <label className="block mb-1">مدرک تحصیلی</label>
                            <Controller
                                name="education_degree_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={eL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(educationDegreeOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن 1 */}
                        <div>
                            <label className="block mb-1">تلفن 1</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">شماره همراه</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">فکس</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">ایمیل</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">توضیحات</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input.TextArea
                                            {...field}
                                            rows={3}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}


                {entityType === 1 && (
                    <div className={grid}>
                        {/* عنوان */}
                        <div>
                            <label className="block mb-1">عنوان</label>
                            <Controller
                                name="vendor_title_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={tL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(vendorTitleOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* جنسیت */}
                        <div>
                            <label className="block mb-1">جنسیت</label>
                            <Controller
                                name="gender_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={gL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(genderOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام */}
                        <div>
                            <label className="block mb-1">نام</label>
                            <Controller
                                name="first_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* نام خانوادگی */}
                        <div>
                            <label className="block mb-1">نام خانوادگی</label>
                            <Controller
                                name="last_name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره پاسپورت */}
                        <div>
                            <label className="block mb-1">شماره پاسپورت</label>
                            <Controller
                                name="passport_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تاریخ تولد */}
                        <div>
                            <label className="block mb-1">تاریخ تولد</label>
                            <Controller
                                name="birth_date"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <LocaleAwareDatePicker
                                            value={field.value ?? null}
                                            onChange={(iso) => field.onChange(iso ? dayjs(iso) : null)}
                                            status={fieldState.error ? "error" : undefined}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تحصیلات */}
                        <div>
                            <label className="block mb-1">مدرك تحصيلی</label>
                            <Controller
                                name="education_degree_id"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Select
                                            {...field}
                                            allowClear
                                            loading={eL}
                                            className="w-full"
                                            status={fieldState.error ? "error" : ""}
                                        >
                                            {renderOptions(educationDegreeOpts)}
                                        </Select>
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* تلفن */}
                        <div>
                            <label className="block mb-1">تلفن</label>
                            <Controller
                                name="phone_number_1"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* شماره همراه */}
                        <div>
                            <label className="block mb-1">شماره همراه</label>
                            <Controller
                                name="mobile_number"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* فکس */}
                        <div>
                            <label className="block mb-1">فکس</label>
                            <Controller
                                name="fax"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* ایمیل */}
                        <div>
                            <label className="block mb-1">ایمیل</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input
                                            {...field}
                                            value={field.value ?? ""}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>

                        {/* توضیحات */}
                        <div className="col-span-3">
                            <label className="block mb-1">توضیحات</label>
                            <Controller
                                name="comments"
                                control={control}
                                render={({field, fieldState}) => (
                                    <>
                                        <Input.TextArea
                                            {...field}
                                            rows={3}
                                            status={fieldState.error ? "error" : ""}
                                        />
                                        {fieldState.error && (
                                            <span className="text-red-500 text-xs">{fieldState.error.message}</span>
                                        )}
                                    </>
                                )}
                            />
                        </div>
                    </div>
                )}


                {/* دکمه‌ها */}
                <div className="flex justify-between pt-6">
                    <Button htmlType="button" onClick={() => console.log("back")}>
                        ← بازگشت
                    </Button>
                    <Button type="primary"
                            loading={createVendor.isPending || updateVendor.isPending || formState.isSubmitting}
                            htmlType="submit">
                        ثبت و ادامه →
                    </Button>
                </div>
            </form>
        </div>
    );
}
