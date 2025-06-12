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
}

export interface ProvinceItem extends Omit<CountryItem, "full_name"> {
    full_name: string;
    country_id: number;
}

export interface CityItem extends Omit<CountryItem, "full_name"> {
    full_name: string;
    province_id: number;
}