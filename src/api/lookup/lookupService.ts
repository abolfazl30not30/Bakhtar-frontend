// src/api/lookup/lookupService.ts

import apiClient from "@/lib/apiClient";
import {
    LookupItem,
    GeneralActivityItem,
    SpecificActivityItem,
    CountryItem,
    ProvinceItem,
    CityItem,
    ActivityTypePayload,
    GeneralActivityPayload,
    SpecificActivityPayload,
    CountryPayload,
    ProvincePayload,
    CityPayload,
    LegalEntityTypePayload,
    SimpleLookupPayload,
} from "@/types/types";

const fetchLookup =
    <T,>(path: string) =>
        async () => {
            const { data } = await apiClient.get<T>(path);
            return data;
        };

/* ---------- ساده‌ها (GET) ---------- */

export const getLegalEntityTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/legal_entity_types"
);
export const getVendorCategories = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/vendor_categories"
);
export const getVendorTitles = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/vendor_titles"
);
export const getVendorTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/vendor_types"
);
export const getAddressTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/address_types"
);
export const getGenders = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/genders"
);
export const getEducationDegrees = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/education_degrees"
);
export const getStaffPositions = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/staff_positions"
);
export const getAgencyTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/agency_types"
);
export const getDocumentTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/document_types"
);
export const getBrands = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/brands"
);
export const getBanks = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/banks"
);

/* لیست نوع فعالیت */
export const getActivityTypes = fetchLookup<LookupItem[]>(
    "/api/v1/lookup/activity_types"
);

/* لیست فعالیت‌های عمومی بر اساس نوع فعالیت */
export async function getGeneralActivities(
    activityTypeId: number
): Promise<GeneralActivityItem[]> {
    const { data } = await apiClient.get<GeneralActivityItem[]>(
        `/api/v1/lookup/general_activities/by_activity_type/${activityTypeId}`
    );
    return data;
}

/* لیست فعالیت‌های اختصاصی بر اساس فعالیت عمومی */
export async function getSpecificActivities(
    generalActivityId: number
): Promise<SpecificActivityItem[]> {
    const { data } = await apiClient.get<SpecificActivityItem[]>(
        `/api/v1/lookup/specific_activities/by_general_activity/${generalActivityId}`
    );
    return data;
}

/* کشورها / استان‌ها / شهرها (GET) */

export const getCountries = fetchLookup<CountryItem[]>(
    "/api/v1/lookup/countries"
);

export async function getProvinces(
    countryId: number
): Promise<ProvinceItem[]> {
    const { data } = await apiClient.get<ProvinceItem[]>(
        `/api/v1/lookup/countries/${countryId}/provinces`
    );
    return data;
}

export async function getCities(
    provinceId: number
): Promise<CityItem[]> {
    const { data } = await apiClient.get<CityItem[]>(
        `/api/v1/lookup/provinces/${provinceId}/cities`
    );
    return data;
}

/* =========================================================
   CRUD ─ activity_types
   ========================================================= */

export async function createActivityType(
    body: ActivityTypePayload
): Promise<LookupItem> {
    const { data } = await apiClient.post<LookupItem>(
        "/api/v1/lookup/activity_types",
        body
    );
    return data;
}

export async function updateActivityType(
    id: number,
    body: ActivityTypePayload
): Promise<LookupItem> {
    const { data } = await apiClient.put<LookupItem>(
        `/api/v1/lookup/activity_types/${id}`,
        body
    );
    return data;
}

export async function deleteActivityType(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/activity_types/${id}`);
}

/* =========================================================
   CRUD ─ general_activities
   ========================================================= */

export async function createGeneralActivity(
    body: GeneralActivityPayload
): Promise<GeneralActivityItem> {
    const { data } = await apiClient.post<GeneralActivityItem>(
        "/api/v1/lookup/general_activities",
        body
    );
    return data;
}

export async function updateGeneralActivity(
    id: number,
    body: GeneralActivityPayload
): Promise<GeneralActivityItem> {
    const { data } = await apiClient.put<GeneralActivityItem>(
        `/api/v1/lookup/general_activities/${id}`,
        body
    );
    return data;
}

export async function deleteGeneralActivity(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/general_activities/${id}`);
}

/* =========================================================
   CRUD ─ specific_activities
   ========================================================= */

