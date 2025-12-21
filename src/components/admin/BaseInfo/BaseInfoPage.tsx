"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Select } from "antd";
import type { ColumnsType } from "antd/es/table";
import clsx from "clsx";
import { FaPen, FaTrashCan } from "react-icons/fa6";

import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";
import { toastSuccess } from "@/lib/toast";

import {
    useActivityTypes,
    useAddressTypes,
    useAgencyTypes,
    useBanks,
    useBrands,
    useCities,
    useCountries,
    useCreateActivityType,
    useCreateAddressType,
    useCreateAgencyType,
    useCreateBank,
    useCreateBrand,
    useCreateCity,
    useCreateCountry,
    useCreateDocumentType,
    useCreateEducationDegree,
    useCreateGender,
    useCreateGeneralActivity,
    useCreateLegalEntityType,
    useCreateProvince,
    useCreateSpecificActivity,
    useCreateStaffPosition,
    useCreateVendorCategory,
    useCreateVendorTitle,
    useCreateVendorType,
    useDeleteActivityType,
    useDeleteAddressType,
    useDeleteAgencyType,
    useDeleteBank,
    useDeleteBrand,
    useDeleteCity,
    useDeleteCountry,
    useDeleteDocumentType,
    useDeleteEducationDegree,
    useDeleteGender,
    useDeleteGeneralActivity,
    useDeleteLegalEntityType,
    useDeleteProvince,
    useDeleteSpecificActivity,
    useDeleteStaffPosition,
    useDeleteVendorCategory,
    useDeleteVendorTitle,
    useDeleteVendorType,
    useDocumentTypes,
    useEducationDegrees,
    useGenders,
    useGeneralActivities,
    useLegalEntityTypes,
    useProvinces,
    useSpecificActivities,
    useStaffPositions,
    useUpdateActivityType,
    useUpdateAddressType,
    useUpdateAgencyType,
    useUpdateBank,
    useUpdateBrand,
    useUpdateCity,
    useUpdateCountry,
    useUpdateDocumentType,
    useUpdateEducationDegree,
    useUpdateGender,
    useUpdateGeneralActivity,
    useUpdateLegalEntityType,
    useUpdateProvince,
    useUpdateSpecificActivity,
    useUpdateStaffPosition,
    useUpdateVendorCategory,
    useUpdateVendorTitle,
    useUpdateVendorType,
    useVendorCategories,
    useVendorTitles,
    useVendorTypes,
} from "@/hooks/lookup/useLookup";

import {
    ActivityTypePayload,
    CityPayload,
    CountryPayload,
    GeneralActivityPayload,
    LegalEntityTypePayload,
    ProvincePayload,
    SimpleLookupPayload,
    SpecificActivityPayload,
} from "@/types/types";

import LookupEditModal from "./LookupEditModal";
import LookupSectionList from "./LookupSectionList";
import LookupTableCard from "./LookupTableCard";

/* -------------------------------------------------- */
/* Types & configs                                     */
/* -------------------------------------------------- */

export type SectionId =
    | "legalEntityTypes"
    | "activityTypes"
    | "generalActivities"
    | "specificActivities"
    | "countries"
    | "provinces"
    | "cities"
    | "vendorCategories"
    | "vendorTitles"
    | "vendorTypes"
    | "addressTypes"
    | "genders"
    | "educationDegrees"
    | "staffPositions"
    | "agencyTypes"
    | "documentTypes"
    | "brands"
    | "banks";

