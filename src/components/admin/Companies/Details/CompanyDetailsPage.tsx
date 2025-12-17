"use client";

import React from "react";
import { Alert, Button, Collapse, Spin } from "antd";
import clsx from "clsx";
import { useLocale } from "next-intl";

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
          <div className="text-xs text-gray-500">{isRtl ? "نام وندور" : "Vendor name"}</div>
          <div className="text-lg font-semibold truncate">{title}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/dashboard/companies">
            <Button size="small">{isRtl ? "بازگشت" : "Back"}</Button>
          </Link>
          <div className="text-xs text-gray-500">{isRtl ? `شناسه: ${vendorId}` : `ID: ${vendorId}`}</div>
        </div>
      </div>

      {/* Body */}
      {vendorQuery.isLoading ? (
        <div className="flex justify-center py-10">
          <Spin />
        </div>
      ) : vendorQuery.isError ? (
        <Alert type="error" showIcon message={isRtl ? "خطا در دریافت اطلاعات" : "Failed to load data"} />
      ) : (
        <div className="space-y-3">
          <Collapse
            defaultActiveKey={["base"]}
            className="bg-white"
            items={[
              {
                key: "base",
                label: isRtl ? "اطلاعات اولیه" : "Basic information",
                children: <BaseInfoSection vendor={vendor!} />,
              },
              {
                key: "activities",
                label: isRtl ? "حوزه فعالیت" : "Activities",
                children: <ActivitiesSection vendorId={vendorId} />,
              },
              {
                key: "related",
                label: isRtl ? "افراد مرتبط" : "Related persons",
                children: <RelatedPersonsSection vendorId={vendorId} />,
              },
              {
                key: "agencies",
                label: isRtl ? "نمایندگی ها" : "Agencies",
                children: <AgenciesSection vendorId={vendorId} />,
              },
              {
                key: "brands",
                label: isRtl ? "برند ها" : "Brands",
                children: <BrandsSection vendorId={vendorId} />,
              },
              {
                key: "addresses",
                label: isRtl ? "آدرس ها" : "Addresses",
                children: <AddressesSection vendorId={vendorId} />,
              },
              {
                key: "documents",
                label: isRtl ? "مستندات" : "Documents",
                children: <DocumentsSection vendorId={vendorId} />,
              },
              {
                key: "banking",
                label: isRtl ? "اطلاعات بانکی" : "Banking",
                children: <BankingSection vendorId={vendorId} />,
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}


