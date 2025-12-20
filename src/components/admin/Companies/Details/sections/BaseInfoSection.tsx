"use client";

import React from "react";
import clsx from "clsx";
import dayjs from "dayjs";
import { useLocale, useTranslations } from "next-intl";
import type { Vendor, LookupItem, PersonProfile } from "@/types/types";

type Props = {
  vendor: Omit<Vendor, "person" | "legal_entity_type" | "vendor_title"> & {
    person?: PersonProfile | null;
    legal_entity_type?: LookupItem | null;
    vendor_title?: LookupItem | null;
  };
};

const fmtDate = (iso?: string | null) => {
  if (!iso) return "—";
  const d = dayjs(iso);
  return d.isValid() ? d.format("YYYY/MM/DD") : iso;
};

const valOrDash = (v?: unknown) => {
  if (v == null) return "—";
  const s = String(v).trim();
  return s.length ? s : "—";
};

const Field = ({
  label,
  value,
  span = 1,
  multiline = false,
}: {
  label: string;
  value?: unknown;
  span?: 1 | 2 | 3 | 4;
  multiline?: boolean;
}) => (
  <div
    className={clsx(
      span === 2 && "md:col-span-2",
      span === 3 && "md:col-span-3",
      span === 4 && "md:col-span-4"
    )}
  >
    {/* like screenshot: label box + value box */}
    <div className="flex rounded-md overflow-hidden border border-gray-200">
      <div className="min-w-[140px] bg-gray-100 text-gray-700 px-3 py-2 text-xs font-medium">
        {label}
      </div>
      <div
        className={clsx(
          "flex-1 bg-white px-3 py-2 text-xs text-gray-800",
          multiline ? "min-h-[42px] whitespace-pre-wrap" : "truncate"
        )}
        title={!multiline ? String(value ?? "") : undefined}
      >
        {valOrDash(value)}
      </div>
    </div>
  </div>
);

