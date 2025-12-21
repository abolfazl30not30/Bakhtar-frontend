"use client";

import React from "react";
import { Alert, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { useSupportedBrands } from "@/hooks/supportedBrands/useSupportedBrands";
import type { SupportedBrand } from "@/types/types";

type Props = { vendorId: number };

export default function BrandsSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("brands");

  const q = useSupportedBrands(vendorId);
  const items = (q.data ?? []) as SupportedBrand[];

  const rows = items.map((r) => ({
    id: r.id,
    brand_label: r.brand ? (locale === "fa" ? r.brand.title : r.brand.en_title) : "",
    manual_brand_name: r.manual_brand_name,
    comments: r.comments,
  }));

  const columns: ColumnsType<(typeof rows)[number]> = [
    {
      title: t("table.brand"),
      render: (_: unknown, r) => r.brand_label || r.manual_brand_name || "—",
    },
    { title: t("table.comments"), dataIndex: "comments" },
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


