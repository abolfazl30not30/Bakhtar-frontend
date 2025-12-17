"use client";

import React from "react";
import { Alert, Spin, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { useBankInformations } from "@/hooks/bankInformations/useBankInformations";
import type { BankInformation } from "@/types/types";

type Props = { vendorId: number };

export default function BankingSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("bank");

  const q = useBankInformations(vendorId);
  const items = (q.data ?? []) as BankInformation[];

  const columns: ColumnsType<BankInformation> = [
    {
      title: t("table.bank"),
      render: (_: unknown, r) => (locale === "fa" ? r.bank.title : r.bank.en_title),
    },
    { title: t("table.branch"), dataIndex: "branch" },
    { title: t("table.account"), dataIndex: "account_number" },
    { title: t("table.iban"), dataIndex: "iban_number" },
    { title: t("table.card"), dataIndex: "card_number" },
    {
      title: t("table.primary"),
      dataIndex: "is_primary_account",
      render: (v: boolean) => (v ? <Tag color="green">{t("yes")}</Tag> : "—"),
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
          <Table rowKey="id" size="middle" columns={columns} dataSource={items} pagination={{ pageSize: 8 }} />
        </div>
      )}
    </div>
  );
}


