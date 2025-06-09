'use client';

import Image from 'next/image';
import { Tabs, Button, Input, Select, message } from 'antd';
import { FaEnvelope, FaPhone } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CountryFlag from 'react-country-flag';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';

/* ---------------- validation ---------------- */
const emailSchema = yup.object({
    email: yup.string().email().required(),
    otp: yup.string().length(6).required(),
});
const phoneSchema = yup.object({
    phone: yup.string().matches(/^09\d{9}$/).required(),
    otpPhone: yup.string().length(6).required(),
});

export default function AuthPage() {
    const t = useTranslations('auth');
    const locale = useLocale() as 'fa' | 'en';
    const router = useRouter();
    const pathname = usePathname();

    /* -------- RHF instances -------- */
    const {
        register: regEmail,
        handleSubmit: submitEmail,
        formState: { errors: errEmail },
    } = useForm({ resolver: yupResolver(emailSchema) });

    const {
        register: regPhone,
        handleSubmit: submitPhone,
        formState: { errors: errPhone },
    } = useForm({ resolver: yupResolver(phoneSchema) });

    const sendCode = () => message.success('کد ارسال شد');

    /* ---------------- Tabs ---------------- */
    const items: Parameters<typeof Tabs>[0]['items'] = [
        {
            key: 'email',
            label: (
                <span className="flex items-center gap-1">
          <FaEnvelope /> {t('tabEmail')}
        </span>
            ),
            children: (
                <form onSubmit={submitEmail(d => console.log(d))} className="flex flex-col gap-3">
                    {/* email */}
                    <div>
                        <label className="block mb-1 text-sm font-semibold">{t('email')}</label>
                        <Input {...regEmail('email')} size="large" dir="ltr" />
                        {errEmail.email && (
                            <p className="text-red-500 text-xs mt-1">{errEmail.email.message}</p>
                        )}
                    </div>

                    {/* otp */}
                    <div>
                        <label className="block mb-1 text-sm font-semibold">{t('otp')}</label>
                        <Input {...regEmail('otp')} size="large" dir="ltr" />
                        {errEmail.otp && (
                            <p className="text-red-500 text-xs mt-1">{errEmail.otp.message}</p>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={sendCode}
                            className="!bg-main-yellow !border-mainYellow !text-mainGreen"
                        >
                            {t('sendEmail')}
                        </Button>
                        <Input placeholder={t('otp')} size="large" dir="ltr" />
                    </div>

                    <Button htmlType="submit" type="primary" className="w-full !bg-mainGreen">
                        {t('login')}
                    </Button>
                </form>
            ),
        },
        {
            key: 'phone',
            label: (
                <span className="flex items-center gap-1">
          <FaPhone /> {t('tabPhone')}
        </span>
            ),
            children: (
                <form onSubmit={submitPhone(d => console.log(d))} className="flex flex-col gap-3">
                    {/* phone */}
                    <div>
                        <label className="block mb-1 text-sm font-semibold">{t('phone')}</label>
                        <Input {...regPhone('phone')} size="large" dir="ltr" />
                        {errPhone.phone && (
                            <p className="text-red-500 text-xs mt-1">{errPhone.phone.message}</p>
                        )}
                    </div>

                    {/* otpPhone */}
                    <div>
                        <label className="block mb-1 text-sm font-semibold">{t('otp')}</label>
                        <Input {...regPhone('otpPhone')} size="large" dir="ltr" />
                        {errPhone.otpPhone && (
                            <p className="text-red-500 text-xs mt-1">{errPhone.otpPhone.message}</p>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={sendCode}
                            className="!bg-main-yellow !border-mainYellow !text-mainGreen"
                        >
                            {t('sendSms')}
                        </Button>
                        <Input placeholder={t('otp')} size="large" dir="ltr" />
                    </div>

                    <Button htmlType="submit" type="primary" className="w-full !bg-mainGreen">
                        {t('login')}
                    </Button>
                </form>
            ),
        },
    ];

    /* change locale (router push) */
    const changeLocale = (l: 'fa' | 'en') => router.replace(pathname, { locale: l });

    return (
        <div className="min-h-screen flex items-center justify-center relative">
            <Image src="/mainBackground.jpg" alt="" fill priority className="object-cover -z-10" />
            <div className="absolute inset-0 bg-white/95 -z-10" />

            <div className="bg-white rounded-lg shadow-lg flex overflow-hidden max-w-5xl w-full mx-4">
                <div className="hidden lg:block lg:w-1/2 relative">
                    <Image src="/bannerImage.jpg" alt="" fill className="object-cover" />
                </div>

                <div className="w-full lg:w-1/2 p-8 flex flex-col">
                    {/* header */}
                    <header className="flex justify-between items-center mb-6">
                        <Image src="/bakhtarLogo.png" alt="Bakhtar" width={150} height={40} />
                        <Select
                            value={locale}
                            onChange={changeLocale}
                            className="w-28"
                            options={[
                                {
                                    value: 'fa',
                                    label: (
                                        <span className="flex items-center gap-1">
                      <CountryFlag countryCode="IR" svg style={{ width: 20 }} /> FA
                    </span>
                                    ),
                                },
                                {
                                    value: 'en',
                                    label: (
                                        <span className="flex items-center gap-1">
                      <CountryFlag countryCode="GB" svg style={{ width: 20 }} /> EN
                    </span>
                                    ),
                                },
                            ]}
                        />
                    </header>

                    <h2 className="text-xl font-bold text-center mb-4">{t('title')}</h2>

                    <Tabs defaultActiveKey="email" items={items} className="w-full" />

                    <p className="text-center mt-6 text-sm">
                        {t('noAccount')}{' '}
                        <a href="#" className="text-sideGreen hover:underline">
                            {t('register')}
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}
