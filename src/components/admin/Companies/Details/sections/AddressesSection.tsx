"use client";

import React from "react";
import { Alert, Spin, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { useVendorAddresses } from "@/hooks/addresses/useAddresses";
import type { Address } from "@/types/types";

type Props = { vendorId: number };

export default function AddressesSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("addresses");

  const q = useVendorAddresses(vendorId);
  const rows = (q.data ?? []) as Address[];

  const columns: ColumnsType<Address> = [
    {
      title: t("table.addressType"),
      render: (_: unknown, r) =>
        locale === "fa" ? r.address_type.title : r.address_type.en_title,
    },
    {
      title: t("table.country"),
      render: (_: unknown, r) =>
        r.country
          ? locale === "fa"
            ? r.country.full_name
            : r.country.en_full_name
          : r.manual_country || "—",
    },
    {
      title: t("table.provinceDistrict"),
      render: (_: unknown, r) =>
        r.province
          ? locale === "fa"
            ? r.province.full_name
            : r.province.en_full_name
          : r.manual_province || r.district || "—",
    },
    {
      title: t("table.city"),
      render: (_: unknown, r) =>
        r.city
          ? locale === "fa"
            ? r.city.full_name
            : r.city.en_full_name
          : r.manual_city || "—",
    },
    { title: t("table.postal"), dataIndex: "postal_code" },
    { title: t("table.phone1"), dataIndex: "phone_number" },
    { title: t("table.mobile"), dataIndex: "mobile_number" },
    { title: t("table.fax"), dataIndex: "fax" },
    { title: t("table.address"), dataIndex: "address" },
    {
      title: t("table.primary"),
      dataIndex: "is_primary_address",
      render: (v: boolean) => (v ? <Tag color="green">{t("yes")}</Tag> : "—"),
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


