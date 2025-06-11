// components/VendorInitialInfoForm.tsx
"use client";

import React, { useEffect } from "react";
import { useForm, Controller, SubmitHandler, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
    Input,
    Select,
    DatePicker,
    Button,
    Typography,
    Divider
} from "antd";
import dayjs from "dayjs";

const { Title } = Typography;
const { Option } = Select;

type ApplicantType =
    | "store"
    | "legal_domestic"
    | "legal_foreign"
    | "natural_domestic"
    | "natural_foreign";

interface FormValues {
    applicantType: ApplicantType;
    vendorCategoryId?: number;
    vendorTitleId?: number;
    educationDegreeId?: number;

    // store & legal
    companyName?: string;
    companyEnglishName?: string;
    tradeName?: string;
    nationalId?: string;
    economicCode?: string;
    registrationNumber?: string;
    registrationDate?: dayjs.Dayjs;
    workshopInsuranceNumber?: string;
    vatNumber?: string;
    licenseNumber?: string;
    taxRegistrationNumber?: string;

    // natural persons
    firstName?: string;
    lastName?: string;
    birthDate?: dayjs.Dayjs;
    passportNumber?: string;
    nationalCode?: string;
    birthCertificateNumber?: string;

    // all
    phone1?: string;
    phone2?: string;
    phone3?: string;
    mobile?: string;
    fax?: string;
    website?: string;
    email?: string;
    comments?: string;
}

const schemas = {
    store: yup.object({
        vendorCategoryId: yup.number().required(),
        companyName: yup.string().required(),
        tradeName: yup.string(),
        registrationNumber: yup.string(),
        nationalId: yup.string(),
        economicCode: yup.string(),
        vatNumber: yup.string(),
        workshopInsuranceNumber: yup.string(),
        registrationDate: yup.date(),
        phone1: yup.string().required(),
        mobile: yup.string().required(),
        email: yup.string().email().required(),
    }),
    legal_domestic: yup.object({
        vendorCategoryId: yup.number().required(),
        companyName: yup.string().required(),
        companyEnglishName: yup.string(),
        tradeName: yup.string(),
        economicCode: yup.string().required(),
        nationalId: yup.string().required(),
        registrationNumber: yup.string().required(),
        registrationDate: yup.date().required(),
        workshopInsuranceNumber: yup.string(),
        vatNumber: yup.string(),
        phone1: yup.string().required(),
        mobile: yup.string().required(),
        email: yup.string().email().required(),
    }),
    legal_foreign: yup.object({
        vendorCategoryId: yup.number().required(),
        companyName: yup.string().required(),
        companyEnglishName: yup.string().required(),
        tradeName: yup.string().required(),
        licenseNumber:yup.string().required(),
        taxRegistrationNumber:yup.string().required(),
        registrationDate: yup.date().required(),
        phone1: yup.string().required(),
        mobile: yup.string().required(),
        email: yup.string().email().required(),
    }),
    natural_domestic: yup.object({
        vendorTitleId: yup.number().required(),
        firstName: yup.string().required(),
        lastName: yup.string().required(),
        nationalCode: yup.string().required(),
        birthCertificateNumber: yup.string().required(),
        birthDate: yup.date().required(),
        phone1: yup.string().required(),
        mobile: yup.string().required(),
        email: yup.string().email().required(),
    }),
    natural_foreign: yup.object({
        vendorTitleId: yup.number().required(),
        firstName: yup.string().required(),
        lastName: yup.string().required(),
        passportNumber: yup.string().required(),
        birthDate: yup.date().required(),
        phone1: yup.string().required(),
        mobile: yup.string().required(),
        email: yup.string().email().required(),
    }),
};

const formSchema = yup.lazy<FormValues>((val) => {
    switch (val.applicantType) {
        case "store":
            return schemas.store;
        case "legal_domestic":
            return schemas.legal_domestic;
        case "legal_foreign":
            return schemas.legal_foreign;
        case "natural_domestic":
            return schemas.natural_domestic;
        case "natural_foreign":
            return schemas.natural_foreign;
        default:
            return yup.object();
    }
});

