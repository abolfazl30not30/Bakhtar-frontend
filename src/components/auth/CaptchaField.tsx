// src/components/auth/CaptchaField.tsx
'use client';

import React from 'react';
import { Row, Col, Input, Button, Spin, Tooltip } from 'antd';
import { FaSyncAlt } from 'react-icons/fa';
import { ControllerRenderProps, FieldValues, Path } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

export interface CaptchaFieldProps<TFieldValues extends FieldValues> {
    /** the RHF field controller passed in from <Controller> */
    field: ControllerRenderProps<TFieldValues, Path<TFieldValues>>;
    /** any validation error message */
    error?: string;
    /** object-URL or URL string for the captcha image */
    imgSrc?: string;
    /** true while fetching key or blob */
    loading?: boolean;
    /** call to refetch key + image */
    onRefresh: () => void;
    /** current locale, for any RTL/LTR tweaking if needed */
    locale?: 'fa' | 'en';
}

export default function CaptchaField<
    TFieldValues extends FieldValues = FieldValues
    >({
          field,
          error,
          imgSrc,
          loading,
          onRefresh,
      }: CaptchaFieldProps<TFieldValues>) {
    const t = useTranslations('auth');

    return (
        <div>
            <label className="block mb-1 text-sm font-semibold">{t('captcha')}</label>
            <Row gutter={8} align="middle">
                <Col flex="auto">
                    <Input
                        {...field}
                        size="large"
                        dir="ltr"
                        placeholder={t('captcha')}
                    />
                </Col>
                <Col className="mt-2" flex="120px">
                    {loading ? (
                        <Spin />
                    ) : imgSrc ? (
                        <Tooltip title={t('refresh')} placement="top">
                            <Image
                                src={imgSrc}
                                alt="captcha"
                                width={120}
                                height={40}
                                className="cursor-pointer rounded"
                                onClick={onRefresh}
                            />
                        </Tooltip>
                    ) : null}
                </Col>
                <Col>
                    <Button
                        icon={<FaSyncAlt />}
                        onClick={onRefresh}
                        disabled={loading}
                    />
                </Col>
            </Row>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}