const SECTION_CONFIG: { id: SectionId; labelKey: string }[] = [
    { id: "legalEntityTypes", labelKey: "lookupNames.legalEntityTypes" },
    { id: "activityTypes", labelKey: "lookupNames.activityTypes" },
    { id: "generalActivities", labelKey: "lookupNames.generalActivities" },
    { id: "specificActivities", labelKey: "lookupNames.specificActivities" },
    { id: "countries", labelKey: "lookupNames.countries" },
    { id: "provinces", labelKey: "lookupNames.provinces" },
    { id: "cities", labelKey: "lookupNames.cities" },
    { id: "vendorCategories", labelKey: "lookupNames.vendorCategories" },
    { id: "vendorTitles", labelKey: "lookupNames.vendorTitles" },
    { id: "vendorTypes", labelKey: "lookupNames.vendorTypes" },
    { id: "addressTypes", labelKey: "lookupNames.addressTypes" },
    { id: "genders", labelKey: "lookupNames.genders" },
    { id: "educationDegrees", labelKey: "lookupNames.educationDegrees" },
    { id: "staffPositions", labelKey: "lookupNames.staffPositions" },
    { id: "agencyTypes", labelKey: "lookupNames.agencyTypes" },
    { id: "documentTypes", labelKey: "lookupNames.documentTypes" },
    { id: "brands", labelKey: "lookupNames.brands" },
    { id: "banks", labelKey: "lookupNames.banks" },
];

type DeleteState = {
    id: number;
    sectionId: SectionId;
};

/** سطرهای جدول فقط لازم است id داشته باشند */
export type TableRowBase = {
    id: number;
};

/** نوع کلی برای مقادیر فرم مودال */
export type FormValues = Record<string, unknown>;

/** نوع فانکشن ترجمه */
export type TFunc = (key: string) => string;

/* -------------------------------------------------- */
/* Main component                                     */
/* -------------------------------------------------- */

