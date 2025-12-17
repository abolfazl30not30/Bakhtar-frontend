"use client";

import React from "react";
import { Alert, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useLocale, useTranslations } from "next-intl";
import { downloadFile } from "@/api/files/fileService";
import { toastError } from "@/lib/toast";
import { useDocuments } from "@/hooks/documents/useDocuments";
import type { Document } from "@/types/types";

type Props = { vendorId: number };

export default function DocumentsSection({ vendorId }: Props) {
  const locale = useLocale() as "fa" | "en";
  const isRtl = locale === "fa";
  const t = useTranslations("documents");

  const q = useDocuments(vendorId);
  const items = (q.data ?? []) as Document[];

  const rows = items.map((d) => ({
    id: d.id,
    type_label: locale === "fa" ? d.document_type.title : d.document_type.en_title,
    filename: d.filename,
    comments: d.comments,
  }));

  const columns: ColumnsType<(typeof rows)[number]> = [
    { title: t("table.docType"), dataIndex: "type_label" },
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


