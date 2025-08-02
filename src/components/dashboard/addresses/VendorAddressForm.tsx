"use client";

import React, { useMemo, useState } from "react";
import {
    Select,
    Input,
    Button,
    Table,
    Divider,
    Space,
    Spin,
    Alert, Checkbox
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {
    Controller,
    useForm,
    useWatch,
    FieldError
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { ObjectSchema } from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

import {
    useAddressTypes,
    useCountries,
    useProvinces,
    useCities
} from "@/hooks/lookup/useLookup";
import {
    useVendorAddresses,
    useCreateAddress,
    useUpdateAddress,
    useDeleteAddress
} from "@/hooks/addresses/useAddresses";
import { AddressPayloadPartial } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";
import { useLocale, useTranslations } from "next-intl";
import {PiWarningCircleFill} from "react-icons/pi";
import {E164_REGEX} from "@/utils/validators";

const getStatus = (e?: FieldError) => (e ? "error" : "");

type AddressForm = {
    address_type_id?: number;
    country_id?: number;
    province_id?: number;
    city_id?: number;
    district?: string;
    postal_code: string;
    phone_number: string;
    phone_number_1?: string;
    phone_number_2?: string;
    phone_number_3?: string;
    mobile_number: string;
    fax?: string;
    address: string;
    is_primary_address:boolean;
};

const iranId = 107;

export default function VendorAddressForm() {
    const t = useTranslations("addresses");
    const locale = useLocale() as "fa" | "en";

    /* ---------- yup schema with translations ---------- */
    const schema: ObjectSchema<AddressForm> = useMemo(
        () =>
            yup
                .object({
                    address_type_id: yup
                        .number()
                        .required(t("validation.addressTypeRequired")),
                    country_id: yup
                        .number()
                        .required(t("validation.countryRequired")),
                    province_id: yup.number().when("country_id", {
                        is: iranId,
                        then: s => s.required(t("validation.provinceRequired")),
                        otherwise: s => s.optional().nullable()
                    }),
                    city_id: yup.number().when("country_id", {
                        is: iranId,
                        then: s => s.required(t("validation.cityRequired")),
                        otherwise: s => s.optional().nullable()
                    }),
                    district: yup.string().when("country_id", {
                        is: (v: number) => v !== iranId,
                        then: s => s.required(t("validation.districtRequired")),
                        otherwise: s => s.optional()
                    }),
                    postal_code: yup
                        .string()
                        .matches(/^\d{4,10}$/, t("validation.postalInvalid"))
                        .required(t("validation.postalRequired")),
                    phone_number: yup
                        .string()
                        .required(t("validation.phoneRequired")).matches(E164_REGEX, t("validation.phoneInvalid")),
                    phone_number_1: yup.string().matches(E164_REGEX, { message: t("validation.phoneInvalid"), excludeEmptyString: true }).optional(),
                    phone_number_2: yup.string().matches(E164_REGEX, { message: t("validation.phoneInvalid"), excludeEmptyString: true }).optional(),
                    phone_number_3: yup.string().matches(E164_REGEX, { message: t("validation.phoneInvalid"), excludeEmptyString: true }).optional(),
                    mobile_number: yup.string().required(t("validation.mobileRequired")).matches(E164_REGEX, t("validation.mobileInvalid")),
                    fax: yup.string().matches(E164_REGEX, { message: t("validation.faxInvalid"), excludeEmptyString: true }).optional(),
                    address: yup.string().required(t("validation.addressRequired")),
                    is_primary_address: yup.boolean().default(false)
                })
                .required(),
        [t]
    );

    /* ---------- vendor context ---------- */
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;

    /* ---------- form ---------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors }
    } = useForm<AddressForm>({
        resolver: yupResolver(schema),
        defaultValues: {
            address_type_id: undefined,
            country_id: iranId,
            province_id: undefined,
            city_id: undefined,
            district: "",
            postal_code: "",
            phone_number: "",
            phone_number_1: "",
            phone_number_2: "",
            phone_number_3: "",
            mobile_number: "",
            fax: "",
            address: "",
            is_primary_address:false
        }
    });

    /* ---------- look-up hooks ---------- */
    const { data: addressTypes = [], isLoading: atLoading } = useAddressTypes();
    const { data: countries = [], isLoading: cLoading } = useCountries();

    const selectedCountry = useWatch({ name: "country_id", control });

    const { data: provinces = [], isLoading: pLoading } =
        useProvinces(selectedCountry);
    const selectedProvince = useWatch({ name: "province_id", control });

    const { data: cities = [], isLoading: cityLoading } =
        useCities(selectedProvince);

    /* ---------- CRUD hooks ---------- */
    const {
        data: rows = [],
        isLoading: listLoading,
        isError: listError
    } = useVendorAddresses(vendorId);
    const createMut = useCreateAddress();
    const updateMut = useUpdateAddress();
    const deleteMut = useDeleteAddress();

    /* ---------- editing state ---------- */
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    const startEdit = (id: number) => {
        const rec = rows.find(r => r.id === id);
        if (!rec) return;
        setEditingId(id);
        setValue("address_type_id", rec.address_type.id);
        setValue("country_id", rec.country?.id ?? undefined);
        setValue("province_id", rec.province?.id ?? undefined);
        setValue("city_id", rec.city?.id ?? undefined);
        setValue("district", rec.district);
        setValue("postal_code", rec.postal_code);
        setValue("phone_number", rec.phone_number);
        setValue("phone_number_1", rec.phone_number_1);
        setValue("phone_number_2", rec.phone_number_2);
        setValue("phone_number_3", rec.phone_number_3);
        setValue("mobile_number", rec.mobile_number);
        setValue("fax", rec.fax);
        setValue("address", rec.address);
        setValue("is_primary_address", rec.is_primary_address || false);
    };

    const cancelEdit = () => {
        setEditingId(null);
        reset();
    };

    /* ---------- submit ---------- */
    const onSubmit = (data: AddressForm) => {
        if (!vendorId) return;
        const payload: AddressPayloadPartial = { vendor_id: vendorId, ...data };

        if (editingId !== null) {
            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        cancelEdit();
                    }
                }
            );
        } else {
            createMut.mutate(payload, {
                onSuccess: () => {
                    toastSuccess(t("toastCreateSuccess"));
                    reset();
                }
            });
        }
    };

    /* ---------- table columns ---------- */
    const columns: ColumnsType<typeof rows[number]> = [
        {
            title: t("table.addressType"),
            render: (_, r) =>
                locale === "fa" ? r.address_type.title : r.address_type.en_title
        },
        {
            title: t("table.country"),
            render: (_, r) =>
                r.country
                    ? locale === "fa"
                        ? r.country.full_name
                        : r.country.en_full_name
                    : "—"
        },
        {
            title: t("table.provinceDistrict"),
            render: (_, r) =>
                r.province
                    ? locale === "fa"
                        ? r.province.full_name
                        : r.province.en_full_name
                    : r.district ?? "—"
        },
        {
            title: t("table.city"),
            render: (_, r) =>
                r.city
                    ? locale === "fa"
                        ? r.city.full_name
                        : r.city.en_full_name
                    : "—"
        },
        { title: t("table.postal"), dataIndex: "postal_code" },
        { title: t("table.phone1"), dataIndex: "phone_number" },
        {
            title: t("table.primary"),
            dataIndex: "is_primary_address",
            render: (val: boolean) => (val ? t("yes") : "—")
        },
        {
            title: t("table.operations"),
            key: "actions",
            render: (_: unknown, record) => {
                const isEditing = record.id === editingId;
                return (
                    <Space>
                        <Button
                            type="text"
                            icon={<FaPen />}
                            disabled={isEditing}
                            className="!text-yellow-400"
                            onClick={() => startEdit(record.id)}
                        />
                        <Button
                            type="text"
                            danger
                            icon={<FaTrashCan />}
                            disabled={isEditing}
                            onClick={() => setToDeleteId(record.id)}
                            loading={
                                deleteMut.isPending && deleteMut.variables?.id === record.id
                            }
                        />
                    </Space>
                );
            }
        }
    ];

    /* ---------- render ---------- */
    return (
        <div
            dir={locale === "fa" ? "rtl" : "ltr"}
            className="w-full text-[0.9rem] rtl:text-right ltr:text-left"
        >
            <div className="mb-5 flex items-center gap-2">
                <PiWarningCircleFill className="text-[1.5rem] text-main-yellow" />
                <span className="text-[0.8rem] text-side-green">{t("mandatoryNote")}</span>
            </div>
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-4 w-full md:w-1/2"
                        message={
                            <div className="flex justify-between items-center">
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* address type */}
                    <div>
                        <label className="block mb-1">{t("table.addressType")}</label>
                        <Controller
                            name="address_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    loading={atLoading}
                                    className="w-full"
                                    options={addressTypes.map(t => ({
                                        value: t.id,
                                        label: locale === "fa" ? t.title : t.en_title
                                    }))}
                                    status={getStatus(errors.address_type_id)}
                                    allowClear
                                />
                            )}
                        />
                        {errors.address_type_id && (
                            <span className="text-xs text-red-500">
                {errors.address_type_id.message}
              </span>
                        )}
                    </div>

                    {/* country */}
                    <div>
                        <label className="block mb-1">{t("table.country")}</label>
                        <Controller
                            name="country_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    loading={cLoading}
                                    className="w-full"
                                    filterOption={(input, option) =>
                                        (option?.label ?? "")
                                            .toString()
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                    showSearch
                                    options={countries.map(c => ({
                                        value: c.id,
                                        label: locale === "fa" ? c.full_name : c.en_full_name
                                    }))}
                                    status={getStatus(errors.country_id)}
                                />
                            )}
                        />
                        {errors.country_id && (
                            <span className="text-xs text-red-500">
                {errors.country_id.message}
              </span>
                        )}
                    </div>

                    {/* province / district */}
                    {selectedCountry === iranId ? (
                        <div>
                            <label className="block mb-1">{t("table.province")}</label>
                            <Controller
                                name="province_id"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        loading={pLoading}
                                        filterOption={(input, option) =>
                                            (option?.label ?? "")
                                                .toString()
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        showSearch
                                        className="w-full"
                                        options={provinces.map(p => ({
                                            value: p.id,
                                            label:
                                                locale === "fa" ? p.full_name : p.en_full_name
                                        }))}
                                        status={getStatus(errors.province_id)}
                                    />
                                )}
                            />
                            {errors.province_id && (
                                <span className="text-xs text-red-500">
                  {errors.province_id.message}
                </span>
                            )}
                        </div>
                    ) : (
                        <div>
                            <label className="block mb-1">{t("table.district")}</label>
                            <Controller
                                name="district"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        status={getStatus(errors.district)}
                                    />
                                )}
                            />
                            {errors.district && (
                                <span className="text-xs text-red-500">
                  {errors.district.message}
                </span>
                            )}
                        </div>
                    )}

                    {/* city (Iran only) */}
                    {selectedCountry === iranId && (
                        <div>
                            <label className="block mb-1">{t("table.city")}</label>
                            <Controller
                                name="city_id"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        loading={cityLoading}
                                        className="w-full"
                                        filterOption={(input, option) =>
                                            (option?.label ?? "")
                                                .toString()
                                                .toLowerCase()
                                                .includes(input.toLowerCase())
                                        }
                                        showSearch
                                        options={cities.map(c => ({
                                            value: c.id,
                                            label:
                                                locale === "fa" ? c.full_name : c.en_full_name
                                        }))}
                                        status={getStatus(errors.city_id)}
                                    />
                                )}
                            />
                            {errors.city_id && (
                                <span className="text-xs text-red-500">
                  {errors.city_id.message}
                </span>
                            )}
                        </div>
                    )}

                    {/* postal code */}
                    <div>
                        <label className="block mb-1">{t("table.postal")}</label>
                        <Controller
                            name="postal_code"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} status={getStatus(errors.postal_code)} />
                            )}
                        />
                        {errors.postal_code && (
                            <span className="text-xs text-red-500">
                {errors.postal_code.message}
              </span>
                        )}
                    </div>

                    {/* phone 1 */}
                    <div>
                        <label className="block mb-1">{t("table.phone1")}</label>
                        <Controller
                            name="phone_number"
                            control={control}
                            render={({ field }) => (
                                <Input {...field} type="number" status={getStatus(errors.phone_number)} />
                            )}
                        />
                        {errors.phone_number && (<span className="text-xs text-red-500">{errors.phone_number.message}</span>)}
                    </div>

                    {/* phone 2 */}
                    <div>
                        <label className="block mb-1">{t("table.phone2")}</label>
                        <Controller
                            name="phone_number_1"
                            control={control}
                            render={({ field }) => <Input {...field} type="number" status={getStatus(errors.phone_number_1)} />}
                        />
                        {errors.phone_number_1 && (<span className="text-xs text-red-500">{errors.phone_number_1.message}</span>)}
                    </div>

                    {/* phone 3 */}
                    <div>
                        <label className="block mb-1">{t("table.phone3")}</label>
                        <Controller
                            name="phone_number_2"
                            control={control}
                            render={({ field }) => <Input {...field} type="number" status={getStatus(errors.phone_number_2)}/>}
                        />
                        {errors.phone_number_2 && (<span className="text-xs text-red-500">{errors.phone_number_2.message}</span>)}
                    </div>

                    {/* mobile */}
                    <div>
                        <label className="block mb-1">{t("table.mobile")}</label>
                        <Controller
                            name="mobile_number"
                            control={control}
                            render={({ field }) => <Input {...field} type="number" status={getStatus(errors.mobile_number)}/>}
                        />
                        {errors.mobile_number && (<span className="text-xs text-red-500">{errors.mobile_number.message}</span>)}
                    </div>

                    {/* fax */}
                    <div>
                        <label className="block mb-1">{t("table.fax")}</label>
                        <Controller
                            name="fax"
                            control={control}
                            render={({ field }) => <Input type="number" {...field} status={getStatus(errors.fax)}/>}
                        />
                        {errors.fax && (<span className="text-xs text-red-500">{errors.fax.message}</span>)}
                    </div>
                    <div className="flex items-center mt-6">
                        <Controller
                            name="is_primary_address"
                            control={control}
                            render={({ field: { value, onChange, ...rest } }) => (
                                <Checkbox
                                    checked={value}
                                    onChange={e => onChange(e.target.checked)}
                                    {...rest}
                                >
                                    {t("table.primary")}
                                </Checkbox>
                            )}
                        />
                    </div>
                </div>

                {/* address textarea */}
                <div>
                    <label className="block mb-1">{t("table.address")}</label>
                    <Controller
                        name="address"
                        control={control}
                        render={({ field }) => (
                            <Input.TextArea
                                {...field}
                                rows={3}
                                status={getStatus(errors.address)}
                            />
                        )}
                    />
                    {errors.address && (
                        <span className="text-xs text-red-500">{errors.address.message}</span>
                    )}
                </div>



                {/* buttons */}
                <div className="flex justify-end gap-2">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>{t("cancel")}</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={editingId ? "!bg-main-yellow" : "!bg-main-green"}
                        loading={createMut.isPending || updateMut.isPending}
                        disabled={
                            listLoading || createMut.isPending || updateMut.isPending
                        }
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* table */}
            {listLoading ? (
                <Spin />
            ) : listError ? (
                <Alert type="error" showIcon message={t("fetchError")} />
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{ pageSize: 5 }}
                            scroll={{ x: true }}
                            rowClassName={r =>
                                r.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>
                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title={t("confirmDeleteTitle")}
                        content={t("confirmDeleteContent")}
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null && vendorId) {
                                deleteMut.mutate(
                                    { id: toDeleteId, vendorId },
                                    { onSuccess: () => toastSuccess(t("toastDeleteSuccess")) }
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </>
            )}
        </div>
    );
}
