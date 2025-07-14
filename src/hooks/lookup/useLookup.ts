import { useQuery } from "@tanstack/react-query";
import {
    getLegalEntityTypes,
    getVendorCategories,
    getVendorTitles,
    getVendorTypes,
    getAddressTypes,
    getGenders,
    getEducationDegrees,
    getStaffPositions,
    getAgencyTypes,
    getDocumentTypes,
    getBrands, getActivityTypes,
    getGeneralActivities,
    getSpecificActivities, getCountries, getProvinces, getCities, getBanks,
} from "@/api/lookup/lookupService";
import { UseQueryResult } from "@tanstack/react-query";
import {
    CityItem,
    CountryItem,
    GeneralActivityItem,
    LookupItem,
    ProvinceItem,
    SpecificActivityItem
} from "@/types/types";

function makeLookupHook(
    queryKey: string,
    queryFn: () => Promise<LookupItem[]>
) {
    return function useLookup(): UseQueryResult<LookupItem[], Error> {
        return useQuery<LookupItem[], Error>({
            queryKey: [queryKey],
            queryFn,
        });
    };
}

export const useLegalEntityTypes = makeLookupHook("legalEntityTypes", getLegalEntityTypes);
export const useVendorCategories = makeLookupHook("vendorCategories", getVendorCategories);
export const useVendorTitles     = makeLookupHook("vendorTitles",     getVendorTitles);
export const useVendorTypes      = makeLookupHook("vendorTypes",      getVendorTypes);
export const useAddressTypes     = makeLookupHook("addressTypes",     getAddressTypes);
export const useGenders          = makeLookupHook("genders",          getGenders);
export const useEducationDegrees = makeLookupHook("educationDegrees", getEducationDegrees);
export const useStaffPositions   = makeLookupHook("staffPositions",   getStaffPositions);
export const useAgencyTypes      = makeLookupHook("agencyTypes",      getAgencyTypes);
export const useDocumentTypes    = makeLookupHook("documentTypes",    getDocumentTypes);
export const useBrands           = makeLookupHook("brands",           getBrands);
export const useBanks            = makeLookupHook("banks",           getBanks);



export const useActivityTypes = () =>
    useQuery<LookupItem[], Error>({
        queryKey: ["activityTypes"],
        queryFn: getActivityTypes,
    });


export const useGeneralActivities = (activityTypeId: number | undefined) =>
    useQuery<GeneralActivityItem[], Error>({
        queryKey: ["generalActivities", activityTypeId],
        enabled: !!activityTypeId,
        queryFn: () => getGeneralActivities(activityTypeId!),
    });


export const useSpecificActivities = (generalActivityId: number | undefined) =>
    useQuery<SpecificActivityItem[], Error>({
        queryKey: ["specificActivities", generalActivityId],
        enabled: !!generalActivityId,
        queryFn: () => getSpecificActivities(generalActivityId!),
    });

export const useCountries = () =>
    useQuery<CountryItem[], Error>({
        queryKey: ["countries"],
        queryFn: getCountries,
    });

export const useProvinces = (countryId: number | undefined) =>
    useQuery<ProvinceItem[], Error>({
        queryKey: ["provinces", countryId],
        enabled: !!countryId,
        queryFn: () => getProvinces(countryId!),
    });

export const useCities = (provinceId: number | undefined) =>
    useQuery<CityItem[], Error>({
        queryKey: ["cities", provinceId],
        enabled: !!provinceId,
        queryFn: () => getCities(provinceId!),
    });