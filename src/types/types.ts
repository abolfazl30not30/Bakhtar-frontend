/* ------------------------------------------------------------------
   Centralised Type Definitions
   ------------------------------------------------------------------
   All shared TypeScript interfaces & type aliases used across the
   Bakhtar app live here.  Import ONLY from this file instead of
   scattering separate `types.ts` files around each feature – it keeps
   refactors predictable and enables automatic barrel‑exporting later.
   ------------------------------------------------------------------ */

/* =========================
   Generic / Utility types
   ========================= */
export type Nullable<T> = T | null;
export type Maybe<T>    = T | null | undefined;

/* =========================
   Auth — Captcha & OTP
   ========================= */
export interface CaptchaKey {
    captcha_key: string;
}

export interface SendCodePayload {
    phonenumber?: Nullable<string>;
    email?:       Nullable<string>;
    captcha_key:  string;
    captcha_text: string;
}

export interface LoginPayload {
    phonenumber?: Nullable<string>;
    email?:       Nullable<string>;
    otp: string;
}

export interface LoginResponse {
    access_token: string;
    token_type: "bearer";
}

/* =========================
   User / Profile
   ========================= */
export interface ServerProfile {
    id:          string;
    firstName:   string;
    lastName:    string;
    email:       string;
    phonenumber: string;
    avatarUrl?:  string;
    // 📌 Add any extra fields the API returns
}

/**
 * Payload for PATCH / PUT profile update.
 * All properties optional except those dictated by validation rules.
 */
export type EditProfilePayload = Partial<Omit<ServerProfile, "id">>;

/* =========================
   API / Query helpers
   ========================= */
export interface PaginationParams {
    page?:  number;
    limit?: number;
}

export interface PaginatedResponse<T> {
    items:        T[];
    total:        number;
    current_page: number;
    per_page:     number;
}

/* ------------------------------------------------------------------
   Feel free to extend these types as the backend contract evolves.
   ------------------------------------------------------------------ */
export interface BankAccount {
    id: number;
    bank_name: string;
    branch: string;
    account_number: string;
    iban_number: string;
    card_number: string;
    comments?: string;
    is_primary_account: boolean;
}


export interface LookupItem {
    id: number;
    title: string;
    en_title: string;
}

export interface GeneralActivityItem extends LookupItem {
    activity_type_id: number;
}

export interface SpecificActivityItem extends LookupItem {
    general_activity_id: number;
}

export interface CountryItem {
    id: number;
    code: string;
    name: string;
    full_name: string;
    en_full_name: string;
}

export interface ProvinceItem extends Omit<CountryItem, "full_name"> {
    full_name: string;
    country_id: number;
}

export interface CityItem extends Omit<CountryItem, "full_name"> {
    full_name: string;
    province_id: number;
}

/* ---------- Lookup payloads (for create / update) ---------- */

export interface ActivityTypePayload {
    title: string;
    en_title: string;
    is_brand_required: boolean;
}

export interface GeneralActivityPayload {
    title: string;
    en_title: string;
    activity_type_id: number;
}

export interface SpecificActivityPayload {
    title: string;
    en_title: string;
    general_activity_id: number;
}

export interface CountryPayload {
    code: string;
    name: string;
    full_name: string;
    en_full_name: string;
}

export interface ProvincePayload {
    code: string;
    name: string;
    full_name: string;
    en_full_name: string;
    country_id: number;
}

export interface CityPayload {
    code: string;
    name: string;
    full_name: string;
    en_full_name: string;
    province_id: number;
}

export interface LegalEntityTypePayload {
    title: string;
    en_title: string;
    is_legal_entity: boolean;
    is_domestic: boolean;
    is_store: boolean;
}

export type SimpleLookupPayload = Omit<LookupItem, "id">;


export interface Vendor {
    id: number;
    national_id_code: string;
    company_name: string;
    company_english_name: string;
    trade_name: string;
    license_number: string;
    tax_registration_number: string;
    economic_code: string;
    registration_number: string;
    registration_date: string;        // ISO datetime
    workshop_insurance_number: string;
    vat_number: string;
    mobile_number: string;
    phone_number_1: string;
    phone_number_2: string;
    phone_number_3: string;
    fax: string;
    website: string;
    email: string;
    comments: string;
    has_iso_certification: boolean;
    has_iran_standard: boolean;
    has_guarantee: boolean;
    has_warranty: boolean;
    has_specific_standard: boolean;
    has_history_with_bakhtar: boolean;
    created_at: string;
    updated_at: string;
    user_id: number;

    vendor_category: LookupItem;
    vendor_type: LookupItem;
    vendor_title: LookupItem;
    legal_entity_type: LookupItem;

    person: PersonProfile;
}

