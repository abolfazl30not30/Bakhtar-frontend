// src/hooks/lookup/useLookup.ts

import {
    useQuery,
    UseQueryResult,
    useMutation,
    UseMutationResult,
    useQueryClient,
} from "@tanstack/react-query";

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
    getActivityTypes,
    getGeneralActivities,
    getSpecificActivities,
    getCountries,
    getProvinces,
    getCities,
    getBanks,

    // CRUD functions
    createActivityType,
    updateActivityType,
    deleteActivityType,
    createGeneralActivity,
    updateGeneralActivity,
    deleteGeneralActivity,
    createSpecificActivity,
    updateSpecificActivity,
    deleteSpecificActivity,
    createCountry,
    updateCountry,
    deleteCountry,
    createProvince,
    updateProvince,
    deleteProvince,
    createCity,
    updateCity,
    deleteCity,
    createLegalEntityType,
    updateLegalEntityType,
    deleteLegalEntityType,
    createVendorCategory,
    updateVendorCategory,
    deleteVendorCategory,
    createVendorTitle,
    updateVendorTitle,
    deleteVendorTitle,
    createVendorType,
    updateVendorType,
    deleteVendorType,
    createAddressType,
    updateAddressType,
    deleteAddressType,
    createGender,
    updateGender,
    deleteGender,
    createEducationDegree,
    updateEducationDegree,
    deleteEducationDegree,
    createStaffPosition,
    updateStaffPosition,
    deleteStaffPosition,
    createAgencyType,
    updateAgencyType,
    deleteAgencyType,
    createDocumentType,
    updateDocumentType,
    deleteDocumentType,
    createBrand,
    updateBrand,
    deleteBrand,
    createBank,
    updateBank,
    deleteBank,
} from "@/api/lookup/lookupService";

import {
    CityItem,
    CountryItem,
    GeneralActivityItem,
    LookupItem,
    ProvinceItem,
    SpecificActivityItem,
    ActivityTypePayload,
    GeneralActivityPayload,
    SpecificActivityPayload,
    CountryPayload,
    ProvincePayload,
    CityPayload,
    LegalEntityTypePayload,
    SimpleLookupPayload,
} from "@/types/types";

/* =========================================================
   READ HOOKS (useQuery)
   ========================================================= */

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
export const useBanks            = makeLookupHook("banks",            getBanks);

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

/* =========================================================
   WRITE HOOKS (useMutation)
   ========================================================= */

/* ---------- activity_types ---------- */

export function useCreateActivityType(): UseMutationResult<
    LookupItem,
    Error,
    ActivityTypePayload
    > {
    const qc = useQueryClient();

    return useMutation<LookupItem, Error, ActivityTypePayload>({
        mutationFn: (body) => createActivityType(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["activityTypes"] });
        },
    });
}

export function useUpdateActivityType(): UseMutationResult<
    LookupItem,
    Error,
    { id: number; body: ActivityTypePayload }
    > {
    const qc = useQueryClient();

    return useMutation<LookupItem, Error, { id: number; body: ActivityTypePayload }>({
        mutationFn: ({ id, body }) => updateActivityType(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["activityTypes"] });
        },
    });
}

export function useDeleteActivityType(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteActivityType(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["activityTypes"] });
        },
    });
}

/* ---------- general_activities ---------- */

export function useCreateGeneralActivity(): UseMutationResult<
    GeneralActivityItem,
    Error,
    GeneralActivityPayload
    > {
    const qc = useQueryClient();

    return useMutation<GeneralActivityItem, Error, GeneralActivityPayload>({
        mutationFn: (body) => createGeneralActivity(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["generalActivities"] });
        },
    });
}

export function useUpdateGeneralActivity(): UseMutationResult<
    GeneralActivityItem,
    Error,
    { id: number; body: GeneralActivityPayload }
    > {
    const qc = useQueryClient();

    return useMutation<GeneralActivityItem, Error, { id: number; body: GeneralActivityPayload }>({
        mutationFn: ({ id, body }) => updateGeneralActivity(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["generalActivities"] });
        },
    });
}

export function useDeleteGeneralActivity(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteGeneralActivity(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["generalActivities"] });
            qc.invalidateQueries({ queryKey: ["specificActivities"] });
        },
    });
}

/* ---------- specific_activities ---------- */

export function useCreateSpecificActivity(): UseMutationResult<
    SpecificActivityItem,
    Error,
    SpecificActivityPayload
    > {
    const qc = useQueryClient();

    return useMutation<SpecificActivityItem, Error, SpecificActivityPayload>({
        mutationFn: (body) => createSpecificActivity(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["specificActivities"] });
        },
    });
}

export function useUpdateSpecificActivity(): UseMutationResult<
    SpecificActivityItem,
    Error,
    { id: number; body: SpecificActivityPayload }
    > {
    const qc = useQueryClient();

    return useMutation<SpecificActivityItem, Error, { id: number; body: SpecificActivityPayload }>({
        mutationFn: ({ id, body }) => updateSpecificActivity(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["specificActivities"] });
        },
    });
}

