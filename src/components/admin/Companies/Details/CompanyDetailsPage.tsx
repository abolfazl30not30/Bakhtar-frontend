"use client";

import React from "react";
import { Alert, Button, Collapse, Spin } from "antd";
import clsx from "clsx";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";

import { useVendor } from "@/hooks/vendors/useVendors";
import { Link } from "@/i18n/navigation";

import BaseInfoSection from "./sections/BaseInfoSection";
import ActivitiesSection from "./sections/ActivitiesSection";
import RelatedPersonsSection from "./sections/RelatedPersonsSection";
import AgenciesSection from "./sections/AgenciesSection";
import BrandsSection from "./sections/BrandsSection";
import AddressesSection from "./sections/AddressesSection";
import DocumentsSection from "./sections/DocumentsSection";
import BankingSection from "./sections/BankingSection";

type Props = {
  vendorId: number;
};

export default function CompanyDetailsPage({ vendorId }: Props) {
  const locale = useLocale();
  const isRtl = locale === "fa";
  const t = useTranslations("companyDetails");
  const searchParams = useSearchParams();

  const from = searchParams.get("from");
  const fromPersonId = searchParams.get("personId");

  const backHref =
    from === "persons" && fromPersonId
      ? `/admin/dashboard/persons/${fromPersonId}`
      : "/admin/dashboard/companies";

  const vendorQuery = useVendor(vendorId);
  const vendor = vendorQuery.data;

  const title =
    vendor?.company_name ||
    vendor?.trade_name ||
    (vendor?.person ? `${vendor.person.first_name} ${vendor.person.last_name}` : "") ||
    `#${vendorId}`;

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className={clsx("w-full", isRtl ? "text-right" : "text-left")}>
      {/* Header like screenshot (simple + clean) */}
      <div className="mb-4 flex items-center justify-between">
        <div className="min-w-0">
          <div className="text-xs text-gray-500">{t("header.vendorName")}</div>
          <div className="text-lg font-semibold truncate">{title}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={backHref}>
            <Button>{t("actions.back")}</Button>
          </Link>
        </div>
      </div>

      {/* Body */}
      {vendorQuery.isLoading ? (
        <div className="flex justify-center py-10">
          <Spin />
        </div>
      ) : vendorQuery.isError ? (
        <Alert type="error" showIcon message={t("errors.fetch")} />
      ) : (
        <div className="space-y-3">
          <Collapse
            defaultActiveKey={["base"]}
            className="bg-white"
            items={[
              {
                key: "base",
                label: t("sections.baseInfo"),
                children: <BaseInfoSection vendor={vendor!} />,
              },
              {
                key: "activities",
                label: t("sections.activities"),
                children: <ActivitiesSection vendorId={vendorId} />,
              },
              {
                key: "related",
                label: t("sections.relatedPersons"),
                children: <RelatedPersonsSection vendorId={vendorId} />,
              },
              {
                key: "agencies",
                label: t("sections.agencies"),
                children: <AgenciesSection vendorId={vendorId} />,
              },
              {
                key: "brands",
                label: t("sections.brands"),
                children: <BrandsSection vendorId={vendorId} />,
              },
              {
                key: "addresses",
                label: t("sections.addresses"),
                children: <AddressesSection vendorId={vendorId} />,
              },
              {
                key: "documents",
                label: t("sections.documents"),
                children: <DocumentsSection vendorId={vendorId} />,
              },
              {
                key: "banking",
                label: t("sections.banking"),
                children: <BankingSection vendorId={vendorId} />,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}


