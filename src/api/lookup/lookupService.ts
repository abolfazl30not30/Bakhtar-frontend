import apiClient from "@/lib/apiClient";
import {
    CityItem,
    CountryItem,
    GeneralActivityItem,
    ProvinceItem,
    SpecificActivityItem
} from "@/types/types";

/* helper کوچک برای کاهش تکرار */
const fetchLookup =
    <T,>(path: string) =>
        async () => {
            const { data } = await apiClient.get<T>(path);
            return data;
        };


export const getLegalEntityTypes  = fetchLookup("/api/v1/lookup/legal_entity_types");
export const getVendorCategories  = fetchLookup("/api/v1/lookup/vendor_categories");
export const getVendorTitles      = fetchLookup("/api/v1/lookup/vendor_titles");
export const getVendorTypes       = fetchLookup("/api/v1/lookup/vendor_types");
export const getAddressTypes      = fetchLookup("/api/v1/lookup/address_types");
export const getGenders           = fetchLookup("/api/v1/lookup/genders");
export const getEducationDegrees  = fetchLookup("/api/v1/lookup/education_degrees");
export const getStaffPositions    = fetchLookup("/api/v1/lookup/staff_positions");
export const getAgencyTypes       = fetchLookup("/api/v1/lookup/agency_types");
export const getDocumentTypes     = fetchLookup("/api/v1/lookup/document_types");
export const getBrands            = fetchLookup("/api/v1/lookup/brands");
export const getActivityTypes = fetchLookup("/api/v1/lookup/activity_types");

/** /api/v1/lookup/general_activities/by_activity_type/{id} */
export async function getGeneralActivities(
    activityTypeId: number
): Promise<GeneralActivityItem[]> {
    const { data } = await apiClient.get<GeneralActivityItem[]>(
        `/api/v1/lookup/general_activities/by_activity_type/${activityTypeId}`
    );
    return data;
}



/** /api/v1/lookup/specific_activities/by_general_activity/{id} */
export async function getSpecificActivities(
    generalActivityId: number
): Promise<SpecificActivityItem[]> {
    const { data } = await apiClient.get<SpecificActivityItem[]>(
        `/api/v1/lookup/specific_activities/by_general_activity/${generalActivityId}`
    );
    return data;
}

/** /api/v1/lookup/countries */
export const getCountries = fetchLookup<CountryItem[]>(
    "/api/v1/lookup/countries"
);

/** /api/v1/lookup/countries/{country_id}/provinces */
export async function getProvinces(
    countryId: number
): Promise<ProvinceItem[]> {
    const { data } = await apiClient.get<ProvinceItem[]>(
        `/api/v1/lookup/countries/${countryId}/provinces`
    );
    return data;
}

/** /api/v1/lookup/provinces/{province_id}/cities */
export async function getCities(
    provinceId: number
): Promise<CityItem[]> {
    const { data } = await apiClient.get<CityItem[]>(
        `/api/v1/lookup/provinces/${provinceId}/cities`
    );
    return data;
}