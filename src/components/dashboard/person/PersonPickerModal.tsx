"use client";

import React, { useMemo, useState, useCallback } from "react";
import {
    Alert,
    Button,
    Divider,
    Input,
    Modal,
    Select,
    Typography,
} from "antd";
import { Controller, FieldError, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { ObjectSchema } from "yup";
import * as yup from "yup";
import { useLocale, useTranslations } from "next-intl";
import dayjs, { Dayjs } from "dayjs";

import { useSearchPerson, useCreatePerson } from "@/hooks/persons/usePersons";
import { useEducationDegrees, useGenders } from "@/hooks/lookup/useLookup";
import {
    PersonSearchRequest,
    PersonSearchResponse,
    PersonCreatePayload,
    LookupItem,
} from "@/types/types";
import { E164_REGEX, isValidIranNationalId } from "@/utils/validators";
import LocaleAwareDatePicker from "@/components/LocaleAwareDatePicker";

/* ---------------- Helpers ---------------- */
const getStatus = (e?: FieldError) => (e ? "error" : "");

export type PersonMini = {
    id: number;
    first_name: string;
    last_name: string;
    national_id?: string | null;
    passport_number?: string | null;
    mobile_number: string;
    email: string;
    gender?: LookupItem | null;
    education_degree?: LookupItem | null;
};

type VendorLike = {
    legal_entity_type?: { id?: number | null } | null;
};

type Props = {
    open: boolean;
    onClose: () => void;
    vendor?: VendorLike | null;
    onPersonSelected: (person: PersonMini) => void;
};
type ApiErrorResponse = {
    response?: {
        status?: number;
        data?: unknown;
    };
};

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === "object" && v !== null;
}

/* --------- axios-like API error extractor --------- */
function extractApiError(err: unknown): {
    status?: number;
    code?: string;
    fa?: string;
    en?: string;
} {
    const e = err as ApiErrorResponse;
    const status = e?.response?.status;
    const data = e?.response?.data;

    let detail: unknown = data;
    if (isRecord(data) && "detail" in data) {
        const d = (data as Record<string, unknown>).detail;
        detail = d ?? data;
    }

    if (isRecord(detail)) {
        const code = typeof detail.code === "string" ? detail.code : undefined;
        const fa =
            typeof detail.fa === "string"
                ? detail.fa
                : typeof detail.message === "string"
                    ? detail.message
                    : undefined;
        const en = typeof detail.en === "string" ? detail.en : undefined;

        return { status, code, fa, en };
    }

    return { status };
}

/* ---------------- Form Types ---------------- */
interface SearchForm {
    national_id?: string;
    passport_number?: string;
    mobile_number: string;
}

interface CreateForm {
    first_name: string;
    last_name: string;
    national_id?: string;
    passport_number?: string;
    mobile_number: string;
    email: string;
    birth_date: Dayjs | null;
    education_degree_id?: number;
    gender_id?: number;
}

/* Helper: تبدیل پاسخ بک‌اند به PersonMini */
function toPersonMini(p: PersonSearchResponse): PersonMini {
    return {
        id: p.id,
        first_name: p.first_name,
        last_name: p.last_name,
        national_id: p.national_id ?? null,
        passport_number: p.passport_number ?? null,
        mobile_number: p.mobile_number,
        email: p.email,
        gender: p.gender ?? null,
        education_degree: p.education_degree ?? null,
    };
}