export interface VendorCreatePayload {
    national_id_code: string;
    company_name: string;
    company_english_name: string;
    trade_name: string;
    license_number: string;
    tax_registration_number: string;
    economic_code: string;
    registration_number: string;
    registration_date: string;
    workshop_insurance_number: string;
    vat_number: string;
    mobile_number: string;
    phone_number_1: string;
    phone_number_2: string;
    phone_number_3: string;
    fax: string;
    website: string;
    email: string;
    comments: string;
    has_iso_certification: boolean;
    has_iran_standard: boolean;
    has_guarantee: boolean;
    has_warranty: boolean;
    has_specific_standard: boolean;
    has_history_with_bakhtar: boolean;

    person_id: number;
    vendor_category_id: number;
    vendor_title_id: number;
    legal_entity_type_id: number;
    vendor_type_id: number;
}

export type VendorPayload = Partial<VendorCreatePayload>;

/* ---------------------------------------------------------------
 *  Address
 * ------------------------------------------------------------- */
export interface AddressTypeRef {
    id: number;
    title: string;
    en_title: string;
}

export interface Address {
    id: number;
    manual_country: string;
    manual_province: string;
    manual_city: string;
    district: string;
    postal_code: string;
    phone_number: string;
    phone_number_1: string;
    phone_number_2: string;
    phone_number_3: string;
    mobile_number: string;
    fax: string;
    address: string;
    is_primary_address: boolean;
    address_type: AddressTypeRef;
    country: CountryItem | null;
    province: ProvinceItem | null;
    city: CityItem | null;
}


export interface AddressPayload
    extends Omit<
        Address,
        | "id"
        | "address_type"
        | "country"
        | "province"
        | "city"
        > {
    vendor_id: number;
    address_type_id: number;
    country_id: number;
    province_id: number;
    city_id: number;
}
export type AddressPayloadPartial = Partial<AddressPayload>;

/* ---------------------------------------------------------------
 *  Bank Information
 * ------------------------------------------------------------- */
export interface BankInformation {
    id: number;
    bank:LookupItem;
    manual_bank: string;
    branch: string;
    account_number: string;
    iban_number: string;
    card_number: string;
    comments: string;
    is_primary_account: boolean;
}

/** دادهٔ POST / PUT */
export interface BankInformationPayload
    extends Omit<BankInformation, "id" | "bank"> {
    bank_id: number;
    vendor_id: number;
}

/* ---------------------------------------------------------------
 *  Document
 * ------------------------------------------------------------- */
export interface Document {
    id: number;
    document_title: string;
    filename: string;
    comments: string;
    document_type: LookupItem;
}

export interface DocumentPayload
    extends Omit<Document, "id" | "document_type"> {
    vendor_id: number;
    document_type_id: number;
}

/* ---------------------------------------------------------------
 *  Supported Brand
 * ------------------------------------------------------------- */
export interface SupportedBrand {
    id: number;
    manual_brand_name: string;
    comments: string;
    brand: LookupItem;
}

export interface SupportedBrandPayload
    extends Omit<SupportedBrand, "id" | "brand"> {
    vendor_id: number;
    brand_id: number;
}

export interface SupportedBrandsBatchRequest {
    vendor_id: number;
    brand_ids: number[];
    comments?: string;
}

export interface SupportedBrandCreatedItem {
    manual_brand_name: string;
    comments: string;
    id: number;
    brand: LookupItem;
    created_at: string;
    updated_at: string;
}

export interface SupportedBrandSkippedItem {
    brand: SupportedBrandCreatedItem;
    reason: string;
}

export interface SupportedBrandsBatchResponse {
    created: SupportedBrandCreatedItem[];
    skipped: SupportedBrandSkippedItem[];
}

/* ---------------------------------------------------------------
 *  Agency Brand
 * ------------------------------------------------------------- */
export interface AgencyBrand {
    id: number;
    filename: string;
    manual_brand_name: string;
    start_date: string;   // ISO
    end_date: string;     // ISO
    brand: LookupItem;
    agency_type: LookupItem;
}

export interface AgencyBrandPayload
    extends Omit<AgencyBrand, "id" | "brand" | "agency_type"> {
    vendor_id: number ;
    brand_id: number;
    agency_type_id: number;
}

/* ---------------------------------------------------------------
 *  Activity  (فایل، نوع فعالیت، عمومی، اختصاصی)
 * ------------------------------------------------------------- */
export interface Activity {
    id: number;
    filename?: string;
    comments: string;
    activity_type: LookupItem;
    general_activity: LookupItem;
    specific_activity: LookupItem;
}

export interface ActivityPayload
    extends Omit<
        Activity,
        "id" | "activity_type" | "general_activity" | "specific_activity"
        > {
    vendor_id: number;
    activity_type_id: number;
    general_activity_id: number;
    specific_activity_id: number;
}

