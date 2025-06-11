// components/VendorActivitiesForm.tsx
"use client";

import React, {useState} from "react";
import {Button, Divider, Input, Select, Space, Table,} from "antd";
import {FaPen, FaTrashCan} from "react-icons/fa6";
import {Controller, type FieldError, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import type {ObjectSchema} from "yup";
import * as yup from "yup";
import type {ColumnsType} from "antd/es/table";
import {toastSuccess} from "@/lib/toast";

/* ---------- types ---------- */
export interface ActivityRecord {
    id: number;
    activity_type_id: number;
    general_activity_id: number;
    specific_activity_id: number;
    comments?: string;
}

/* ---------- fake option lists (جایگزین با دادهٔ واقعی از API) ---------- */
const activityTypes = [
    {value: 1, label: "بازرگانی"},
    {value: 2, label: "خدماتی"},
];
const generalActivities = [
    {value: 1, label: "فروش عمده"},
    {value: 2, label: "فروش جزئی"},
];
const specificActivities = [
    {value: 1, label: "واردات قطعات"},
    {value: 2, label: "تعمیرات تخصصی"},
];

/* ---------- validation ---------- */
const getStatus = (err?: FieldError) => (err ? "error" : "");

const schema: ObjectSchema<Omit<ActivityRecord, "id">> = yup
    .object({
        activity_type_id: yup.number().required("نوع فعالیت الزامی است"),
        general_activity_id: yup.number().required("فعالیّت عمومی الزامی است"),
        specific_activity_id: yup.number().required("فعالیّت اختصاصی الزامی است"),
        comments: yup.string().max(500).optional(),
    })
    .required();

/* ---------- component ---------- */
export default function VendorActivitiesForm() {
    const [rows, setRows] = useState<ActivityRecord[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);

    const {
        handleSubmit,
        control,
        reset,
        setValue,
        formState: {errors},
    } = useForm<Omit<ActivityRecord, "id">>({
        resolver: yupResolver(schema),
        defaultValues: {
            activity_type_id: undefined,
            general_activity_id: undefined,
            specific_activity_id: undefined,
            comments: "",
        },
    });

    /* submit */
    const onSubmit = (data: Omit<ActivityRecord, "id">) => {
        if (editingId) {
            setRows((prev) =>
                prev.map((r) => (r.id === editingId ? {...r, ...data} : r))
            );
            toastSuccess("رکورد ویرایش شد");
            setEditingId(null);
        } else {
            setRows((prev) => [...prev, {id: Date.now(), ...data}]);
            toastSuccess("رکورد ذخیره شد");
        }
        reset();
    };

    /* edit / delete */
    const startEdit = (rec: ActivityRecord) => {
        setEditingId(rec.id);
        (Object.entries(rec) as [keyof Omit<ActivityRecord, "id">, unknown][]).forEach(
            ([k, v]) => setValue(k, v as never)
        );
    };
    const deleteRow = (id: number) => {
        setRows((prev) => prev.filter((r) => r.id !== id));
        toastSuccess("حذف شد");
    };

    /* table columns */
    const columns: ColumnsType<ActivityRecord> = [
        {
            title: "نوع فعالیت",
            dataIndex: "activity_type_id",
            render: (v: number) => activityTypes.find((x) => x.value === v)?.label,
        },
        {
            title: "فعالیت عمومی",
            dataIndex: "general_activity_id",
            render: (v) => generalActivities.find((x) => x.value === v)?.label,
        },
        {
            title: "فعالیت اختصاصی",
            dataIndex: "specific_activity_id",
            render: (v) => specificActivities.find((x) => x.value === v)?.label,
        },
        {title: "توضیحات", dataIndex: "comments"},
        {
            title: "عملیات",
            key: "actions",
            render: (_: unknown, record) => (
                <Space>
                    <Button type="text" icon={<FaPen/>} onClick={() => startEdit(record)}/>
                    <Button
                        type="text"
                        danger
                        icon={<FaTrashCan/>}
                        onClick={() => deleteRow(record.id)}
                    />
                </Space>
            ),
        },
    ];

    return (
        <div dir="rtl" className="w-full">
            {/* form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* 3 selects in one row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[0.9rem] text-right">
                    {/* نوع فعالیت */}
                    <div>
                        <label className="block mb-1">نوع فعالیت</label>
                        <Controller
                            name="activity_type_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    className="w-full"
                                    {...field}
                                    options={activityTypes}
                                    placeholder="انتخاب کنید"
                                    status={getStatus(errors.activity_type_id)}
                                />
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
                        <label className="block mb-1">فعالیت عمومی</label>
                        <Controller
                            name="general_activity_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    className="w-full"
                                    {...field}
                                    options={generalActivities}
                                    placeholder="انتخاب کنید"
                                    status={getStatus(errors.general_activity_id)}
                                />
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
                        <label className="block mb-1">فعالیت اختصاصی</label>
                        <Controller
                            name="specific_activity_id"
                            control={control}
                            render={({field}) => (
                                <Select
                                    className="w-full"
                                    {...field}
                                    options={specificActivities}
                                    placeholder="انتخاب کنید"
                                    status={getStatus(errors.specific_activity_id)}
                                />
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
                <div className="text-[0.9rem] text-right">
                    <label className="block mb-1">توضیحات</label>
                    <Controller
                        name="comments"
                        control={control}
                        render={({field}) => (
                            <Input.TextArea
                                {...field}
                                rows={4}
                                placeholder="توضیحاتی در این باره بنویسید"
                                status={getStatus(errors.comments)}
                            />
                        )}
                    />
                    {errors.comments && (
                        <span className="text-xs text-red-500">{errors.comments.message}</span>
                    )}
                </div>

                {/* button */}
                <div className="mt-6 flex justify-end">
                    <Button
                        type="primary"
                        htmlType="submit"
                        className="!py-3 !px-10 !bg-main-green hover:!bg-side-green"
                    >
                        {editingId ? "ویرایش اطلاعات" : "درج اطلاعات"}
                    </Button>
                </div>
            </form>

            <Divider/>

            {/* table */}
            <div className="w-full overflow-x-hidden">
                <div className="overflow-x-auto">
                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={rows}
                        pagination={{pageSize: 5}}
                        className="!min-w-[800px]"
                        scroll={{x: true}}
                    />
                </div>
            </div>
        </div>
    );
}