/* ---------------- Component ---------------- */
export default function PersonPickerModal({
                                              open,
                                              onClose,
                                              vendor,
                                              onPersonSelected,
                                          }: Props) {
    const t = useTranslations("personPicker");
    const locale = useLocale() as "fa" | "en";
    const isRtl = locale === "fa";

    const legalEntityTypeId = vendor?.legal_entity_type?.id ?? null;
    const isDomestic = !(legalEntityTypeId === 1 || legalEntityTypeId === 2);

    /* ---------- Lookup ---------- */
    const { data: degrees = [], isLoading: degLoading } = useEducationDegrees();
    const { data: genders = [], isLoading: genLoading } = useGenders();

    /* ---------- Mutations ---------- */
    const searchMut = useSearchPerson();
    const createMut = useCreatePerson();

    /* ---------- UI State ---------- */
    const [foundPerson, setFoundPerson] = useState<PersonSearchResponse | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [apiError, setApiError] = useState<{
        code?: string;
        fa?: string;
        en?: string;
        status?: number;
    } | null>(null);
    const [formDisabled, setFormDisabled] = useState(false);

    /* ---------- Search form ---------- */
    const searchSchema: ObjectSchema<SearchForm> = useMemo(
        () =>
            yup
                .object({
                    national_id: yup
                        .string()
                        .transform((v) => (v ?? "").trim())
                        .test("nat-req", t("validation.nationalOrIgnore"), (v) =>
                            isDomestic ? !!v : true
                        )
                        .test("iran-id", t("validation.nationalIdDigits"), (v) =>
                            isDomestic ? !!v && isValidIranNationalId(v) : true
                        ),
                    passport_number: yup
                        .string()
                        .transform((v) => (v ?? "").trim())
                        .test("pass-req", t("validation.passportOrIgnore"), (v) =>
                            !isDomestic ? !!v : true
                        ),
                    mobile_number: yup
                        .string()
                        .required(t("validation.mobileRequired"))
                        .matches(E164_REGEX, t("validation.mobileInvalid")),
                })
                .required(),
        [t, isDomestic]
    );

    const {
        handleSubmit: handleSearchSubmit,
        control: searchControl,
        formState: { errors: searchErrors },
        reset: resetSearch,
        watch: watchSearch,
    } = useForm<SearchForm>({
        resolver: yupResolver(searchSchema),
        defaultValues: {
            national_id: "",
            passport_number: "",
            mobile_number: "",
        },
    });

    const watchedNational = watchSearch("national_id");
    const watchedPassport = watchSearch("passport_number");

    /* ---------- Create form ---------- */
    const createSchema: ObjectSchema<CreateForm> = useMemo(
        () =>
            yup
                .object({
                    first_name: yup.string().required(t("validation.firstNameRequired")),
                    last_name: yup.string().required(t("validation.lastNameRequired")),
                    national_id: yup
                        .string()
                        .transform((v) => (v ?? "").trim())
                        .test("nat-opt", t("validation.nationalIdDigits"), (v) =>
                            isDomestic ? !!v && isValidIranNationalId(v) : true
                        )
                        .when([], {
                            is: () => isDomestic,
                            then: (s) => s.required(t("validation.nationalIdRequired")),
                            otherwise: (s) => s.optional(),
                        }),
                    passport_number: yup
                        .string()
                        .transform((v) => (v ?? "").trim())
                        .when([], {
                            is: () => !isDomestic,
                            then: (s) => s.required(t("validation.passportRequired")),
                            otherwise: (s) => s.optional(),
                        }),
                    mobile_number: yup
                        .string()
                        .required(t("validation.mobileRequired"))
                        .matches(E164_REGEX, t("validation.mobileInvalid")),
                    email: yup
                        .string()
                        .email(t("validation.emailInvalid"))
                        .required(t("validation.emailRequired")),
                    birth_date: yup
                        .mixed<Dayjs>()
                        .required(t("validation.birthRequired"))
                        .test("is-dayjs", t("validation.birthRequired"), (v) => dayjs.isDayjs(v)),
                    education_degree_id: yup.number().required(t("validation.educationDegreeRequired")),
                    gender_id: yup.number().required(t("validation.genderRequired")),
                })
                .required(),
        [t, isDomestic]
    );

    const {
        handleSubmit: handleCreateSubmit,
        control: createControl,
        formState: { errors: createErrors },
        reset: resetCreate,
    } = useForm<CreateForm>({
        resolver: yupResolver(createSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            national_id: isDomestic ? "" : undefined,
            passport_number: !isDomestic ? "" : undefined,
            mobile_number: "",
            email: "",
            birth_date: null,
            education_degree_id: undefined,
            gender_id: undefined,
        },
    });

    // ریست کامل فرم ساخت با مقدارهای خالی
    const clearCreateForm = useCallback(
        () =>
            resetCreate({
                first_name: "",
                last_name: "",
                national_id: isDomestic ? "" : undefined,
                passport_number: !isDomestic ? "" : undefined,
                mobile_number: "",
                email: "",
                birth_date: null,
                education_degree_id: undefined,
                gender_id: undefined,
            }),
        [resetCreate, isDomestic]
    );

    // --- ریست سراسری: استیت‌ها + هر دو فرم ---
    const resetAll = useCallback(() => {
        setApiError(null);
        setFoundPerson(null);
        setNotFound(false);
        setFormDisabled(false);
        resetSearch();      // پاک کردن فرم جستجو
        clearCreateForm();  // پاک کردن فرم ساخت
    }, [resetSearch, clearCreateForm]);

    /* ---------- Search submit ---------- */
    const onSearch = (data: SearchForm) => {
        setApiError(null);
        setFoundPerson(null);
        setNotFound(false);
        setFormDisabled(false);

        const body: PersonSearchRequest = isDomestic
            ? { national_id: (data.national_id ?? "").trim(), mobile_number: data.mobile_number }
            : { passport_number: (data.passport_number ?? "").trim(), mobile_number: data.mobile_number };

        searchMut.mutate(body, {
            onSuccess: (res) => {
                setFoundPerson(res);
                setFormDisabled(true);

                // پر کردن فرم ساخت با اطلاعات شخص پیدا شده
                resetCreate({
                    first_name: res.first_name ?? "",
                    last_name: res.last_name ?? "",
                    national_id: isDomestic ? (res.national_id ?? "") : "",
                    passport_number: !isDomestic ? (res.passport_number ?? "") : "",
                    mobile_number: res.mobile_number ?? "",
                    email: res.email ?? "",
                    birth_date: res.birth_date ? dayjs(res.birth_date) : null,
                    education_degree_id: res.education_degree?.id,
                    gender_id: res.gender?.id,
                });
            },
            onError: (err) => {
                const e = extractApiError(err);
                setApiError(e);
                // اگر 404 بود یعنی شخصی پیدا نشد
                if (e.status === 404) {
                    setNotFound(true);
                    setFoundPerson(null);
                    setFormDisabled(false);
                    // فرم را با ورودی‌های جستجو تا جای ممکن پر کن
                    resetCreate((prev) => ({
                        ...prev,
                        national_id: isDomestic ? (watchedNational ?? "") : "",
                        passport_number: !isDomestic ? (watchedPassport ?? "") : "",
                    }));
                } else {
                    setNotFound(false);
                }
            },
        });
    };

    /* ---------- Create submit ---------- */
    const onCreate = (data: CreateForm) => {
        const payload: PersonCreatePayload = {
            first_name: data.first_name,
            last_name: data.last_name,
            national_id: isDomestic ? data.national_id : undefined,
            passport_number: !isDomestic ? data.passport_number : undefined,
            mobile_number: data.mobile_number,
            email: data.email,
            // «قفل پروفایل» حذف شد؛ مقدار دیفالت false
            is_profile_locked: false,
            birth_date: data.birth_date!.toISOString(),
            education_degree_id: data.education_degree_id!,
            gender_id: data.gender_id!,
        };

        createMut.mutate(payload, {
            onSuccess: (res) => {
                const mini = toPersonMini(res as unknown as PersonSearchResponse);
                onPersonSelected(mini);
                // ریست کامل قبل از بستن مودال
                resetAll();
                onClose();
            },
            onError: (err) => setApiError(extractApiError(err)),
        });
    };

    /* ---------- Bottom main action ---------- */
    const handleBottomAction = () => {
        if (foundPerson) {
            // انتخاب شخص موجود
            onPersonSelected(toPersonMini(foundPerson));
            resetAll();  // ریست همه‌چیز
            onClose();
        } else {
            // ارسال ساخت شخص جدید
            handleCreateSubmit(onCreate)();
        }
    };

    /* ---------- Render ---------- */
    return (
        <Modal
            open={open}
            onCancel={() => {
                // هر زمان مودال بسته شد (با ضربدر یا بیرون)، همه‌چیز ریست شود
                resetAll();
                onClose();
            }}
            footer={null}
            width={720}
            destroyOnClose
            styles={{ body: { direction: isRtl ? "rtl" : "ltr" } }}
            title={t("title")}
        >
            <div className="space-y-4">
                {/* Search Section */}
                <Typography.Title level={5} style={{ marginTop: 0 }}>
                    {t("search.title")}
                </Typography.Title>

                {apiError && apiError.status !== 404 && (
                    <Alert
                        type="error"
                        showIcon
                        className="!mb-2"
                        message={apiError.fa || apiError.en || t("errors.unknown")}
                        description={
                            apiError.code ? (
                                <span className="text-xs">
                  {t("errors.code")}: {apiError.code}
                </span>
                            ) : undefined
                        }
                    />
                )}

                {notFound && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-2"
                        message={t("result.empty")} /* متن: «شخصی با این مشخصات یافت نشد» */
                    />
                )}

                <form
                    onSubmit={handleSearchSubmit(onSearch)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3"
                >
                    {/* National ID or Passport */}
                    <div className="col-span-1">
                        <label className="block mb-1">
                            {isDomestic ? t("fields.nationalId") : t("fields.passportNumber")}
                        </label>
                        <Controller
                            name={isDomestic ? "national_id" : "passport_number"}
                            control={searchControl}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    status={getStatus(
                                        isDomestic ? searchErrors.national_id : searchErrors.passport_number
                                    )}
                                />
                            )}
                        />
                        {isDomestic && searchErrors.national_id && (
                            <span className="text-xs text-red-500">{searchErrors.national_id.message}</span>
                        )}
                        {!isDomestic && searchErrors.passport_number && (
                            <span className="text-xs text-red-500">{searchErrors.passport_number.message}</span>
                        )}
                    </div>

                    {/* Mobile */}
                    <div className="col-span-1">
                        <label className="block mb-1">{t("fields.mobile")}</label>
                        <Controller
                            name="mobile_number"
                            control={searchControl}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(searchErrors.mobile_number)} />
                            )}
                        />
                        {searchErrors.mobile_number && (
                            <span className="text-xs text-red-500">{searchErrors.mobile_number.message}</span>
                        )}
                    </div>

                    <div className="col-span-1 md:col-span-2 flex justify-end gap-2">
                        <Button
                            htmlType="button"
                            onClick={resetAll} // ریست واقعی همه‌چیز
                        >
                            {t("actions.reset")}
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            className="!bg-main-green"
                            loading={searchMut.isPending}
                        >
                            {t("actions.search")}
                        </Button>
                    </div>
                </form>

                <Divider className="!my-2" />

                {/* Create / View Form (always visible; disabled when found) */}
                <Typography.Title level={5} className="!mt-0">
                    {t("create.title")}
                </Typography.Title>

                <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={(e) => e.preventDefault()}>
                    {/* First / Last */}
                    <div>
                        <label className="block mb-1">{t("fields.firstName")}</label>
                        <Controller
                            name="first_name"
                            control={createControl}
                            render={({ field }) => (
                                <Input {...field} disabled={formDisabled} status={getStatus(createErrors.first_name)} />
                            )}
                        />
                        {createErrors.first_name && (
                            <span className="text-xs text-red-500">{createErrors.first_name.message}</span>
                        )}
                    </div>
                    <div>
                        <label className="block mb-1">{t("fields.lastName")}</label>
                        <Controller
                            name="last_name"
                            control={createControl}
                            render={({ field }) => (
                                <Input {...field} disabled={formDisabled} status={getStatus(createErrors.last_name)} />
                            )}
                        />
                        {createErrors.last_name && (
                            <span className="text-xs text-red-500">{createErrors.last_name.message}</span>
                        )}
                    </div>

                    {/* National / Passport */}
                    {isDomestic ? (
                        <div>
                            <label className="block mb-1">{t("fields.nationalId")}</label>
                            <Controller
                                name="national_id"
                                control={createControl}
                                render={({ field }) => (
                                    <Input {...field} disabled={formDisabled} status={getStatus(createErrors.national_id)} />
                                )}
                            />
                            {createErrors.national_id && (
                                <span className="text-xs text-red-500">{createErrors.national_id.message}</span>
                            )}
                        </div>
                    ) : (
                        <div>
                            <label className="block mb-1">{t("fields.passportNumber")}</label>
                            <Controller
                                name="passport_number"
                                control={createControl}
                                render={({ field }) => (
                                    <Input {...field} disabled={formDisabled} status={getStatus(createErrors.passport_number)} />
                                )}
                            />
                            {createErrors.passport_number && (
                                <span className="text-xs text-red-500">{createErrors.passport_number.message}</span>
                            )}
                        </div>
                    )}

                    {/* Mobile / Email */}
                    <div>
                        <label className="block mb-1">{t("fields.mobile")}</label>
                        <Controller
                            name="mobile_number"
                            control={createControl}
                            render={({ field }) => (
                                <Input {...field} disabled={formDisabled} status={getStatus(createErrors.mobile_number)} />
                            )}
                        />
                        {createErrors.mobile_number && (
                            <span className="text-xs text-red-500">{createErrors.mobile_number.message}</span>
                        )}
                    </div>
                    <div>
                        <label className="block mb-1">{t("fields.email")}</label>
                        <Controller
                            name="email"
                            control={createControl}
                            render={({ field }) => (
                                <Input {...field} disabled={formDisabled} status={getStatus(createErrors.email)} />
                            )}
                        />
                        {createErrors.email && (
                            <span className="text-xs text-red-500">{createErrors.email.message}</span>
                        )}
                    </div>

                    {/* Birth date */}
                    <div>
                        <label className="block mb-1">{t("fields.birthDateIso")}</label>
                        <Controller
                            name="birth_date"
                            control={createControl}
                            render={({ field, fieldState }) => (
                                <>
                                    <LocaleAwareDatePicker
                                        value={field.value}
                                        onChange={(d) => field.onChange(d)}
                                        status={fieldState.error ? "error" : undefined}
                                        disabled={formDisabled}
                                    />
                                    {fieldState.error && (
                                        <span className="text-xs text-red-500">{fieldState.error.message}</span>
                                    )}
                                </>
                            )}
                        />
                    </div>

                    {/* Degree / Gender */}
                    <div>
                        <label className="block mb-1">{t("fields.educationDegree")}</label>
                        <Controller
                            name="education_degree_id"
                            control={createControl}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={degLoading}
                                    placeholder={t("placeholder.select")}
                                    options={(degrees as LookupItem[]).map((d) => ({
                                        value: d.id,
                                        label: locale === "fa" ? d.title : d.en_title,
                                    }))}
                                    status={getStatus(createErrors.education_degree_id)}
                                    onChange={(v) => field.onChange(v ?? undefined)}
                                    disabled={formDisabled}
                                />
                            )}
                        />
                        {createErrors.education_degree_id && (
                            <span className="text-xs text-red-500">
                {createErrors.education_degree_id.message}
              </span>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1">{t("fields.gender")}</label>
                        <Controller
                            name="gender_id"
                            control={createControl}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    className="w-full"
                                    loading={genLoading}
                                    placeholder={t("placeholder.select")}
                                    options={(genders as LookupItem[]).map((g) => ({
                                        value: g.id,
                                        label: locale === "fa" ? g.title : g.en_title,
                                    }))}
                                    status={getStatus(createErrors.gender_id)}
                                    onChange={(v) => field.onChange(v ?? undefined)}
                                    disabled={formDisabled}
                                />
                            )}
                        />
                        {createErrors.gender_id && (
                            <span className="text-xs text-red-500">{createErrors.gender_id.message}</span>
                        )}
                    </div>
                </form>

                {/* Bottom main action */}
                <div className="flex justify-end gap-2 pt-2">
                    <Button onClick={resetAll}>
                        {t("actions.reset")}
                    </Button>
                    <Button
                        type="primary"
                        className="!bg-main-green"
                        onClick={handleBottomAction}
                        loading={createMut.isPending}
                    >
                        {foundPerson ? t("actions.selectPerson") : t("actions.create")}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
