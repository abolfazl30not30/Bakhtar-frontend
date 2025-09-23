import { Vendor } from "@/types/types";
import dayjs, { Dayjs } from "dayjs";

/** رشتهٔ ISO → Dayjs یا null */
const safeDate = (d?: string | null): Dayjs | null => (d ? dayjs(d) : null);

// فقط برای سازگاری با کدهای موجود نگه داشته شده؛
class FormValues {}

type LEType = 1 | 2 | 3 | 4 | 5;

export function vendorToForm(v: Vendor): FormValues {
    const p = v.person;

    return {
        /* -------- lookup ids -------- */
        legal_entity_type_id: (v.legal_entity_type?.id ?? 3) as LEType,
        vendor_title_id: v.vendor_title?.id ?? undefined,
        vendor_category_id: v.vendor_category?.id ?? undefined,
        vendor_type_id: v.vendor_type?.id ?? undefined,

        // در مدل جدید، gender و education روی person هستند
        gender_id: p?.gender?.id ?? undefined,
        education_degree_id: p?.education_degree?.id ?? undefined,

        /* -------- vendor (شرکتی/تماس) -------- */
        company_name: v.company_name ?? "",
        company_english_name: v.company_english_name ?? "",
        trade_name: v.trade_name ?? "",
        economic_code: v.economic_code ?? "",
        national_id_code: v.national_id_code ?? "",
        registration_number: v.registration_number ?? "",
        workshop_insurance_number: v.workshop_insurance_number ?? "",
        vat_number: v.vat_number ?? "",
        tax_registration_number: v.tax_registration_number ?? "",
        license_number: v.license_number ?? "",

        phone_number_1: v.phone_number_1 ?? "",
        phone_number_2: v.phone_number_2 ?? "",
        phone_number_3: v.phone_number_3 ?? "",
        mobile_number: v.mobile_number ?? "",
        fax: v.fax ?? "",
        website: v.website ?? "",
        email: v.email ?? "",
        comments: v.comments ?? "",

        /* -------- person (حقیقی) -------- */
        // برای سازگاری با فرم‌های حقیقی
        person_id: p?.id ?? undefined,
        first_name: p?.first_name ?? "",
        last_name: p?.last_name ?? "",
        national_id: p?.national_id ?? "",
        passport_number: p?.passport_number ?? "",

        /* -------- dates -------- */
        registration_date: safeDate(v.registration_date),
        birth_date: safeDate(p?.birth_date),
    };
}