export interface SubmitCheckResponse {
    success: boolean;
    message: string;
    message_en: string;
    details: { key: string; message: string; message_en: string }[];
}


// ---------- Persons Types ---------

export interface PersonProfile {
    first_name: string;
    last_name: string;
    national_id: string | null;
    mobile_number: string;
    email: string;
    passport_number: string | null;
    is_profile_locked: boolean;
    birth_date: string;
    id: number;
    created_at: string;
    updated_at: string;
    gender: LookupItem;
    education_degree: LookupItem;
}

export interface PersonUpdatePayload {
    first_name: string;
    last_name: string;
    education_degree_id: number;
    gender_id: number;
    national_id?: string;
    mobile_number: string;
    passport_number?: string;
    email: string;
    birth_date: string;
}

export interface PersonCreatePayload {
    first_name: string;
    last_name: string;
    national_id?: string;
    passport_number?: string;
    mobile_number: string;
    email: string;
    is_profile_locked: boolean;
    birth_date: string;
    education_degree_id: number;
    gender_id: number;
}

export type PersonCreateResponse = PersonProfile;

export type PersonSearchRequest = | { mobile_number?: string; national_id: string; passport_number?: never } | { mobile_number?: string; national_id?: never; passport_number: string };

export type PersonSearchResponse = PersonProfile;


// ---------- Person cartable search ----------

export type PersonCartableSortBy =
    | "id"
    | "first_name"
    | "last_name"
    | "full_name"
    | "created_at"
    | "updated_at"
    | "gender"
    | "education_degree"
    | "vendor_company_name"
    | "vendor_type"
    | "legal_entity_type"
    | "position";


/* ---------- vendor.activities ---------- */

export interface PersonCartableVendorActivity {
    id: number;
    filename: string;
    comments: string;
    activity_type: LookupItem | null;
    general_activity: LookupItem | null;
    specific_activity: LookupItem | null;
    created_at: string;
    updated_at: string;
}

/* ---------- vendor.agency_brands ---------- */

export interface PersonCartableAgencyBrand {
    id: number;
    filename: string;
    manual_brand_name: string;
    start_date: string; // ISO datetime
    end_date: string;   // ISO datetime
    brand: LookupItem | null;
    agency_type: LookupItem | null;
    created_at: string;
    updated_at: string;
}

/* ---------- vendor ---------- */

export interface PersonCartableStaffVendor {
    id: number;
    company_name: string | null;
    company_english_name: string | null;
    trade_name: string | null;
    vendor_category: LookupItem | null;
    vendor_type: LookupItem | null;
    vendor_title: LookupItem | null;
    legal_entity_type: LookupItem | null;
    agency_brands: PersonCartableAgencyBrand[];
    activities: PersonCartableVendorActivity[];
    tracking_code: string | null;
}

/* ---------- staff ---------- */

export interface PersonCartableStaff {
    id: number;
    phone_number: string | null;
    email: string | null;
    comments: string | null;
    position: LookupItem | null;
    vendor: PersonCartableStaffVendor | null;
}

/* ---------- item ---------- */

export interface PersonCartableItem {
    id: number;
    first_name: string | null;
    last_name: string | null;
    mobile_number: string | null;
    email: string | null;
    national_id: string | null;
    passport_number: string | null;
    education_degree: LookupItem | null;
    staffs: PersonCartableStaff[];
}

/* ---------- request / response ---------- */
export type SortOrder = "asc" | "desc";

export type Locale = "fa" | "en";

export interface PersonCartableSearchBody {
    name?: string;
    legal_entity_type_id?: number;
    vendor_type_id?: number;
    position_id?: number;
    agency_type_id?: number;
    search?: string;
    first_name?: string;
    last_name?: string;
    activity_type_id?: number;
    general_activity_id?: number;
    specific_activity_id?: number;
    activity_comment?: string;
    brand_id?: number;
    brand_comment?: string;
    education_degree_id?: number;
    gender_id?: number;
    sort_by?: PersonCartableSortBy;
    sort_order?: SortOrder;
}

export interface PersonCartableSearchRequest extends PersonCartableSearchBody {
    page?: number;
    size?: number;
}

