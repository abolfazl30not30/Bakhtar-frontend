"use client";

import React, {
    useEffect,
    useRef,
    useState
} from "react";
import {
    Alert,
    Button,
    Divider,
    Input,
    Select,
    Spin,
    Table
} from "antd";
import { FaPen, FaTrashCan } from "react-icons/fa6";
import {
    Controller,
    FieldError,
    useForm,
    useWatch
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import type { ObjectSchema } from "yup";
import * as yup from "yup";
import type { ColumnsType } from "antd/es/table";
import { toastSuccess } from "@/lib/toast";
import {
    useActivityTypes,
    useGeneralActivities,
    useSpecificActivities
} from "@/hooks/lookup/useLookup";
import {
    useActivities,
    useCreateActivity,
    useDeleteActivity,
    useUpdateActivity
} from "@/hooks/activities/useActivities";
import { Activity, ActivityPayload, LookupItem } from "@/types/types";
import { useVendorStore } from "@/store/vendorStore";
import { useLocale, useTranslations } from "next-intl";
import ConfirmDeleteModal from "@/components/common/ConfirmDeleteModal";

const { Option } = Select;

/* ---------- types ---------- */
interface ActivityRecordForm {
    activity_type_id?: number | undefined;
    general_activity_id?: number | undefined;
    specific_activity_id?: number | undefined;
    comments?: string;
}

/* ---------- helpers ---------- */
const getStatus = (err?: FieldError) => (err ? "error" : "");

export default function VendorActivitiesForm() {
    /* locale & t() ---------------------------------------------------------- */
    const t = useTranslations("activities");
    const locale = useLocale() as "fa" | "en";
    const isRtl = locale === "fa";
    const [toDeleteId, setToDeleteId] = useState<number | null>(null);

    /* فروشندهٔ انتخاب‌شده در استور ------------------------------------------- */
    const { vendors } = useVendorStore();
    const vendorId = vendors[0]?.id;

    /* ---------- dynamic validation schema (after t is available) ----------- */
    const schema: ObjectSchema<ActivityRecordForm> =
            yup
                .object({
                    activity_type_id: yup
                        .number()
                        .required(t("validation.activityTypeRequired")),
                    general_activity_id: yup
                        .number()
                        .required(t("validation.generalActivityRequired")),
                    specific_activity_id: yup
                        .number()
                        .required(t("validation.specificActivityRequired")),
                    comments: yup
                        .string()
                        .max(500, t("validation.commentsMax"))
                        .optional()
                }).required()

    /* --- react-hook-form setup -------------------------------------------- */
    const {
        handleSubmit,
        control,
        reset,
        setValue,
        clearErrors,
        formState: { errors }
    } = useForm<ActivityRecordForm>({
        resolver: yupResolver(schema),
        defaultValues: {
            activity_type_id: undefined,
            general_activity_id: undefined,
            specific_activity_id: undefined,
            comments: ""
        }
    });

    /* --- watch dependent selects ------------------------------------------ */
    const selectedActivityType = useWatch({
        control,
        name: "activity_type_id"
    });
    const selectedGeneralActivity = useWatch({
        control,
        name: "general_activity_id"
    });

    /* ---------- lookup queries -------------------------------------------- */
    const {
        data: activityTypes = [],
        isLoading: atLoading
    } = useActivityTypes();

    const {
        data: generalActivities = [],
        isLoading: gaLoading
    } = useGeneralActivities(selectedActivityType);

    const {
        data: specificActivities = [],
        isLoading: saLoading
    } = useSpecificActivities(selectedGeneralActivity);

    /* ---------- CRUD queries ---------------------------------------------- */
    const {
        data: activities = [],
        isLoading: actLoading,
        isError: actError
    } = useActivities(vendorId);

    const createMut = useCreateActivity();
    const updateMut = useUpdateActivity();
    const deleteMut = useDeleteActivity();

    /* ---------- map rows --------------------------------------------------- */
    const rows = activities.map((a: Activity) => ({
        id: a.id,
        activity_type_id: a.activity_type.id,
        general_activity_id: a.general_activity.id,
        specific_activity_id: a.specific_activity.id,
        activity_type_label:
            locale === "fa" ? a.activity_type.title : a.activity_type.en_title,
        general_activity_label:
            locale === "fa" ? a.general_activity.title : a.general_activity.en_title,
        specific_activity_label:
            locale === "fa"
                ? a.specific_activity.title
                : a.specific_activity.en_title,
        comments: a.comments
    }));

    /* ---------- local editing state --------------------------------------- */
    const skipCascadeRef = useRef({ general: false, specific: false });
    const [editingId, setEditingId] = useState<number | null>(null);

    const startEdit = (recId: number) => {
        const rec = rows.find(r => r.id === recId);
        if (!rec) return;
        skipCascadeRef.current.general = true;
        skipCascadeRef.current.specific = true;
        setEditingId(rec.id);
        setValue("activity_type_id", rec.activity_type_id);
        setValue("general_activity_id", rec.general_activity_id);
        setValue("specific_activity_id", rec.specific_activity_id);
        setValue("comments", rec.comments || "");
    };

    useEffect(() => {
        if (skipCascadeRef.current.general) {
            skipCascadeRef.current.general = false;
            return;
        }
        setValue("general_activity_id", undefined);
        setValue("specific_activity_id", undefined);
        clearErrors(["general_activity_id", "specific_activity_id"]);
    }, [selectedActivityType, setValue, clearErrors]);

    useEffect(() => {
        if (skipCascadeRef.current.specific) {
            skipCascadeRef.current.specific = false;
            return;
        }
        setValue("specific_activity_id", undefined);
        clearErrors("specific_activity_id");
    }, [selectedGeneralActivity, setValue, clearErrors]);

    /* ---------- helpers ---------------------------------------------------- */
    const renderOptions = (list: LookupItem[]) =>
        list.map(o => (
            <Option key={o.id} value={o.id}>
                {locale === "fa" ? o.title : o.en_title}
            </Option>
        ));

    const cancelEdit = () => {
        setEditingId(null);
        reset();
        skipCascadeRef.current.general = false;
        skipCascadeRef.current.specific = false;
    };

    /* ---------- submit ----------------------------------------------------- */
    const onSubmit = (data: ActivityRecordForm) => {
        if (!vendorId) return;

        const payload: ActivityPayload = {
            vendor_id: vendorId,
            activity_type_id: data.activity_type_id!,
            general_activity_id: data.general_activity_id!,
            specific_activity_id: data.specific_activity_id!,
            comments: data.comments ?? "",
            filename: ""
        };

        if (editingId) {
            updateMut.mutate(
                { id: editingId, body: payload },
                {
                    onSuccess: () => {
                        toastSuccess(t("toastEditSuccess"));
                        setEditingId(null);
                        reset();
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

    /* ---------- table columns (memoised) ---------------------------------- */
    const columns: ColumnsType<typeof rows[number]> =  [
            {
                title: t("selectActivityType"),
                dataIndex: "activity_type_label"
            },
            {
                title: t("selectGeneralActivity"),
                dataIndex: "general_activity_label"
            },
            {
                title: t("selectSpecificActivity"),
                dataIndex: "specific_activity_label"
            },
            {
                title: t("comments"),
                dataIndex: "comments"
            },
            {
                title: t("operations"),
                key: "actions",
                render: (_: unknown, record) => {
                    const isEditingRow = record.id === editingId;
                    return (
                        <div className="flex justify-center gap-2">
                            <Button
                                type="text"
                                className="!text-yellow-400"
                                icon={<FaPen />}
                                disabled={isEditingRow}
                                onClick={() => !isEditingRow && startEdit(record.id)}
                            />
                            <Button
                                type="text"
                                danger
                                icon={<FaTrashCan/>}
                                disabled={isEditingRow}
                                onClick={() => setToDeleteId(record.id)}
                            />
                        </div>
                    );
                }
            }
        ]

    /* ---------------------------------------------------------------------- */
    return (
        <div dir={isRtl ? "rtl" : "ltr"} className="w-full text-[0.9rem] rtl:text-right ltr:text-left">
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {editingId !== null && (
                    <Alert
                        type="info"
                        showIcon
                        className="!mb-5 w-full md:w-1/2"
                        message={
                            <div className="flex items-center justify-between">
                                <span>{t("editModeMessage")}</span>
                                <Button size="small" onClick={cancelEdit}>
                                    {t("exitEdit")}
                                </Button>
                            </div>
                        }
                    />
                )}

                {/* selects */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* نوع فعالیت */}
                    <div>
                        <label className="block mb-1">
                            {t("selectActivityType")}
                        </label>
                        <Controller
                            name="activity_type_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    allowClear
                                    loading={atLoading}
                                    className="w-full"
                                    placeholder={t("placeholderSelect")}
                                    status={getStatus(errors.activity_type_id)}
                                    showSearch
                                >
                                    {renderOptions(activityTypes)}
                                </Select>
                            )}
                        />
                        {errors.activity_type_id && (
                            <span className="text-xs text-red-500">
                {errors.activity_type_id.message}
              </span>
                        )}
                    </div>

                    {/* فعالیت عمومی */}
                    <div>
                        <label className="block mb-1">
                            {t("selectGeneralActivity")}
                        </label>
                        <Controller
                            name="general_activity_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    allowClear
                                    loading={gaLoading}
                                    className="w-full"
                                    placeholder={t("placeholderSelect")}
                                    status={getStatus(errors.general_activity_id)}
                                    disabled={!selectedActivityType}
                                    showSearch
                                >
                                    {renderOptions(generalActivities)}
                                </Select>
                            )}
                        />
                        {errors.general_activity_id && (
                            <span className="text-xs text-red-500">
                {errors.general_activity_id.message}
              </span>
                        )}
                    </div>

                    {/* فعالیت اختصاصی */}
                    <div>
                        <label className="block mb-1">
                            {t("selectSpecificActivity")}
                        </label>
                        <Controller
                            name="specific_activity_id"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    allowClear
                                    loading={saLoading}
                                    className="w-full"
                                    placeholder={t("placeholderSelect")}
                                    status={getStatus(errors.specific_activity_id)}
                                    disabled={!selectedGeneralActivity}
                                    showSearch
                                >
                                    {renderOptions(specificActivities)}
                                </Select>
                            )}
                        />
                        {errors.specific_activity_id && (
                            <span className="text-xs text-red-500">
                {errors.specific_activity_id.message}
              </span>
                        )}
                    </div>
                </div>

                {/* توضیحات */}
                <div className="text-[0.9rem]">
                    <label className="block mb-1">{t("comments")}</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({ field }) => (
                            <Input.TextArea
                                {...field}
                                rows={4}
                                placeholder={t("placeholderComments")}
                                status={getStatus(errors.comments)}
                            />
                        )}
                    />
                    {errors.comments && (
                        <span className="text-xs text-red-500">
              {errors.comments.message}
            </span>
                    )}
                </div>

                {/* button */}
                <div className="mt-6 flex gap-3 justify-end">
                    {editingId !== null && (
                        <Button onClick={cancelEdit}>لغو</Button>
                    )}
                    <Button
                        type="primary"
                        htmlType="submit"
                        className={
                            !editingId
                                ? "!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                                : "!py-3 !px-10 !text-black !bg-main-yellow hover:!bg-main-yellow"
                        }
                        disabled={
                            atLoading ||
                            gaLoading ||
                            saLoading ||
                            createMut.isPending ||
                            updateMut.isPending
                        }
                        loading={createMut.isPending || updateMut.isPending}
                    >
                        {editingId ? t("submitEdit") : t("submitInsert")}
                    </Button>
                </div>
            </form>

            <Divider />

            {/* table */}
            {actLoading ? (
                <Spin />
            ) : actError ? (
                <Alert
                    type="error"
                    showIcon
                    message={t("fetchError")}
                />
            ) : (
                <div className="w-full overflow-x-hidden">
                    <div className="overflow-x-auto">
                        <Table
                            rowKey="id"
                            columns={columns}
                            dataSource={rows}
                            pagination={{ pageSize: 8 }}
                            className="!min-w-[800px]"
                            scroll={{ x: true }}
                            rowClassName={record =>
                                record.id === editingId ? "bg-yellow-100/60" : ""
                            }
                        />
                    </div>

                    <ConfirmDeleteModal
                        open={toDeleteId !== null}
                        title="حذف فعالیت"
                        content="آیا از حذف این سطر مطمئن هستید؟"
                        onCancel={() => setToDeleteId(null)}
                        onConfirm={() => {
                            if (toDeleteId !== null) {
                                deleteMut.mutate(
                                    {id: toDeleteId, vendorId},
                                    {onSuccess: () => toastSuccess("حذف شد")}
                                );
                            }
                            setToDeleteId(null);
                        }}
                    />
                </div>
            )}

        </div>
    );
}