export function useDeleteSpecificActivity(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteSpecificActivity(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["specificActivities"] });
        },
    });
}

/* ---------- countries ---------- */

export function useCreateCountry(): UseMutationResult<
    CountryItem,
    Error,
    CountryPayload
    > {
    const qc = useQueryClient();

    return useMutation<CountryItem, Error, CountryPayload>({
        mutationFn: (body) => createCountry(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["countries"] });
        },
    });
}

export function useUpdateCountry(): UseMutationResult<
    CountryItem,
    Error,
    { id: number; body: CountryPayload }
    > {
    const qc = useQueryClient();

    return useMutation<CountryItem, Error, { id: number; body: CountryPayload }>({
        mutationFn: ({ id, body }) => updateCountry(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["countries"] });
        },
    });
}

export function useDeleteCountry(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteCountry(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["countries"] });
            qc.invalidateQueries({ queryKey: ["provinces"] });
            qc.invalidateQueries({ queryKey: ["cities"] });
        },
    });
}

/* ---------- provinces ---------- */

export function useCreateProvince(): UseMutationResult<
    ProvinceItem,
    Error,
    ProvincePayload
    > {
    const qc = useQueryClient();

    return useMutation<ProvinceItem, Error, ProvincePayload>({
        mutationFn: (body) => createProvince(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["provinces"] });
        },
    });
}

export function useUpdateProvince(): UseMutationResult<
    ProvinceItem,
    Error,
    { id: number; body: ProvincePayload }
    > {
    const qc = useQueryClient();

    return useMutation<ProvinceItem, Error, { id: number; body: ProvincePayload }>({
        mutationFn: ({ id, body }) => updateProvince(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["provinces"] });
        },
    });
}

export function useDeleteProvince(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteProvince(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["provinces"] });
            qc.invalidateQueries({ queryKey: ["cities"] });
        },
    });
}

/* ---------- cities ---------- */

export function useCreateCity(): UseMutationResult<
    CityItem,
    Error,
    CityPayload
    > {
    const qc = useQueryClient();

    return useMutation<CityItem, Error, CityPayload>({
        mutationFn: (body) => createCity(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["cities"] });
        },
    });
}

export function useUpdateCity(): UseMutationResult<
    CityItem,
    Error,
    { id: number; body: CityPayload }
    > {
    const qc = useQueryClient();

    return useMutation<CityItem, Error, { id: number; body: CityPayload }>({
        mutationFn: ({ id, body }) => updateCity(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["cities"] });
        },
    });
}

export function useDeleteCity(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteCity(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["cities"] });
        },
    });
}

/* ---------- legal_entity_types ---------- */

export function useCreateLegalEntityType(): UseMutationResult<
    LookupItem,
    Error,
    LegalEntityTypePayload
    > {
    const qc = useQueryClient();

    return useMutation<LookupItem, Error, LegalEntityTypePayload>({
        mutationFn: (body) => createLegalEntityType(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["legalEntityTypes"] });
        },
    });
}

export function useUpdateLegalEntityType(): UseMutationResult<
    LookupItem,
    Error,
    { id: number; body: LegalEntityTypePayload }
    > {
    const qc = useQueryClient();

    return useMutation<LookupItem, Error, { id: number; body: LegalEntityTypePayload }>({
        mutationFn: ({ id, body }) => updateLegalEntityType(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["legalEntityTypes"] });
        },
    });
}

export function useDeleteLegalEntityType(): UseMutationResult<
    void,
    Error,
    number
    > {
    const qc = useQueryClient();

    return useMutation<void, Error, number>({
        mutationFn: (id) => deleteLegalEntityType(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["legalEntityTypes"] });
        },
    });
}

/* ---------- helper برای simple lookups (vendor_* و...) ---------- */

function makeSimpleLookupMutations(
    queryKey: string,
    createFn: (body: SimpleLookupPayload) => Promise<LookupItem>,
    updateFn: (id: number, body: SimpleLookupPayload) => Promise<LookupItem>,
    deleteFn: (id: number) => Promise<void>,
) {
    return {
        useCreate: (): UseMutationResult<LookupItem, Error, SimpleLookupPayload> => {
            const qc = useQueryClient();
            return useMutation<LookupItem, Error, SimpleLookupPayload>({
                mutationFn: (body) => createFn(body),
                onSuccess: () => {
                    qc.invalidateQueries({ queryKey: [queryKey] });
                },
            });
        },
        useUpdate: (): UseMutationResult<
            LookupItem,
            Error,
            { id: number; body: SimpleLookupPayload }
            > => {
            const qc = useQueryClient();
            return useMutation<
                LookupItem,
                Error,
                { id: number; body: SimpleLookupPayload }
                >({
                mutationFn: ({ id, body }) => updateFn(id, body),
                onSuccess: () => {
                    qc.invalidateQueries({ queryKey: [queryKey] });
                },
            });
        },
        useDelete: (): UseMutationResult<void, Error, number> => {
            const qc = useQueryClient();
            return useMutation<void, Error, number>({
                mutationFn: (id) => deleteFn(id),
                onSuccess: () => {
                    qc.invalidateQueries({ queryKey: [queryKey] });
                },
            });
        },
    };
}

