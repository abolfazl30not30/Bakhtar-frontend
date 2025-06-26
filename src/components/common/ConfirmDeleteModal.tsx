// components/common/ConfirmDeleteModal.tsx
"use client";

import React from "react";
import { Modal } from "antd";
import {useTranslations} from "use-intl";

interface ConfirmDeleteModalProps {
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    title?: string;
    content?: string;
}

export default function ConfirmDeleteModal({
                                               open,
                                               onConfirm,
                                               onCancel,
                                               title = "تأیید حذف",
                                               content = "آیا از حذف این مورد مطمئن هستید؟",
                                           }: ConfirmDeleteModalProps) {
    const t = useTranslations("conformDeleteModal")
    return (
        <Modal
            open={open}
            title={title}
            okText={t("yes")}
            cancelText={t("no")}
            onOk={onConfirm}
            onCancel={onCancel}
            centered
        >
            {content}
        </Modal>
    );
}
