import apiClient from "@/lib/apiClient";
import { LookupItem } from "@/types/types";

/* helper کوچک برای کاهش تکرار */
const fetchLookup =
    (path: string) => async () => {
        const { data } = await apiClient.get<LookupItem[]>(path);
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