export async function createSpecificActivity(
    body: SpecificActivityPayload
): Promise<SpecificActivityItem> {
    const { data } = await apiClient.post<SpecificActivityItem>(
        "/api/v1/lookup/specific_activities",
        body
    );
    return data;
}

export async function updateSpecificActivity(
    id: number,
    body: SpecificActivityPayload
): Promise<SpecificActivityItem> {
    const { data } = await apiClient.put<SpecificActivityItem>(
        `/api/v1/lookup/specific_activities/${id}`,
        body
    );
    return data;
}

export async function deleteSpecificActivity(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/specific_activities/${id}`);
}

/* =========================================================
   CRUD ─ countries / provinces / cities
   ========================================================= */

export async function createCountry(body: CountryPayload): Promise<CountryItem> {
    const { data } = await apiClient.post<CountryItem>(
        "/api/v1/lookup/countries",
        body
    );
    return data;
}

export async function updateCountry(
    id: number,
    body: CountryPayload
): Promise<CountryItem> {
    const { data } = await apiClient.put<CountryItem>(
        `/api/v1/lookup/countries/${id}`,
        body
    );
    return data;
}

export async function deleteCountry(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/countries/${id}`);
}

export async function createProvince(
    body: ProvincePayload
): Promise<ProvinceItem> {
    const { data } = await apiClient.post<ProvinceItem>(
        "/api/v1/lookup/provinces",
        body
    );
    return data;
}

export async function updateProvince(
    id: number,
    body: ProvincePayload
): Promise<ProvinceItem> {
    const { data } = await apiClient.put<ProvinceItem>(
        `/api/v1/lookup/provinces/${id}`,
        body
    );
    return data;
}

export async function deleteProvince(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/provinces/${id}`);
}

export async function createCity(body: CityPayload): Promise<CityItem> {
    const { data } = await apiClient.post<CityItem>(
        "/api/v1/lookup/cities",
        body
    );
    return data;
}

export async function updateCity(
    id: number,
    body: CityPayload
): Promise<CityItem> {
    const { data } = await apiClient.put<CityItem>(
        `/api/v1/lookup/cities/${id}`,
        body
    );
    return data;
}

export async function deleteCity(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/cities/${id}`);
}

/* =========================================================
   CRUD ─ legal_entity_types
   ========================================================= */

export async function createLegalEntityType(
    body: LegalEntityTypePayload
): Promise<LookupItem> {
    const { data } = await apiClient.post<LookupItem>(
        "/api/v1/lookup/legal_entity_types",
        body
    );
    return data;
}

export async function updateLegalEntityType(
    id: number,
    body: LegalEntityTypePayload
): Promise<LookupItem> {
    const { data } = await apiClient.put<LookupItem>(
        `/api/v1/lookup/legal_entity_types/${id}`,
        body
    );
    return data;
}

export async function deleteLegalEntityType(id: number): Promise<void> {
    await apiClient.delete(`/api/v1/lookup/legal_entity_types/${id}`);
}

/* =========================================================
   CRUD ─ simple lookups (title, en_title)
   ========================================================= */

async function createSimpleLookup(
    path: string,
    body: SimpleLookupPayload
): Promise<LookupItem> {
    const { data } = await apiClient.post<LookupItem>(path, body);
    return data;
}

async function updateSimpleLookup(
    path: string,
    id: number,
    body: SimpleLookupPayload
): Promise<LookupItem> {
    const { data } = await apiClient.put<LookupItem>(`${path}/${id}`, body);
    return data;
}

async function deleteSimpleLookup(path: string, id: number): Promise<void> {
    await apiClient.delete(`${path}/${id}`);
}

/* ---------- vendor_categories ---------- */

const VENDOR_CATEGORIES_PATH = "/api/v1/lookup/vendor_categories";

export function createVendorCategory(body: SimpleLookupPayload) {
    return createSimpleLookup(VENDOR_CATEGORIES_PATH, body);
}

export function updateVendorCategory(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(VENDOR_CATEGORIES_PATH, id, body);
}

export function deleteVendorCategory(id: number) {
    return deleteSimpleLookup(VENDOR_CATEGORIES_PATH, id);
}

/* ---------- vendor_titles ---------- */

const VENDOR_TITLES_PATH = "/api/v1/lookup/vendor_titles";

export function createVendorTitle(body: SimpleLookupPayload) {
    return createSimpleLookup(VENDOR_TITLES_PATH, body);
}

