"use client";

import React, { useEffect } from "react";
import { Modal, Form, Input, Select, Checkbox } from "antd";

import type { SectionId, FormValues, TFunc } from "./BaseInfoPage";
import type {
    LookupItem,
    GeneralActivityItem,
    CountryItem,
    ProvinceItem,
} from "@/types/types";

interface LookupEditModalProps {
    open: boolean;
    mode: "create" | "edit";
    sectionId: SectionId;
    t: TFunc;
    initialValues: FormValues;
    onCancel: () => void;
    onSubmit: (values: FormValues) => void;
    loading: boolean;
    activityTypes: LookupItem[];
    generalActivities: GeneralActivityItem[];
    countries: CountryItem[];
    provinces: ProvinceItem[];
}

export default function LookupEditModal({
                                            open,
                                            mode,
                                            sectionId,
                                            t,
                                            initialValues,
                                            onCancel,
                                            onSubmit,
                                            loading,
                                            activityTypes,
                                            generalActivities,
                                            countries,
                                            provinces,
                                        }: LookupEditModalProps) {
    const [form] = Form.useForm<FormValues>();

    useEffect(() => {
        if (open) {
            form.resetFields();
            if (initialValues) {
                form.setFieldsValue(initialValues as { [key: string]: object | undefined });
            }
        }
    }, [open, initialValues, form]);

    const handleOk = () => {
        form.submit();
    };

    const handleFinish = (values: FormValues) => {
        onSubmit(values);
    };

    const title =
        mode === "edit" ? t("modal.editTitle") : t("modal.createTitle");

    const isSimpleSection =
        sectionId === "vendorCategories" ||
        sectionId === "vendorTitles" ||
        sectionId === "vendorTypes" ||
        sectionId === "addressTypes" ||
        sectionId === "genders" ||
        sectionId === "educationDegrees" ||
        sectionId === "staffPositions" ||
        sectionId === "agencyTypes" ||
        sectionId === "documentTypes" ||
        sectionId === "brands" ||
        sectionId === "banks";

    const isTitleBased =
        isSimpleSection ||
        sectionId === "legalEntityTypes" ||
        sectionId === "activityTypes" ||
        sectionId === "generalActivities" ||
        sectionId === "specificActivities";

    return (
        <Modal
            open={open}
            title={title}
            onOk={handleOk}
            onCancel={onCancel}
            confirmLoading={loading}
            okText={mode === "edit" ? t("actions.save") : t("actions.create")}
            cancelText={t("actions.cancel")}
            destroyOnClose
        >
            <Form<FormValues>
                layout="vertical"
                form={form}
                onFinish={handleFinish}
                initialValues={initialValues}
            >
                {isTitleBased && (
                    <>
                        <Form.Item
                            name="title"
                            label={t("form.titleFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.titleFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="en_title"
                            label={t("form.titleEn")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.titleEnRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </>
                )}

                {sectionId === "legalEntityTypes" && (
                    <>
                        <Form.Item name="is_legal_entity" valuePropName="checked">
                            <Checkbox>{t("form.isLegalEntity")}</Checkbox>
                        </Form.Item>
                        <Form.Item name="is_domestic" valuePropName="checked">
                            <Checkbox>{t("form.isDomestic")}</Checkbox>
                        </Form.Item>
                        <Form.Item name="is_store" valuePropName="checked">
                            <Checkbox>{t("form.isStore")}</Checkbox>
                        </Form.Item>
                    </>
                )}

                {sectionId === "activityTypes" && (
                    <Form.Item name="is_brand_required" valuePropName="checked">
                        <Checkbox>{t("form.isBrandRequired")}</Checkbox>
                    </Form.Item>
                )}

                {sectionId === "generalActivities" && (
                    <Form.Item
                        name="activity_type_id"
                        label={t("form.activityType")}
                        rules={[
                            {
                                required: true,
                                message: t("validation.activityTypeRequired"),
                            },
                        ]}
                    >
                        <Select
                            options={activityTypes.map((a) => ({
                                value: a.id,
                                label: a.title,
                            }))}
                        />
                    </Form.Item>
                )}

                {sectionId === "specificActivities" && (
                    <Form.Item
                        name="general_activity_id"
                        label={t("form.generalActivity")}
                        rules={[
                            {
                                required: true,
                                message: t("validation.generalActivityRequired"),
                            },
                        ]}
                    >
                        <Select
                            options={generalActivities.map((g) => ({
                                value: g.id,
                                label: g.title,
                            }))}
                        />
                    </Form.Item>
                )}

                {sectionId === "countries" && (
                    <>
                        <Form.Item
                            name="code"
                            label={t("form.code")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.codeRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="name"
                            label={t("form.nameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.nameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="full_name"
                            label={t("form.fullNameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="en_full_name"
                            label={t("form.fullNameEn")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameEnRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </>
                )}

                {sectionId === "provinces" && (
                    <>
                        <Form.Item
                            name="country_id"
                            label={t("form.country")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.countryRequired"),
                                },
                            ]}
                        >
                            <Select
                                options={countries.map((c) => ({
                                    value: c.id,
                                    label: c.name,
                                }))}
                            />
                        </Form.Item>
                        <Form.Item
                            name="code"
                            label={t("form.code")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.codeRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="name"
                            label={t("form.nameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.nameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="full_name"
                            label={t("form.fullNameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="en_full_name"
                            label={t("form.fullNameEn")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameEnRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </>
                )}

                {sectionId === "cities" && (
                    <>
                        <Form.Item
                            name="province_id"
                            label={t("form.province")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.provinceRequired"),
                                },
                            ]}
                        >
                            <Select
                                options={provinces.map((p) => ({
                                    value: p.id,
                                    label: p.name,
                                }))}
                            />
                        </Form.Item>
                        <Form.Item
                            name="code"
                            label={t("form.code")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.codeRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="name"
                            label={t("form.nameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.nameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="full_name"
                            label={t("form.fullNameFa")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameFaRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="en_full_name"
                            label={t("form.fullNameEn")}
                            rules={[
                                {
                                    required: true,
                                    message: t("validation.fullNameEnRequired"),
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                    </>
                )}
            </Form>
        </Modal>
    );
}
