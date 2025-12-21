"use client";

import React from "react";
import { Alert, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { useLocale, useTranslations } from "next-intl";
import { downloadFile } from "@/api/files/fileService";
import { toastError } from "@/lib/toast";
import { useAgencyBrands } from "@/hooks/agencyBrands/useAgencyBrands";
import type { AgencyBrand } from "@/types/types";

type Props = { vendorId: number };

export default function AgenciesSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("agencies");

  const q = useAgencyBrands(vendorId);
  const items = (q.data ?? []) as AgencyBrand[];

  const rows = items.map((a) => ({
    id: a.id,
    brand_label: locale === "fa" ? a.brand.title : a.brand.en_title,
    agency_type_label: locale === "fa" ? a.agency_type.title : a.agency_type.en_title,
    start: a.start_date ? dayjs(a.start_date).format("YYYY/MM/DD") : "—",
    end: a.end_date ? dayjs(a.end_date).format("YYYY/MM/DD") : "—",
    filename: a.filename,
  }));

  const columns: ColumnsType<(typeof rows)[number]> = [
    { title: t("table.brand"), dataIndex: "brand_label" },
    { title: t("table.agencyType"), dataIndex: "agency_type_label" },
    { title: t("table.start"), dataIndex: "start" },
    { title: t("table.end"), dataIndex: "end" },
    {
      title: t("table.file"),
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
          <Table rowKey="id" size="middle" columns={columns} dataSource={rows} pagination={{ pageSize: 8 }} />
        </div>
      )}
    </div>
  );
}