/* ---------- vendor_categories ---------- */

const vendorCategoryMutations = makeSimpleLookupMutations(
    "vendorCategories",
    createVendorCategory,
    updateVendorCategory,
    deleteVendorCategory,
);

export const useCreateVendorCategory  = vendorCategoryMutations.useCreate;
export const useUpdateVendorCategory  = vendorCategoryMutations.useUpdate;
export const useDeleteVendorCategory  = vendorCategoryMutations.useDelete;

/* ---------- vendor_titles ---------- */

const vendorTitleMutations = makeSimpleLookupMutations(
    "vendorTitles",
    createVendorTitle,
    updateVendorTitle,
    deleteVendorTitle,
);

export const useCreateVendorTitle = vendorTitleMutations.useCreate;
export const useUpdateVendorTitle = vendorTitleMutations.useUpdate;
export const useDeleteVendorTitle = vendorTitleMutations.useDelete;

/* ---------- vendor_types ---------- */

const vendorTypeMutations = makeSimpleLookupMutations(
    "vendorTypes",
    createVendorType,
    updateVendorType,
    deleteVendorType,
);

export const useCreateVendorType = vendorTypeMutations.useCreate;
export const useUpdateVendorType = vendorTypeMutations.useUpdate;
export const useDeleteVendorType = vendorTypeMutations.useDelete;

/* ---------- address_types ---------- */

const addressTypeMutations = makeSimpleLookupMutations(
    "addressTypes",
    createAddressType,
    updateAddressType,
    deleteAddressType,
);

export const useCreateAddressType = addressTypeMutations.useCreate;
export const useUpdateAddressType = addressTypeMutations.useUpdate;
export const useDeleteAddressType = addressTypeMutations.useDelete;

/* ---------- genders ---------- */

const genderMutations = makeSimpleLookupMutations(
    "genders",
    createGender,
    updateGender,
    deleteGender,
);

export const useCreateGender = genderMutations.useCreate;
export const useUpdateGender = genderMutations.useUpdate;
export const useDeleteGender = genderMutations.useDelete;

/* ---------- education_degrees ---------- */

const educationDegreeMutations = makeSimpleLookupMutations(
    "educationDegrees",
    createEducationDegree,
    updateEducationDegree,
    deleteEducationDegree,
);

export const useCreateEducationDegree = educationDegreeMutations.useCreate;
export const useUpdateEducationDegree = educationDegreeMutations.useUpdate;
export const useDeleteEducationDegree = educationDegreeMutations.useDelete;

/* ---------- staff_positions ---------- */

const staffPositionMutations = makeSimpleLookupMutations(
    "staffPositions",
    createStaffPosition,
    updateStaffPosition,
    deleteStaffPosition,
);

export const useCreateStaffPosition = staffPositionMutations.useCreate;
export const useUpdateStaffPosition = staffPositionMutations.useUpdate;
export const useDeleteStaffPosition = staffPositionMutations.useDelete;

/* ---------- agency_types ---------- */

const agencyTypeMutations = makeSimpleLookupMutations(
    "agencyTypes",
    createAgencyType,
    updateAgencyType,
    deleteAgencyType,
);

export const useCreateAgencyType = agencyTypeMutations.useCreate;
export const useUpdateAgencyType = agencyTypeMutations.useUpdate;
export const useDeleteAgencyType = agencyTypeMutations.useDelete;

/* ---------- document_types ---------- */

const documentTypeMutations = makeSimpleLookupMutations(
    "documentTypes",
    createDocumentType,
    updateDocumentType,
    deleteDocumentType,
);

export const useCreateDocumentType = documentTypeMutations.useCreate;
export const useUpdateDocumentType = documentTypeMutations.useUpdate;
export const useDeleteDocumentType = documentTypeMutations.useDelete;

/* ---------- brands ---------- */

const brandMutations = makeSimpleLookupMutations(
    "brands",
    createBrand,
    updateBrand,
    deleteBrand,
);

export const useCreateBrand = brandMutations.useCreate;
export const useUpdateBrand = brandMutations.useUpdate;
export const useDeleteBrand = brandMutations.useDelete;

/* ---------- banks ---------- */

const bankMutations = makeSimpleLookupMutations(
    "banks",
    createBank,
    updateBank,
    deleteBank,
);

export const useCreateBank = bankMutations.useCreate;
export const useUpdateBank = bankMutations.useUpdate;
export const useDeleteBank = bankMutations.useDelete;
