// components/common/ConfirmDeleteModal.tsx
"use client";

import React from "react";
import { Modal } from "antd";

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
    return (
        <Modal
            open={open}
            title={title}
            okText="بله، حذف شود"
            cancelText="خیر"
            onOk={onConfirm}
            onCancel={onCancel}
            centered
        >
            {content}
        </Modal>
    );
}