export default function BaseInfoPage() {
    const locale = useLocale() as "fa" | "en";
    const t = useTranslations("adminBaseInfo");
    const isRtl = locale === "fa";

    const [selectedSectionId, setSelectedSectionId] =
        useState<SectionId>("legalEntityTypes");

    // فیلترهای والد
    const [activityTypeFilterId, setActivityTypeFilterId] = useState<number | undefined>(
        undefined
    );
    const [generalActivityFilterId, setGeneralActivityFilterId] = useState<
        number | undefined
        >(undefined);
    const [countryFilterId, setCountryFilterId] = useState<number | undefined>(
        undefined
    );
    const [provinceFilterId, setProvinceFilterId] = useState<number | undefined>(
        undefined
    );

    // مودال افزودن/ویرایش
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "edit">("create");
    const [editingItem, setEditingItem] = useState<TableRowBase | null>(null);
    const [modalInitialValues, setModalInitialValues] = useState<FormValues>({});

    // مودال حذف
    const [deleteState, setDeleteState] = useState<DeleteState | null>(null);

    /* ---------- Queries (read) ---------- */

    // پیچیده‌ها
    const legalEntityTypesQuery = useLegalEntityTypes();
    const activityTypesQuery = useActivityTypes();
    const generalActivitiesQuery = useGeneralActivities(activityTypeFilterId);
    const specificActivitiesQuery = useSpecificActivities(
        generalActivityFilterId
    );

    const countriesQuery = useCountries();
    const provincesQuery = useProvinces(countryFilterId);
    const citiesQuery = useCities(provinceFilterId);

    // ساده‌ها
    const vendorCategoriesQuery = useVendorCategories();
    const vendorTitlesQuery = useVendorTitles();
    const vendorTypesQuery = useVendorTypes();
    const addressTypesQuery = useAddressTypes();
    const gendersQuery = useGenders();
    const educationDegreesQuery = useEducationDegrees();
    const staffPositionsQuery = useStaffPositions();
    const agencyTypesQuery = useAgencyTypes();
    const documentTypesQuery = useDocumentTypes();
    const brandsQuery = useBrands();
    const banksQuery = useBanks();

    /* ---------- Mutations ---------- */

    const createActivityType = useCreateActivityType();
    const updateActivityType = useUpdateActivityType();
    const deleteActivityType = useDeleteActivityType();

    const createGeneralActivity = useCreateGeneralActivity();
    const updateGeneralActivity = useUpdateGeneralActivity();
    const deleteGeneralActivity = useDeleteGeneralActivity();

    const createSpecificActivity = useCreateSpecificActivity();
    const updateSpecificActivity = useUpdateSpecificActivity();
    const deleteSpecificActivity = useDeleteSpecificActivity();

    const createCountry = useCreateCountry();
    const updateCountry = useUpdateCountry();
    const deleteCountry = useDeleteCountry();

    const createProvince = useCreateProvince();
    const updateProvince = useUpdateProvince();
    const deleteProvince = useDeleteProvince();

    const createCity = useCreateCity();
    const updateCity = useUpdateCity();
    const deleteCity = useDeleteCity();

    const createLegalEntityType = useCreateLegalEntityType();
    const updateLegalEntityType = useUpdateLegalEntityType();
    const deleteLegalEntityType = useDeleteLegalEntityType();

    const createVendorCategory = useCreateVendorCategory();
    const updateVendorCategory = useUpdateVendorCategory();
    const deleteVendorCategory = useDeleteVendorCategory();

    const createVendorTitle = useCreateVendorTitle();
    const updateVendorTitle = useUpdateVendorTitle();
    const deleteVendorTitle = useDeleteVendorTitle();

    const createVendorType = useCreateVendorType();
    const updateVendorType = useUpdateVendorType();
    const deleteVendorType = useDeleteVendorType();

    const createAddressType = useCreateAddressType();
    const updateAddressType = useUpdateAddressType();
    const deleteAddressType = useDeleteAddressType();

    const createGender = useCreateGender();
    const updateGender = useUpdateGender();
    const deleteGender = useDeleteGender();

    const createEducationDegree = useCreateEducationDegree();
    const updateEducationDegree = useUpdateEducationDegree();
    const deleteEducationDegree = useDeleteEducationDegree();

    const createStaffPosition = useCreateStaffPosition();
    const updateStaffPosition = useUpdateStaffPosition();
    const deleteStaffPosition = useDeleteStaffPosition();

    const createAgencyType = useCreateAgencyType();
    const updateAgencyType = useUpdateAgencyType();
    const deleteAgencyType = useDeleteAgencyType();

    const createDocumentType = useCreateDocumentType();
    const updateDocumentType = useUpdateDocumentType();
    const deleteDocumentType = useDeleteDocumentType();

    const createBrand = useCreateBrand();
    const updateBrand = useUpdateBrand();
    const deleteBrand = useDeleteBrand();

    const createBank = useCreateBank();
    const updateBank = useUpdateBank();
    const deleteBank = useDeleteBank();

    /* ---------- State per section ---------- */

    function getCurrentSection() {
        switch (selectedSectionId) {
            case "legalEntityTypes":
                return {
                    kind: "legalEntityType" as const,
                    items: (legalEntityTypesQuery.data as unknown[]) || [],
                    isLoading: legalEntityTypesQuery.isLoading,
                    isError: legalEntityTypesQuery.isError,
                    createMut: createLegalEntityType,
                    updateMut: updateLegalEntityType,
                    deleteMut: deleteLegalEntityType,
                };
            case "activityTypes":
                return {
                    kind: "activityType" as const,
                    items: (activityTypesQuery.data as unknown[]) || [],
                    isLoading: activityTypesQuery.isLoading,
                    isError: activityTypesQuery.isError,
                    createMut: createActivityType,
                    updateMut: updateActivityType,
                    deleteMut: deleteActivityType,
                };
            case "generalActivities":
                return {
                    kind: "generalActivity" as const,
                    items: (generalActivitiesQuery.data as unknown[]) || [],
                    isLoading: generalActivitiesQuery.isLoading,
                    isError: generalActivitiesQuery.isError,
                    createMut: createGeneralActivity,
                    updateMut: updateGeneralActivity,
                    deleteMut: deleteGeneralActivity,
                };
            case "specificActivities":
                return {
                    kind: "specificActivity" as const,
                    items: (specificActivitiesQuery.data as unknown[]) || [],
                    isLoading: specificActivitiesQuery.isLoading,
                    isError: specificActivitiesQuery.isError,
                    createMut: createSpecificActivity,
                    updateMut: updateSpecificActivity,
                    deleteMut: deleteSpecificActivity,
                };
            case "countries":
                return {
                    kind: "country" as const,
                    items: (countriesQuery.data as unknown[]) || [],
                    isLoading: countriesQuery.isLoading,
                    isError: countriesQuery.isError,
                    createMut: createCountry,
                    updateMut: updateCountry,
                    deleteMut: deleteCountry,
                };
            case "provinces":
                return {
                    kind: "province" as const,
                    items: (provincesQuery.data as unknown[]) || [],
                    isLoading: provincesQuery.isLoading,
                    isError: provincesQuery.isError,
                    createMut: createProvince,
                    updateMut: updateProvince,
                    deleteMut: deleteProvince,
                };
            case "cities":
                return {
                    kind: "city" as const,
                    items: (citiesQuery.data as unknown[]) || [],
                    isLoading: citiesQuery.isLoading,
                    isError: citiesQuery.isError,
                    createMut: createCity,
                    updateMut: updateCity,
                    deleteMut: deleteCity,
                };
            case "vendorCategories":
                return {
                    kind: "simple" as const,
                    items: (vendorCategoriesQuery.data as unknown[]) || [],
                    isLoading: vendorCategoriesQuery.isLoading,
                    isError: vendorCategoriesQuery.isError,
                    createMut: createVendorCategory,
                    updateMut: updateVendorCategory,
                    deleteMut: deleteVendorCategory,
                };
            case "vendorTitles":
                return {
                    kind: "simple" as const,
                    items: (vendorTitlesQuery.data as unknown[]) || [],
                    isLoading: vendorTitlesQuery.isLoading,
                    isError: vendorTitlesQuery.isError,
                    createMut: createVendorTitle,
                    updateMut: updateVendorTitle,
                    deleteMut: deleteVendorTitle,
                };
            case "vendorTypes":
                return {
                    kind: "simple" as const,
                    items: (vendorTypesQuery.data as unknown[]) || [],
                    isLoading: vendorTypesQuery.isLoading,
                    isError: vendorTypesQuery.isError,
                    createMut: createVendorType,
                    updateMut: updateVendorType,
                    deleteMut: deleteVendorType,
                };
            case "addressTypes":
                return {
                    kind: "simple" as const,
                    items: (addressTypesQuery.data as unknown[]) || [],
                    isLoading: addressTypesQuery.isLoading,
                    isError: addressTypesQuery.isError,
                    createMut: createAddressType,
                    updateMut: updateAddressType,
                    deleteMut: deleteAddressType,
                };
            case "genders":
                return {
                    kind: "simple" as const,
                    items: (gendersQuery.data as unknown[]) || [],
                    isLoading: gendersQuery.isLoading,
                    isError: gendersQuery.isError,
                    createMut: createGender,
                    updateMut: updateGender,
                    deleteMut: deleteGender,
                };
            case "educationDegrees":
                return {
                    kind: "simple" as const,
                    items: (educationDegreesQuery.data as unknown[]) || [],
                    isLoading: educationDegreesQuery.isLoading,
                    isError: educationDegreesQuery.isError,
                    createMut: createEducationDegree,
                    updateMut: updateEducationDegree,
                    deleteMut: deleteEducationDegree,
                };
            case "staffPositions":
                return {
                    kind: "simple" as const,
                    items: (staffPositionsQuery.data as unknown[]) || [],
                    isLoading: staffPositionsQuery.isLoading,
                    isError: staffPositionsQuery.isError,
                    createMut: createStaffPosition,
                    updateMut: updateStaffPosition,
                    deleteMut: deleteStaffPosition,
                };
            case "agencyTypes":
                return {
                    kind: "simple" as const,
                    items: (agencyTypesQuery.data as unknown[]) || [],
                    isLoading: agencyTypesQuery.isLoading,
                    isError: agencyTypesQuery.isError,
                    createMut: createAgencyType,
                    updateMut: updateAgencyType,
                    deleteMut: deleteAgencyType,
                };
            case "documentTypes":
                return {
                    kind: "simple" as const,
                    items: (documentTypesQuery.data as unknown[]) || [],
                    isLoading: documentTypesQuery.isLoading,
                    isError: documentTypesQuery.isError,
                    createMut: createDocumentType,
                    updateMut: updateDocumentType,
                    deleteMut: deleteDocumentType,
                };
            case "brands":
                return {
                    kind: "simple" as const,
                    items: (brandsQuery.data as unknown[]) || [],
                    isLoading: brandsQuery.isLoading,
                    isError: brandsQuery.isError,
                    createMut: createBrand,
                    updateMut: updateBrand,
                    deleteMut: deleteBrand,
                };
            case "banks":
                return {
                    kind: "simple" as const,
                    items: (banksQuery.data as unknown[]) || [],
                    isLoading: banksQuery.isLoading,
                    isError: banksQuery.isError,
                    createMut: createBank,
                    updateMut: updateBank,
                    deleteMut: deleteBank,
                };
            default:
                return {
                    kind: "simple" as const,
                    items: [] as unknown[],
                    isLoading: false,
                    isError: false,
                    createMut: createVendorCategory,
                    updateMut: updateVendorCategory,
                    deleteMut: deleteVendorCategory,
                };
        }
    }

    const current = getCurrentSection();
    const items = current.items as TableRowBase[];

    // آیا برای نمایش نیاز به انتخاب والد هست؟
    const { parentMissingMessage, parentMissing } = useMemo(() => {
        let msg: string | null = null;
        let missing = false;

        if (selectedSectionId === "generalActivities" && !activityTypeFilterId) {
            missing = true;
            msg = t("filters.selectActivityType");
        }

        if (selectedSectionId === "specificActivities") {
            if (!activityTypeFilterId) {
                missing = true;
                msg = t("filters.selectActivityType");
            } else if (!generalActivityFilterId) {
                missing = true;
                msg = t("filters.selectGeneralActivity");
            }
        }

        if (selectedSectionId === "provinces" && !countryFilterId) {
            missing = true;
            msg = t("filters.selectCountry");
        }

        if (selectedSectionId === "cities") {
            if (!countryFilterId) {
                missing = true;
                msg = t("filters.selectCountry");
            } else if (!provinceFilterId) {
                missing = true;
                msg = t("filters.selectProvince");
            }
        }

        return { parentMissingMessage: msg, parentMissing: missing };
    }, [
        selectedSectionId,
        activityTypeFilterId,
        generalActivityFilterId,
        countryFilterId,
        provinceFilterId,
        t,
    ]);

    /* ---------- Handlers ---------- */

    const handleSectionClick = (id: SectionId) => {
        setSelectedSectionId(id);
        setModalOpen(false);
        setEditingItem(null);
        setDeleteState(null);
    };

    const handleAddClick = () => {
        setModalMode("create");
        setEditingItem(null);

        const init: FormValues = {};

        if (selectedSectionId === "generalActivities" && activityTypeFilterId) {
            init["activity_type_id"] = activityTypeFilterId;
        }
        if (
            selectedSectionId === "specificActivities" &&
            generalActivityFilterId
        ) {
            init["general_activity_id"] = generalActivityFilterId;
        }
        if (selectedSectionId === "provinces" && countryFilterId) {
            init["country_id"] = countryFilterId;
        }
        if (selectedSectionId === "cities" && provinceFilterId) {
            init["province_id"] = provinceFilterId;
        }

        setModalInitialValues(init);
        setModalOpen(true);
    };

    const handleEditClick = (record: TableRowBase) => {
        setModalMode("edit");
        setEditingItem(record);
        setModalInitialValues(record as FormValues);
        setModalOpen(true);
    };

    const handleModalCancel = () => {
        setModalOpen(false);
        setEditingItem(null);
    };

    const handleModalSubmit = (values: FormValues) => {
        switch (current.kind) {
            case "legalEntityType": {
                const body: LegalEntityTypePayload = {
                    title: values.title as string,
                    en_title: values.en_title as string,
                    is_legal_entity: Boolean(values.is_legal_entity),
                    is_domestic: Boolean(values.is_domestic),
                    is_store: Boolean(values.is_store),
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "activityType": {
                const body: ActivityTypePayload = {
                    title: values.title as string,
                    en_title: values.en_title as string,
                    is_brand_required: Boolean(values.is_brand_required),
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "generalActivity": {
                const body: GeneralActivityPayload = {
                    title: values.title as string,
                    en_title: values.en_title as string,
                    activity_type_id:
                        (values.activity_type_id as number | undefined) ??
                        activityTypeFilterId!,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "specificActivity": {
                const body: SpecificActivityPayload = {
                    title: values.title as string,
                    en_title: values.en_title as string,
                    general_activity_id:
                        (values.general_activity_id as number | undefined) ??
                        generalActivityFilterId!,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "country": {
                const body: CountryPayload = {
                    code: values.code as string,
                    name: values.name as string,
                    full_name: values.full_name as string,
                    en_full_name: values.en_full_name as string,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "province": {
                const body: ProvincePayload = {
                    code: values.code as string,
                    name: values.name as string,
                    full_name: values.full_name as string,
                    en_full_name: values.en_full_name as string,
                    country_id:
                        (values.country_id as number | undefined) ??
                        countryFilterId!,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "city": {
                const body: CityPayload = {
                    code: values.code as string,
                    name: values.name as string,
                    full_name: values.full_name as string,
                    en_full_name: values.en_full_name as string,
                    province_id:
                        (values.province_id as number | undefined) ??
                        provinceFilterId!,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
            case "simple": {
                const body: SimpleLookupPayload = {
                    title: values.title as string,
                    en_title: values.en_title as string,
                };
                if (modalMode === "create") {
                    current.createMut.mutate(body, {
                        onSuccess: () => {
                            toastSuccess(t("toast.createSuccess"));
                            setModalOpen(false);
                        },
                    });
                } else if (editingItem) {
                    current.updateMut.mutate(
                        { id: editingItem.id, body },
                        {
                            onSuccess: () => {
                                toastSuccess(t("toast.editSuccess"));
                                setModalOpen(false);
                                setEditingItem(null);
                            },
                        }
                    );
                }
                break;
            }
        }
    };

    const handleConfirmDelete = () => {
        if (!deleteState) return;
        const { id } = deleteState;
        const section = getCurrentSection(); // جدیدترین state

        section.deleteMut.mutate(id, {
            onSuccess: () => {
                toastSuccess(t("delete.success"));
                setDeleteState(null);
            },
        });
    };

    const createOrUpdateLoading =
        current.createMut.isPending || current.updateMut.isPending;

    /* ---------- Columns ---------- */

    let columns: ColumnsType<TableRowBase> = [];

    const actionsCol: ColumnsType<TableRowBase>[number] = {
        title: t("table.columns.actions"),
        key: "actions",
        width: 120,
        render: (_: unknown, record) => (
            <div
                className={clsx(
                    "flex items-center gap-2",
                    isRtl ? "justify-start" : "justify-end"
                )}
            >
                <ButtonIconEdit onClick={() => handleEditClick(record)} />
                <ButtonIconDelete
                    onClick={() =>
                        setDeleteState({ id: record.id, sectionId: selectedSectionId })
                    }
                    loading={
                        current.deleteMut.isPending &&
                        deleteState?.sectionId === selectedSectionId &&
                        deleteState?.id === record.id
                    }
                />
            </div>
        ),
    };

    // ستون‌ها
    switch (current.kind) {
        case "legalEntityType":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.titleFa"), dataIndex: "title" },
                { title: t("table.columns.titleEn"), dataIndex: "en_title" },
                {
                    title: t("table.columns.isLegalEntity"),
                    dataIndex: "is_legal_entity",
                    render: (v: boolean) => (v ? t("common.yes") : t("common.no")),
                },
                {
                    title: t("table.columns.isDomestic"),
                    dataIndex: "is_domestic",
                    render: (v: boolean) => (v ? t("common.yes") : t("common.no")),
                },
                {
                    title: t("table.columns.isStore"),
                    dataIndex: "is_store",
                    render: (v: boolean) => (v ? t("common.yes") : t("common.no")),
                },
                actionsCol,
            ];
            break;
        case "activityType":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.titleFa"), dataIndex: "title" },
                { title: t("table.columns.titleEn"), dataIndex: "en_title" },
                {
                    title: t("table.columns.isBrandRequired"),
                    dataIndex: "is_brand_required",
                    render: (v: boolean) => (v ? t("common.yes") : t("common.no")),
                },
                actionsCol,
            ];
            break;
        case "generalActivity":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.titleFa"), dataIndex: "title" },
                { title: t("table.columns.titleEn"), dataIndex: "en_title" },
                {
                    title: t("table.columns.activityType"),
                    dataIndex: "activity_type_id",
                    render: (id: number) => {
                        const at = activityTypesQuery.data?.find((a) => a.id === id);
                        return at ? at.title : id;
                    },
                },
                actionsCol,
            ];
            break;
        case "specificActivity":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.titleFa"), dataIndex: "title" },
                { title: t("table.columns.titleEn"), dataIndex: "en_title" },
                {
                    title: t("table.columns.generalActivity"),
                    dataIndex: "general_activity_id",
                    render: (id: number) => {
                        const ga = generalActivitiesQuery.data?.find((g) => g.id === id);
                        return ga ? ga.title : id;
                    },
                },
                actionsCol,
            ];
            break;
        case "country":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.code"), dataIndex: "code", width: 100 },
                { title: t("table.columns.nameFa"), dataIndex: "name" },
                { title: t("table.columns.fullNameFa"), dataIndex: "full_name" },
                { title: t("table.columns.fullNameEn"), dataIndex: "en_full_name" },
                actionsCol,
            ];
            break;
        case "province":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.code"), dataIndex: "code", width: 100 },
                { title: t("table.columns.nameFa"), dataIndex: "name" },
                { title: t("table.columns.fullNameFa"), dataIndex: "full_name" },
                { title: t("table.columns.fullNameEn"), dataIndex: "en_full_name" },
                {
                    title: t("table.columns.country"),
                    dataIndex: "country_id",
                    render: (id: number) =>
                        countriesQuery.data?.find((c) => c.id === id)?.name ?? id,
                },
                actionsCol,
            ];
            break;
        case "city":
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.code"), dataIndex: "code", width: 100 },
                { title: t("table.columns.nameFa"), dataIndex: "name" },
                { title: t("table.columns.fullNameFa"), dataIndex: "full_name" },
                { title: t("table.columns.fullNameEn"), dataIndex: "en_full_name" },
                {
                    title: t("table.columns.province"),
                    dataIndex: "province_id",
                    render: (id: number) =>
                        provincesQuery.data?.find((p) => p.id === id)?.name ?? id,
                },
                actionsCol,
            ];
            break;
        case "simple":
        default:
            columns = [
                { title: t("table.columns.id"), dataIndex: "id", width: 80 },
                { title: t("table.columns.titleFa"), dataIndex: "title" },
                { title: t("table.columns.titleEn"), dataIndex: "en_title" },
                actionsCol,
            ];
            break;
    }

    const sectionLabel =
        t(
            SECTION_CONFIG.find((s) => s.id === selectedSectionId)?.labelKey ||
            "sidebar.unknown"
        );

    /* ---------- فیلترهای بالای جدول ---------- */

    const renderFilters = () => {
        switch (selectedSectionId) {
            case "generalActivities":
                return (
                    <div className="flex flex-wrap gap-2 mb-3">
                        <Select
                            value={activityTypeFilterId}
                            onChange={(v) => {
                                setActivityTypeFilterId(v);
                                setGeneralActivityFilterId(undefined);
                            }}
                            allowClear
                            placeholder={t("filters.activityTypePlaceholder")}
                            className="min-w-[200px]"
                            options={
                                activityTypesQuery.data?.map((a) => ({
                                    value: a.id,
                                    label: a.title,
                                })) ?? []
                            }
                        />
                    </div>
                );
            case "specificActivities":
                return (
                    <div className="flex flex-wrap gap-2 mb-3">
                        <Select
                            value={activityTypeFilterId}
                            onChange={(v) => {
                                setActivityTypeFilterId(v);
                                setGeneralActivityFilterId(undefined);
                            }}
                            allowClear
                            placeholder={t("filters.activityTypePlaceholder")}
                            className="min-w-[200px]"
                            options={
                                activityTypesQuery.data?.map((a) => ({
                                    value: a.id,
                                    label: a.title,
                                })) ?? []
                            }
                        />
                        <Select
                            value={generalActivityFilterId}
                            onChange={(v) => setGeneralActivityFilterId(v)}
                            allowClear
                            placeholder={t("filters.generalActivityPlaceholder")}
                            className="min-w-[200px]"
                            disabled={!activityTypeFilterId}
                            options={
                                generalActivitiesQuery.data?.map((g) => ({
                                    value: g.id,
                                    label: g.title,
                                })) ?? []
                            }
                        />
                    </div>
                );
            case "provinces":
                return (
                    <div className="flex flex-wrap gap-2 mb-3">
                        <Select
                            value={countryFilterId}
                            onChange={(v) => {
                                setCountryFilterId(v);
                                setProvinceFilterId(undefined);
                            }}
                            allowClear
                            placeholder={t("filters.countryPlaceholder")}
                            className="min-w-[200px]"
                            options={
                                countriesQuery.data?.map((c) => ({
                                    value: c.id,
                                    label: c.name,
                                })) ?? []
                            }
                        />
                    </div>
                );
            case "cities":
                return (
                    <div className="flex flex-wrap gap-2 mb-3">
                        <Select
                            value={countryFilterId}
                            onChange={(v) => {
                                setCountryFilterId(v);
                                setProvinceFilterId(undefined);
                            }}
                            allowClear
                            placeholder={t("filters.countryPlaceholder")}
                            className="min-w-[200px]"
                            options={
                                countriesQuery.data?.map((c) => ({
                                    value: c.id,
                                    label: c.name,
                                })) ?? []
                            }
                        />
                        <Select
                            value={provinceFilterId}
                            onChange={(v) => setProvinceFilterId(v)}
                            allowClear
                            disabled={!countryFilterId}
                            placeholder={t("filters.provincePlaceholder")}
                            className="min-w-[200px]"
                            options={
                                provincesQuery.data?.map((p) => ({
                                    value: p.id,
                                    label: p.name,
                                })) ?? []
                            }
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    /* ---------- Render ---------- */

    return (
        <div
            dir={isRtl ? "rtl" : "ltr"}
            className={clsx(
                "w-full flex flex-col md:flex-row gap-4 text-sm",
                isRtl ? "text-right" : "text-left"
            )}
        >
            {/* Left: sections list */}
            <LookupSectionList
                selectedSectionId={selectedSectionId}
                onSelect={handleSectionClick}
                t={t}
                sections={SECTION_CONFIG}
            />

            {/* Right: table & actions */}
            <LookupTableCard
                sectionLabel={sectionLabel}
                items={items}
                columns={columns}
                t={t}
                parentMissing={parentMissing}
                parentMissingMessage={parentMissingMessage}
                isLoading={current.isLoading}
                isError={current.isError}
                renderFilters={renderFilters}
                onAddClick={handleAddClick}
            />

            {/* Add/Edit Modal */}
            <LookupEditModal
                open={modalOpen}
                mode={modalMode}
                sectionId={selectedSectionId}
                t={t}
                initialValues={modalInitialValues}
                onCancel={handleModalCancel}
                onSubmit={handleModalSubmit}
                loading={createOrUpdateLoading}
                activityTypes={activityTypesQuery.data ?? []}
                generalActivities={generalActivitiesQuery.data ?? []}
                countries={countriesQuery.data ?? []}
                provinces={provincesQuery.data ?? []}
            />

            {/* Delete confirm modal */}
            <ConfirmDeleteModal
                open={!!deleteState}
                title={t("delete.title")}
                content={t("delete.content")}
                onCancel={() => setDeleteState(null)}
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
}

/* -------------------------------------------------- */
/* Small icon button components                       */
/* -------------------------------------------------- */

interface ButtonIconProps {
    onClick: () => void;
    loading?: boolean;
}

function ButtonIconEdit({ onClick }: ButtonIconProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="text-xs text-blue-500 hover:text-blue-600"
        >
            <FaPen />
        </button>
    );
}

function ButtonIconDelete({ onClick, loading }: ButtonIconProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="text-xs text-red-500 hover:text-red-600 disabled:opacity-60"
            disabled={loading}
        >
            {loading ? (
                <span className="animate-pulse">...</span>
            ) : (
                <FaTrashCan />
            )}
        </button>
    );
}