export function updateVendorTitle(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(VENDOR_TITLES_PATH, id, body);
}

export function deleteVendorTitle(id: number) {
    return deleteSimpleLookup(VENDOR_TITLES_PATH, id);
}

/* ---------- vendor_types ---------- */

const VENDOR_TYPES_PATH = "/api/v1/lookup/vendor_types";

export function createVendorType(body: SimpleLookupPayload) {
    return createSimpleLookup(VENDOR_TYPES_PATH, body);
}

export function updateVendorType(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(VENDOR_TYPES_PATH, id, body);
}

export function deleteVendorType(id: number) {
    return deleteSimpleLookup(VENDOR_TYPES_PATH, id);
}

/* ---------- address_types ---------- */

const ADDRESS_TYPES_PATH = "/api/v1/lookup/address_types";

export function createAddressType(body: SimpleLookupPayload) {
    return createSimpleLookup(ADDRESS_TYPES_PATH, body);
}

export function updateAddressType(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(ADDRESS_TYPES_PATH, id, body);
}

export function deleteAddressType(id: number) {
    return deleteSimpleLookup(ADDRESS_TYPES_PATH, id);
}

/* ---------- genders ---------- */

const GENDERS_PATH = "/api/v1/lookup/genders";

export function createGender(body: SimpleLookupPayload) {
    return createSimpleLookup(GENDERS_PATH, body);
}

export function updateGender(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(GENDERS_PATH, id, body);
}

export function deleteGender(id: number) {
    return deleteSimpleLookup(GENDERS_PATH, id);
}

/* ---------- education_degrees ---------- */

const EDUCATION_DEGREES_PATH = "/api/v1/lookup/education_degrees";

export function createEducationDegree(body: SimpleLookupPayload) {
    return createSimpleLookup(EDUCATION_DEGREES_PATH, body);
}

export function updateEducationDegree(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(EDUCATION_DEGREES_PATH, id, body);
}

export function deleteEducationDegree(id: number) {
    return deleteSimpleLookup(EDUCATION_DEGREES_PATH, id);
}

/* ---------- staff_positions ---------- */

const STAFF_POSITIONS_PATH = "/api/v1/lookup/staff_positions";

export function createStaffPosition(body: SimpleLookupPayload) {
    return createSimpleLookup(STAFF_POSITIONS_PATH, body);
}

export function updateStaffPosition(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(STAFF_POSITIONS_PATH, id, body);
}

export function deleteStaffPosition(id: number) {
    return deleteSimpleLookup(STAFF_POSITIONS_PATH, id);
}

/* ---------- agency_types ---------- */

const AGENCY_TYPES_PATH = "/api/v1/lookup/agency_types";

export function createAgencyType(body: SimpleLookupPayload) {
    return createSimpleLookup(AGENCY_TYPES_PATH, body);
}

export function updateAgencyType(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(AGENCY_TYPES_PATH, id, body);
}

export function deleteAgencyType(id: number) {
    return deleteSimpleLookup(AGENCY_TYPES_PATH, id);
}

/* ---------- document_types ---------- */

const DOCUMENT_TYPES_PATH = "/api/v1/lookup/document_types";

export function createDocumentType(body: SimpleLookupPayload) {
    return createSimpleLookup(DOCUMENT_TYPES_PATH, body);
}

export function updateDocumentType(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(DOCUMENT_TYPES_PATH, id, body);
}

export function deleteDocumentType(id: number) {
    return deleteSimpleLookup(DOCUMENT_TYPES_PATH, id);
}

/* ---------- brands ---------- */

const BRANDS_PATH = "/api/v1/lookup/brands";

export function createBrand(body: SimpleLookupPayload) {
    return createSimpleLookup(BRANDS_PATH, body);
}

export function updateBrand(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(BRANDS_PATH, id, body);
}

export function deleteBrand(id: number) {
    return deleteSimpleLookup(BRANDS_PATH, id);
}

/* ---------- banks ---------- */

const BANKS_PATH = "/api/v1/lookup/banks";

export function createBank(body: SimpleLookupPayload) {
    return createSimpleLookup(BANKS_PATH, body);
}

export function updateBank(id: number, body: SimpleLookupPayload) {
    return updateSimpleLookup(BANKS_PATH, id, body);
}

export function deleteBank(id: number) {
    return deleteSimpleLookup(BANKS_PATH, id);
}