export interface PersonCartableSearchResponse {
    items: PersonCartableItem[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

// ---------- Vendor cartable search ----------

export type VendorCartableSortBy =
    | "id"
    | "created_at"
    | "updated_at"
    | "tracking_code"
    | "company_name"
    | "company_english_name"
    | "trade_name"
    | "legal_entity_type"
    | "vendor_category"
    | "vendor_type"
    | "vendor_title"
    | "person_first_name"
    | "person_last_name"
    | "person_full_name";

export interface VendorCartableSearchBody {
    legal_entity_type_id?: number;
    activity_type_id?: number;
    general_activity_id?: number;
    specific_activity_id?: number;
    activity_comment?: string;

    agency_type_id?: number;
    brand_id?: number;
    brand_comment?: string;

    address_type_id?: number;
    country_id?: number;
    province_id?: number;
    city_id?: number;
    address?: string;

    phone_number?: string;
    mobile_number?: string;

    name_search?: string;
    other_fields_search?: string;

    sort_by?: VendorCartableSortBy;
    sort_order?: SortOrder;
}

export interface VendorCartableSearchRequest extends VendorCartableSearchBody {
    page?: number;
    size?: number;
}

export interface VendorCartableUser {
    id: number;
    phonenumber: string | null;
    email: string | null;
    is_banned: boolean;
    created_at: string;
    updated_at: string;
}

export interface VendorCartableSupportedBrand {
    id: number;
    brand: LookupItem | null;
    manual_brand_name: string | null;
    comments: string | null;
    created_at: string;
    updated_at: string;
}

export interface VendorCartableAgencyBrand {
    id: number;
    brand: LookupItem | null;
    manual_brand_name: string | null;
    agency_type: LookupItem | null;
    start_date: string | null;
    end_date: string | null;
    filename: string | null;
    created_at: string;
    updated_at: string;
}

export interface VendorCartableStaff {
    id: number;
    phone_number: string | null;
    email: string | null;
    comments: string | null;
    position: LookupItem | null;
    person: PersonProfile | null;
    created_at: string;
    updated_at: string;
}

export interface VendorCartableActivity {
    id: number;
    activity_type: LookupItem | null;
    general_activity: LookupItem | null;
    specific_activity: LookupItem | null;
    comments: string | null;
    filename: string | null;
    created_at: string;
    updated_at: string;
}

export interface VendorCartableItem {
    id: number;
    tracking_code: string | null;

    vendor_category: LookupItem | null;
    vendor_type: LookupItem | null;
    vendor_title: LookupItem | null;
    legal_entity_type: LookupItem | null;

    national_id_code: string | null;
    company_name: string | null;
    company_english_name: string | null;
    trade_name: string | null;
    license_number: string | null;
    tax_registration_number: string | null;
    economic_code: string | null;
    registration_number: string | null;
    registration_date: string | null;
    workshop_insurance_number: string | null;
    vat_number: string | null;

    mobile_number: string | null;
    phone_number_1: string | null;
    phone_number_2: string | null;
    phone_number_3: string | null;
    fax: string | null;
    website: string | null;
    email: string | null;
    comments: string | null;

    has_iso_certification: boolean;
    has_iran_standard: boolean;
    has_guarantee: boolean;
    has_warranty: boolean;
    has_specific_standard: boolean;
    has_history_with_bakhtar: boolean;
    is_submitted: boolean;

    person: PersonProfile | null;
    user_id: number;
    user: VendorCartableUser;

    addresses: unknown[];
    supported_brands: VendorCartableSupportedBrand[];
    agency_brands: VendorCartableAgencyBrand[];
    documents: unknown[];
    bank_informations: unknown[];
    staffs: VendorCartableStaff[];
    activities: VendorCartableActivity[];
    vendor_activitiy_types: unknown[];
    approvals: unknown[];

    created_at: string;
    updated_at: string;
}

export interface VendorCartableSearchResponse {
    items: VendorCartableItem[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

// ---------- Vendors by person_id ----------

/** آیتم‌های این endpoint با ساختار کارتابل وندور یکسان است */
export type VendorByPersonIdItem = VendorCartableItem;

export interface VendorByPersonIdResponse {
    items: VendorByPersonIdItem[];
    total: number;
    page: number;
    size: number;
    pages: number;
}


/* ---------------------------------------------------------------
 *  Staff (READ model)
 *  GET /api/v1/staffs/{vendor_id}  &  responses from create/update
 * ------------------------------------------------------------- */
export interface Staff {
    id: number;
    phone_number: string;
    email: string;
    comments: string;
    person: PersonProfile;
    position: LookupItem;
    created_at: string;             // ISO
    updated_at: string;             // ISO
}

/* ---------------------------------------------------------------
 *  Staff Payloads (CREATE / UPDATE)
 *  POST /api/v1/staffs
 *  PUT  /api/v1/staffs/{id}
 * ------------------------------------------------------------- */
export interface StaffCreatePayload {
    phone_number: string;
    email: string;
    comments: string;
    vendor_id: number;
    person_id: number;
    position_id: number;
}

export type StaffUpdatePayload = StaffCreatePayload;

export interface RoleType extends LookupItem {
    description: string | null;
}

export interface UserRole {
    role_type: RoleType;
}

export interface AuthMeResponse {
    id: number;
    is_banned: boolean;
    roles: UserRole[];
}