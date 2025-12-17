"use client";

import React from "react";
import { Alert, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { downloadFile } from "@/api/files/fileService";
import { toastError } from "@/lib/toast";
import { useActivities } from "@/hooks/activities/useActivities";
import type { Activity } from "@/types/types";

type Props = { vendorId: number };

export default function ActivitiesSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("activities");

  const q = useActivities(vendorId);
  const items = (q.data ?? []) as Activity[];

  const rows = items.map((a) => ({
    id: a.id,
    activity_type_label: locale === "fa" ? a.activity_type.title : a.activity_type.en_title,
    general_activity_label: locale === "fa" ? a.general_activity.title : a.general_activity.en_title,
    specific_activity_label: locale === "fa" ? a.specific_activity.title : a.specific_activity.en_title,
    comments: a.comments,
    filename: a.filename ?? "",
  }));

  const columns: ColumnsType<(typeof rows)[number]> = [
    { title: t("selectActivityType"), dataIndex: "activity_type_label" },
    { title: t("selectGeneralActivity"), dataIndex: "general_activity_label" },
    { title: t("selectSpecificActivity"), dataIndex: "specific_activity_label" },
    { title: t("comments"), dataIndex: "comments" },
    {
      title: t("file"),
      dataIndex: "filename",
      render: (fname: string) =>
        fname ? (
          <a
            onClick={async () => {
              try {
                const blob = await downloadFile(fname);
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = fname;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
              } catch {
                toastError(t("downloadError"));
              }
            }}
          >
            {fname}
          </a>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="w-full">
      {q.isLoading ? (
        <div className="flex justify-center py-8">
          <Spin />
        </div>
      ) : q.isError ? (
        <Alert type="error" showIcon message={t("fetchError")} />
      ) : (
        <div className="overflow-x-auto">
          <Table
            rowKey="id"
            size="middle"
            columns={columns}
            dataSource={rows}
            pagination={{ pageSize: 8 }}
          />
        </div>
      )}
    </div>
  );
}


