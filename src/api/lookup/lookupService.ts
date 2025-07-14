
//src/api/lookup/lookupService.ts

import apiClient from "@/lib/apiClient";
import {
    /* ساختار پایه تمام lookup‌ها */
    LookupItem,

    /* اکتیویتی‌ها */
    GeneralActivityItem,
    SpecificActivityItem,

    /* مکان‌ها */
    CountryItem,
    ProvinceItem,
    CityItem,
} from "@/types/types";


const fetchLookup =
    <T,>(path: string) =>
        async () => {
            const { data } = await apiClient.get<T>(path);
            return data;
        };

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

/* لیست نوعِ فعالیت */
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

/* ---------------------------------------------------------------------------
 *  گروه ۳: کشور / استان / شهر
 * ------------------------------------------------------------------------- */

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
