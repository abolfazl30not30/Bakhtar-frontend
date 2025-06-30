import { Vendor } from "@/types/types";
import dayjs, { Dayjs } from "dayjs";

/** رشتهٔ ISO → Dayjs یا null */
const safeDate = (d?: string | null): Dayjs | null =>
    d ? dayjs(d) : null;

class FormValues {
}

type LEType = 1 | 2 | 3 | 4 | 5;

export function vendorToForm(v: Vendor): FormValues {
    return {
        /* -------- lookup ids -------- */
        legal_entity_type_id : (v.legal_entity_type?.id ?? 3) as LEType,
        vendor_title_id      : v.vendor_title?.id ?? undefined,
        vendor_category_id   : v.vendor_category?.id ?? undefined,
        gender_id            : v.gender?.id ?? undefined,
        education_degree_id  : v.education_degree?.id ?? undefined,


        company_name               : v.company_name               ?? "",
        company_english_name       : v.company_english_name       ?? "",
        trade_name                 : v.trade_name                 ?? "",
        economic_code              : v.economic_code              ?? "",
        national_id_code           : v.national_id_code           ?? "",
        registration_number        : v.registration_number        ?? "",
        workshop_insurance_number  : v.workshop_insurance_number  ?? "",
        vat_number                 : v.vat_number                 ?? "",
        tax_registration_number    : v.tax_registration_number    ?? "",
        license_number             : v.license_number             ?? "",


        first_name     : v.first_name     ?? "",
        last_name      : v.last_name      ?? "",
        passport_number: v.passport_number?? "",
        national_id:v.national_id ?? "",

        phone_number_1 : v.phone_number_1 ?? "",
        phone_number_2 : v.phone_number_2 ?? "",
        phone_number_3 : v.phone_number_3 ?? "",
        mobile_number  : v.mobile_number  ?? "",
        fax            : v.fax            ?? "",
        website        : v.website        ?? "",
        email          : v.email          ?? "",
        comments       : v.comments       ?? "",


        registration_date: safeDate(v.registration_date),
        birth_date       : safeDate(v.birth_date),
    };
}
