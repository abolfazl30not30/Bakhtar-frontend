"use client";

import React from "react";
import { Alert, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { useStaffs } from "@/hooks/staffs/useStaffs";
import type { Staff } from "@/types/types";

type Props = { vendorId: number };

export default function RelatedPersonsSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("staff");

  const q = useStaffs(vendorId);
  const items = (q.data ?? []) as Staff[];

  const rows = items.map((s) => ({
    id: s.id,
    position_label: locale === "fa" ? s.position.title : s.position.en_title,
    first_name: s.person?.first_name ?? "",
    last_name: s.person?.last_name ?? "",
    national_or_passport: s.person?.national_id || s.person?.passport_number || "—",
    education_degree_label:
      locale === "fa" ? s.person?.education_degree?.title : s.person?.education_degree?.en_title,
    phone_number: s.phone_number,
    mobile_number: s.person?.mobile_number ?? "—",
  }));

  const columns: ColumnsType<(typeof rows)[number]> = [
    { title: t("table.position"), dataIndex: "position_label" },
    { title: t("table.firstName"), dataIndex: "first_name" },
    { title: t("table.lastName"), dataIndex: "last_name" },
    { title: t("table.idOrPassport"), dataIndex: "national_or_passport" },
    { title: t("table.educationDegree"), dataIndex: "education_degree_label" },
    { title: t("table.phone"), dataIndex: "phone_number" },
    { title: t("table.mobile"), dataIndex: "mobile_number" },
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
          <Table rowKey="id" size="middle" columns={columns} dataSource={rows} pagination={{ pageSize: 8 }} />
        </div>
      )}
    </div>
  );
}