export default function VendorInitialInfoForm() {
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<FormValues>({
        defaultValues: { applicantType: "store" },
        resolver: yupResolver(formSchema)
    });

    const applicantType = useWatch({ control, name: "applicantType" });
    useEffect(() => {
        reset({ applicantType });
    }, [applicantType, reset]);

    const onSubmit: SubmitHandler<FormValues> = (data) => {
        console.log(data);
        // ارسال به API
    };

    const grid = "grid grid-cols-3 gap-4";

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            dir="rtl"
            className="text-[0.9rem] text-black text-right p-6 bg-white rounded shadow space-y-6"
        >

            <div>
                <label className="block mb-1">نوع متقاضی</label>
                <Controller
                    name="applicantType"
                    control={control}
                    render={({ field }) => (
                        <Select className="w-1/2" {...field}>
                            <Option value="store">فروشگاهی</Option>
                            <Option value="legal_domestic">حقوقی داخلی</Option>
                            <Option value="legal_foreign">حقوقی خارجی</Option>
                            <Option value="natural_domestic">حقیقی داخلی</Option>
                            <Option value="natural_foreign">حقیقی خارجی</Option>
                        </Select>
                    )}
                />
            </div>

            <Divider />

            {/* فروشگاهی */}
            {applicantType === "store" && (
                <div className={grid}>
                    <div>
                        <label className="block mb-1">گروه متقاضی</label>
                        <Controller
                            name="vendorCategoryId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>پوشاک</Option>
                                    <Option value={2}>مواد غذایی</Option>
                                </Select>
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">نام فروشگاه</label>
                        <Controller
                            name="companyName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام شرکت</label>
                        <Controller
                            name="companyName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام انگلیسی شرکت</label>
                        <Controller
                            name="companyEnglishName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام تجاری</label>
                        <Controller
                            name="tradeName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره ثبت</label>
                        <Controller
                            name="registrationNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شناسه ملی</label>
                        <Controller
                            name="nationalId"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">کد اقتصادی</label>
                        <Controller
                            name="economicCode"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره مالیات بر ارزش افزوده</label>
                        <Controller
                            name="vatNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره بیمه کارگاه</label>
                        <Controller
                            name="workshopInsuranceNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تاریخ ثبت</label>
                        <Controller
                            name="registrationDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    {...field}
                                    onChange={(d) => field.onChange(d)}
                                    className="w-full"
                                />
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن 1</label>
                        <Controller
                            name="phone1"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن 2</label>
                        <Controller
                            name="phone2"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن 3</label>
                        <Controller
                            name="phone3"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">وبسایت</label>
                        <Controller
                            name="website"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div className="col-span-3">
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => (
                                <Input.TextArea {...field} rows={3} />
                            )}
                        />
                    </div>
                </div>
            )}

            {/* حقوقی داخلی */}
            {applicantType === "legal_domestic" && (
                <div className={grid}>
                    <div>
                        <label className="block mb-1">گروه متقاضی</label>
                        <Controller
                            name="vendorCategoryId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>شرکت A</Option>
                                    <Option value={2}>شرکت B</Option>
                                </Select>
                            )}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام شرکت</label>
                        <Controller
                            name="companyName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام انگلیسی شرکت</label>
                        <Controller
                            name="companyEnglishName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام تجاری</label>
                        <Controller
                            name="tradeName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">کد اقتصادی</label>
                        <Controller
                            name="economicCode"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شناسه ملی</label>
                        <Controller
                            name="nationalId"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره ثبت</label>
                        <Controller
                            name="registrationNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تاریخ ثبت</label>
                        <Controller
                            name="registrationDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    {...field}
                                    onChange={(d) => field.onChange(d)}
                                    className="w-full"
                                />
                            )}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره بیمه کارگاه</label>
                        <Controller
                            name="workshopInsuranceNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره مالیات بر ارزش افزوده</label>
                        <Controller
                            name="vatNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن 1</label>
                        <Controller
                            name="phone1"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 2</label>
                        <Controller
                            name="phone2"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 3</label>
                        <Controller
                            name="phone3"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">وبسایت</label>
                        <Controller
                            name="website"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => <Input.TextArea {...field} rows={3} />}
                        />
                    </div>
                </div>
            )}

            {/* حقوقی خارجی */}
            {applicantType === "legal_foreign" && (
                <div className={grid}>
                    <div>
                        <label className="block mb-1">گروه متقاضی</label>
                        <Controller
                            name="vendorCategoryId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full"{...field}>
                                    <Option value={1}>شرکت خارجی A</Option>
                                    <Option value={2}>شرکت خارجی B</Option>
                                </Select>
                            )}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام شرکت</label>
                        <Controller
                            name="companyName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام انگلیسی شرکت</label>
                        <Controller
                            name="companyEnglishName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">نام تجاری</label>
                        <Controller
                            name="tradeName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره مجوز</label>
                        <Controller
                            name="licenseNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره ثبت مالیات</label>
                        <Controller
                            name="taxRegistrationNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تاریخ ثبت</label>
                        <Controller
                            name="registrationDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    {...field}
                                    onChange={(d) => field.onChange(d)}
                                    className="w-full"
                                />
                            )}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 1</label>
                        <Controller
                            name="phone1"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 2</label>
                        <Controller
                            name="phone2"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">تلفن 3</label>
                        <Controller
                            name="phone3"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">وبسایت</label>
                        <Controller
                            name="website"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => <Input.TextArea {...field} rows={3} />}
                        />
                    </div>
                </div>
            )}

            {/* حقیقی داخلی */}
            {applicantType === "natural_domestic" && (
                <div className={grid}>
                    <div>
                        <label className="block mb-1">جنسیت</label>
                        <Controller
                            name="vendorTitleId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>آقا</Option>
                                    <Option value={2}>خانم</Option>
                                </Select>
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">نام</label>
                        <Controller
                            name="firstName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">نام خانوادگی</label>
                        <Controller
                            name="lastName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">کد ملی</label>
                        <Controller
                            name="nationalCode"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره شناسنامه</label>
                        <Controller
                            name="birthCertificateNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تاریخ تولد</label>
                        <Controller
                            name="birthDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    {...field}
                                    onChange={(d) => field.onChange(d)}
                                    className="w-full"
                                />
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">مدرک تحصیلی</label>
                        <Controller
                            name="educationDegreeId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>کارشناسی</Option>
                                    <Option value={2}>کارشناسی ارشد</Option>
                                </Select>
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن</label>
                        <Controller
                            name="phone1"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => <Input.TextArea {...field} rows={3} />}
                        />
                    </div>
                </div>
            )}

            {/* حقیقی خارجی */}
            {applicantType === "natural_foreign" && (
                <div className={grid}>
                    <div>
                        <label className="block mb-1">جنسیت</label>
                        <Controller
                            name="vendorTitleId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>آقا</Option>
                                    <Option value={2}>خانم</Option>
                                </Select>
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">نام</label>
                        <Controller
                            name="firstName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">نام خانوادگی</label>
                        <Controller
                            name="lastName"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">شماره پاسپورت</label>
                        <Controller
                            name="passportNumber"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تاریخ تولد</label>
                        <Controller
                            name="birthDate"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    {...field}
                                    onChange={(d) => field.onChange(d)}
                                    className="w-full"
                                />
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">مدرک تحصیلی</label>
                        <Controller
                            name="educationDegreeId"
                            control={control}
                            render={({ field }) => (
                                <Select className="w-full" {...field}>
                                    <Option value={1}>Bachelor</Option>
                                    <Option value={2}>Master</Option>
                                </Select>
                            )}
                        />
                    </div>

                    <div>
                        <label className="block mb-1">تلفن</label>
                        <Controller
                            name="phone1"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">شماره همراه</label>
                        <Controller
                            name="mobile"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">فکس</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div>
                        <label className="block mb-1">ایمیل</label>
                        <Controller
                            name="email"
                            control={control}
                            render={({ field }) => <Input {...field} />}
                        />
                    </div>
                    <div className="col-span-3">
                        <label className="block mb-1">توضیحات</label>
                        <Controller
                            name="comments"
                            control={control}
                            render={({ field }) => <Input.TextArea {...field} rows={3} />}
                        />
                    </div>
                </div>
            )}

            <div className="flex justify-between pt-6">
                <Button htmlType="button" onClick={() => console.log("back")}>
                    ← بازگشت
                </Button>
                <Button type="primary" htmlType="submit">
                    ثبت و ادامه →
                </Button>
            </div>
        </form>
    );
}
