// src/components/auth/CaptchaField.tsx
"use client";

import React from "react";
import Image from "next/image";
import { Input, Button, Row, Col, Spin, Tooltip } from "antd";
import { FaSyncAlt } from "react-icons/fa";
import { ControllerRenderProps } from "react-hook-form";
import { useTranslations } from "next-intl";

interface CaptchaFieldProps {
    field: ControllerRenderProps;
    error?: string;
    imgSrc?: string;
    loading: boolean;
    onRefresh: () => void;
}

export default function CaptchaField({
                                         field,
                                         error,
                                         imgSrc,
                                         loading,
                                         onRefresh,
                                     }: CaptchaFieldProps) {
    const t = useTranslations("auth");

    return (
        <div>
            <label className="block mb-1 text-sm font-semibold">{t('captcha')}</label>
            <Row gutter={8} align="middle">
                <Col flex="auto">
                    <Input {...field} size="large" dir="ltr" />
                </Col>
                <Col flex="120px">
                    {loading ? (
                        <Spin />
                    ) : (
                        <Tooltip title={t('refresh')}>
                            <Image
                                src={imgSrc || "/placeholder.png"}
                                alt="captcha"
                                width={120}
                                height={40}
                                className="cursor-pointer rounded"
                                onClick={onRefresh}
                            />
                        </Tooltip>
                    )}
                </Col>
                <Col>
                    <Button icon={<FaSyncAlt />} onClick={onRefresh} disabled={loading} />
                </Col>
            </Row>
            {error && (
                <p className="text-red-500 text-xs mt-1">{error}</p>
            )}
        </div>
    );
}