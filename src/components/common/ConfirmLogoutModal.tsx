"use client";

import React from "react";
import { Modal } from "antd";
import { useLocale, useTranslations } from "next-intl";

type Props = {
    open: boolean;
    onCancel: () => void;
    onConfirm: () => void;
    confirmLoading?: boolean;
    // در صورت نیاز می‌توانید متن‌ها را override کنید
    titleText?: string;
    contentText?: string;
    okTextOverride?: string;
    cancelTextOverride?: string;
};

export default function ConfirmLogoutModal({
                                               open,
                                               onCancel,
                                               onConfirm,
                                               confirmLoading = false,
                                               titleText,
                                               contentText,
                                               okTextOverride,
                                               cancelTextOverride,
                                           }: Props) {
    const locale = useLocale();
    const t = useTranslations("dashboard"); // کلیدها را در messages اضافه کنید: confirmLogoutTitle, confirmLogoutContent, yes, no

    const isFa = locale === "fa";

    const title =
        titleText ?? t("confirmLogoutTitle", { default: "تأیید خروج" });
    const content =
        contentText ??
        t("confirmLogoutContent", {
            default: "آیا برای خروج مطمئن هستید؟",
        });

    const okText =
        okTextOverride ??
        t("yes", { default: isFa ? "بله" : "Yes" });
    const cancelText =
        cancelTextOverride ??
        t("no", { default: isFa ? "خیر" : "No" });

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            onOk={onConfirm}
            okButtonProps={{ danger: true, loading: confirmLoading }}
            okText={okText}
            cancelText={cancelText}
            title={title}
            centered
            destroyOnClose
        >
            <div dir={isFa ? "rtl" : "ltr"}>{content}</div>
        </Modal>
    );
}