export default function BaseInfoSection({ vendor }: Props) {
  const locale = useLocale();
  const isRtl = locale === "fa";

  const t = useTranslations("initial");

  // backend ممکن است null بدهد → safe read (بدون any)
  const v = vendor;
  const leId: number | undefined = v.legal_entity_type?.id;
  const person = v.person ?? null;

  // labels from translations (fallback if some are empty)
  const L = {
    legalEntity: t("legalEntity") || (isRtl ? "شخصیت تامین‌کننده" : "Legal entity"),
    title: t("title") || (isRtl ? "عنوان" : "Title"),
    companyType: t("companyType") || (isRtl ? "نوع شرکت" : "Company type"),
    companyName: t("companyName") || (isRtl ? "نام شرکت" : "Company name"),
    companyNameEn: t("companyNameEn") || (isRtl ? "نام انگلیسی شرکت" : "Company (EN)"),
    shopName: t("shopName") || (isRtl ? "نام فروشگاه" : "Store name"),
    tradeName: t("tradeName") || (isRtl ? "نام تجاری" : "Trade name"),
    economicCode: t("economicCode") || (isRtl ? "کد اقتصادی" : "Economic code"),
    nationalIdCode: t("nationalIdCode") || (isRtl ? "شناسه ملی" : "National ID code"),
    registrationNumber: t("registrationNumber") || (isRtl ? "شماره ثبت" : "Registration no."),
    registrationDate: t("registrationDate") || (isRtl ? "تاریخ ثبت" : "Registration date"),
    insuranceNumber: t("insuranceNumber") || (isRtl ? "شماره بیمه کارگاه" : "Workshop insurance"),
    vatNumber: t("vatNumber") || (isRtl ? "شماره ارزش افزوده" : "VAT"),
    taxRegNumber: t("taxRegNumber") || (isRtl ? "شماره ثبت مالیاتی" : "Tax registration"),
    licenseNumber: t("licenseNumber") || (isRtl ? "شماره مجوز" : "License number"),
    phone1: t("phone1") || (isRtl ? "تلفن ۱" : "Phone 1"),
    phone2: t("phone2") || (isRtl ? "تلفن ۲" : "Phone 2"),
    phone3: t("phone3") || (isRtl ? "تلفن ۳" : "Phone 3"),
    mobile: t("mobile") || (isRtl ? "شماره همراه" : "Mobile"),
    fax: t("fax") || (isRtl ? "فکس" : "Fax"),
    website: t("website") || (isRtl ? "وب‌سایت" : "Website"),
    email: t("email") || (isRtl ? "ایمیل" : "Email"),
    comments: t("comments") || (isRtl ? "توضیحات" : "Comments"),
    firstName: t("firstName") || (isRtl ? "نام" : "First name"),
    lastName: t("lastName") || (isRtl ? "نام خانوادگی" : "Last name"),
    gender: t("gender") || (isRtl ? "جنسیت" : "Gender"),
    education: t("education") || (isRtl ? "مدرک تحصیلی" : "Education"),
    nationalId: t("nationalId") || (isRtl ? "کد ملی" : "National ID"),
    passport: t("passport") || (isRtl ? "شماره پاسپورت" : "Passport"),
    birthDate: t("birthDate") || (isRtl ? "تاریخ تولد" : "Birth date"),
  };

  return (
    <div className="rounded-md border border-gray-200 bg-[#eaf7f8] p-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* عمومی */}
        <Field
          label={L.legalEntity}
          value={isRtl ? v?.legal_entity_type?.title : v?.legal_entity_type?.en_title}
        />
        <Field
          label={L.title}
          value={isRtl ? v?.vendor_title?.title : v?.vendor_title?.en_title}
        />

        {/* اطلاعات شخص (برای 1/4/5 و اگر person وجود داشت) */}
        {person && (
          <>
            <Field label={L.firstName} value={person.first_name} />
            <Field label={L.lastName} value={person.last_name} />
            <Field
              label={L.gender}
              value={
                person.gender
                  ? isRtl
                    ? person.gender.title
                    : person.gender.en_title
                  : "—"
              }
            />
            <Field
              label={L.education}
              value={
                person.education_degree
                  ? isRtl
                    ? person.education_degree.title
                    : person.education_degree.en_title
                  : "—"
              }
            />
            <Field label={L.nationalId} value={person.national_id} />
            <Field label={L.passport} value={person.passport_number} />
            <Field label={L.birthDate} value={fmtDate(person.birth_date)} />
            {/* شماره همراه/ایمیل شخص (اگر لازم بود) */}
          </>
        )}

        {/* حقوقی/فروشگاهی/عمومی بر اساس نوع */}
        {leId === 5 ? (
          <>
            <Field label={L.shopName} value={v?.company_name} span={2} />
          </>
        ) : (
          <>
            <Field label={L.companyName} value={v?.company_name} span={2} />
          </>
        )}

        {/* نوع شرکت فقط اگر vendor_category موجود باشد */}
        <Field
          label={L.companyType}
          value={
            v?.vendor_category
              ? isRtl
                ? v.vendor_category.title
                : v.vendor_category.en_title
              : "—"
          }
        />

        {/* فیلدهای حقوقی داخلی */}
        {leId === 3 && (
          <>
            <Field label={L.companyNameEn} value={v?.company_english_name} />
            <Field label={L.tradeName} value={v?.trade_name} />
            <Field label={L.economicCode} value={v?.economic_code} />
            <Field label={L.nationalIdCode} value={v?.national_id_code} />
            <Field label={L.registrationNumber} value={v?.registration_number} />
            <Field label={L.registrationDate} value={fmtDate(v?.registration_date)} />
            <Field label={L.insuranceNumber} value={v?.workshop_insurance_number} />
          </>
        )}

        {/* فیلدهای حقوقی خارجی */}
        {leId === 2 && (
          <>
            <Field label={L.tradeName} value={v?.trade_name} />
            <Field label={L.licenseNumber} value={v?.license_number} />
            <Field label={L.taxRegNumber} value={v?.tax_registration_number} />
            <Field label={L.registrationDate} value={fmtDate(v?.registration_date)} />
            <Field label={L.mobile} value={v?.mobile_number} />
          </>
        )}

        {/* فیلدهای مشترک تماس */}
        <Field label={L.phone1} value={v?.phone_number_1} />
        <Field label={L.phone2} value={v?.phone_number_2} />
        <Field label={L.phone3} value={v?.phone_number_3} />
        <Field label={L.mobile} value={v?.mobile_number} />
        <Field label={L.fax} value={v?.fax} />
        <Field label={L.website} value={v?.website} />
        <Field label={L.email} value={v?.email} />

        {/* سایر موارد که در مدل وجود دارد */}
        <Field label={L.vatNumber} value={v?.vat_number} />
        <Field label={L.taxRegNumber} value={v?.tax_registration_number} />
        <Field label={L.licenseNumber} value={v?.license_number} />

        {/* توضیحات */}
        <Field label={L.comments} value={v?.comments} span={4} multiline />
      </div>
    </div>
  );
}