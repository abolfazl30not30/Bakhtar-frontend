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
    getBrands,
} from "@/api/lookup/lookupService";

function makeLookupHook<TQueryFn extends () => unknown>(
    queryKey: string,
    queryFn: TQueryFn
) {
    return () => useQuery({ queryKey: [queryKey], queryFn });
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
