// src/app/[locale]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
    Tabs,
    Button,
    Input,
    Select,
} from 'antd';
import { FaEnvelope, FaPhone } from 'react-icons/fa';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CountryFlag from 'react-country-flag';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import {
    useCaptcha,
    useCaptchaImage,
    useSendMobileCode,
    useSendEmailCode,
    useOtpLogin,
} from '@/hooks/useAuth';
import CaptchaField from '@/components/auth/CaptchaField';
import { toastSuccess } from '@/lib/toast';
import { useQueryClient } from "@tanstack/react-query";
import { getMe } from "@/api/auth/authService";
import type { AuthMeResponse } from "@/types/types";

// Form data types
interface EmailForm {
    email: string;
    captcha_text: string;
    otp: string;
}
interface PhoneForm {
    phone: string;
    captcha_text: string;
    otpPhone: string;
}


export default function AuthPage() {
    const t = useTranslations('auth');
    const locale = useLocale() as 'fa' | 'en';
    const router = useRouter();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const changeLocale = (l: 'fa' | 'en') =>
        router.replace(pathname, { locale: l });

    const emailSchema = yup.object({
        email: yup
            .string()
            .email(t('errorEmailInvalid'))
            .required(t('errorEmailRequired')),
        captcha_text: yup
            .string()
            .length(5, t('errorCaptchaInvalid'))
            .required(t('errorCaptchaRequired')),
        otp: yup
            .string()
            .length(5, t('errorOtpInvalid'))
            .required(t('errorOtpRequired')),
    });


    const phoneSchema = yup.object({
        phone: yup
            .string()
            .matches(/^09\d{9}$/, t('errorPhoneInvalid'))
            .required(t('errorPhoneRequired')),
        captcha_text: yup
            .string()
            .length(5, t('errorCaptchaInvalid'))
            .required(t('errorCaptchaRequired')),
        otpPhone: yup
            .string()
            .length(5, t('errorOtpInvalid'))
            .required(t('errorOtpRequired')),
    });

    // Captcha hooks
    const { data: captcha, isFetching, refetch } = useCaptcha();
    const { data: captchaSrc, isLoading: imgLoading } = useCaptchaImage(
        captcha?.captcha_key
    );
    const loadingCaptcha = isFetching || imgLoading;

    // Auth mutations
    const sendMobileCode = useSendMobileCode();
    const sendEmailCode = useSendEmailCode();
    const otpLogin = useOtpLogin();

    // Cooldown timers (in seconds)
    const [emailTimer, setEmailTimer] = useState(0);
    const [smsTimer, setSmsTimer] = useState(0);

    // Tick down emailTimer once per second
    useEffect(() => {
        if (emailTimer <= 0) return;
        const id = setInterval(() => setEmailTimer((s) => s - 1), 1000);
        return () => clearInterval(id);
    }, [emailTimer]);

    // Tick down smsTimer once per second
    useEffect(() => {
        if (smsTimer <= 0) return;
        const id = setInterval(() => setSmsTimer((s) => s - 1), 1000);
        return () => clearInterval(id);
    }, [smsTimer]);

    // Forms
    const {
        control: controlEmail,
        handleSubmit: handleEmailSubmit,
        trigger: triggerEmail,
        getValues: getEmailValues,
        formState: { errors: errEmail },
    } = useForm<EmailForm>({
        resolver: yupResolver(emailSchema),
        defaultValues: { email: '', captcha_text: '', otp: '' },
    });
    const {
        control: controlPhone,
        handleSubmit: handlePhoneSubmit,
        trigger: triggerPhone,
        getValues: getPhoneValues,
        formState: { errors: errPhone },
    } = useForm<PhoneForm>({
        resolver: yupResolver(phoneSchema),
        defaultValues: { phone: '', captcha_text: '', otpPhone: '' },
    });

    // Send email code
    const handleEmailSend = async () => {
        if (!(await triggerEmail(['email', 'captcha_text']))) return;
        const { email, captcha_text } = getEmailValues();
        await sendEmailCode.mutateAsync({
            email,
            captcha_key: captcha!.captcha_key,
            captcha_text,
        }).then(()=>{
            toastSuccess(t('sendEmailDone'));
            setEmailTimer(120);}
        ).catch(()=>refetch());

    };

    // Send SMS code
    const handleSmsClick = async () => {
        if (!(await triggerPhone(['phone', 'captcha_text']))) return;
        const { phone, captcha_text } = getPhoneValues();
        await sendMobileCode.mutateAsync({
            phonenumber: phone,
            captcha_key: captcha!.captcha_key,
            captcha_text,
        }).then(()=>{
            toastSuccess(t('sendSmsDone'));
            setSmsTimer(120);
        }).catch(()=>{refetch()});

    };

    // Login handlers
    const onEmailLogin = handleEmailSubmit((d) =>
        otpLogin.mutate(
            { email: d.email, otp: d.otp },
            {
                onSuccess: async () => {
                    try {
                        const me = await queryClient.fetchQuery<AuthMeResponse>({
                            queryKey: ["me"],
                            queryFn: getMe,
                        });

                        const hasRoles = me.roles && me.roles.length > 0;

                        router.push(
                            hasRoles
                                ? `${locale}/admin/dashboard`
                                : `${locale}/dashboard`
                        );
                    } catch (e) {
                        router.push(`${locale}/dashboard`);
                    }
                },
            }
        )
    );


    const onPhoneLogin = handlePhoneSubmit((d) =>
        otpLogin.mutate(
            { phonenumber: d.phone, otp: d.otpPhone },
            {
                onSuccess: async () => {
                    try {
                        const me = await queryClient.fetchQuery<AuthMeResponse>({
                            queryKey: ["me"],
                            queryFn: getMe,
                        });

                        const hasRoles = me.roles && me.roles.length > 0;

                        router.push(
                            hasRoles
                                ? `${locale}/admin/dashboard`
                                : `${locale}/dashboard`
                        );
                    } catch (e) {
                        router.push(`${locale}/dashboard`);
                    }
                },
            }
        )
    );

    // Loading flags
    const sendingEmail = sendEmailCode.status === 'pending';
    const sendingSms = sendMobileCode.status === 'pending';
    const loggingIn = otpLogin.status === 'pending';

    // Format MM:SS
    const format = (sec: number) => {
        const m = Math.floor(sec / 60)
            .toString()
            .padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // Tab items
    const items: Parameters<typeof Tabs>[0]['items'] = [
        {
            key: 'email',
            label: (
                <span className="flex items-center gap-1">
          <FaEnvelope /> {t('tabEmail')}
        </span>
            ),
            children: (
                <form onSubmit={onEmailLogin} className="flex flex-col gap-3">
                    {/* Email */}
                    <Controller
                        name="email"
                        control={controlEmail}
                        render={({ field }) => (
                            <div>
                                <label className="block mb-1 text-sm font-semibold">
                                    {t('email')}
                                </label>
                                <Input {...field} size="large" dir="ltr" />
                                {errEmail.email && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errEmail.email.message}
                                    </p>
                                )}
                            </div>
                        )}
                    />

                    {/* Captcha */}
                    <Controller
                        name="captcha_text"
                        control={controlEmail}
                        render={({ field }) => (
                            <CaptchaField
                                field={field}
                                error={errEmail.captcha_text?.message}
                                imgSrc={captchaSrc}
                                loading={loadingCaptcha}
                                onRefresh={refetch}
                                locale={locale}
                            />
                        )}
                    />

                    {/* Send Code */}
                    <Button
                        onClick={handleEmailSend}
                        loading={sendingEmail}
                        disabled={loadingCaptcha || emailTimer > 0}
                        className="!bg-main-yellow !border-mainYellow !text-mainGreen"
                    >
                        {emailTimer > 0 ? format(emailTimer) : t('sendEmail')}
                    </Button>

                    {/* OTP */}
                    <Controller
                        name="otp"
                        control={controlEmail}
                        render={({ field }) => (
                            <div>
                                <label className="block mb-1 text-sm font-semibold">
                                    {t('otp')}
                                </label>
                                <Input {...field} size="large" dir="ltr" />
                                {errEmail.otp && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errEmail.otp.message}
                                    </p>
                                )}
                            </div>
                        )}
                    />

                    <Button
                        htmlType="submit"
                        type="primary"
                        className="w-full !bg-mainGreen"
                        loading={loggingIn}
                    >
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
                <form onSubmit={onPhoneLogin} className="flex flex-col gap-3">
                    {/* Phone */}
                    <Controller
                        name="phone"
                        control={controlPhone}
                        render={({ field }) => (
                            <div>
                                <label className="block mb-1 text-sm font-semibold">
                                    {t('phone')}
                                </label>
                                <Input {...field} size="large" dir="ltr" />
                                {errPhone.phone && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errPhone.phone.message}
                                    </p>
                                )}
                            </div>
                        )}
                    />

                    {/* Captcha */}
                    <Controller
                        name="captcha_text"
                        control={controlPhone}
                        render={({ field }) => (
                            <CaptchaField
                                field={field}
                                error={errPhone.captcha_text?.message}
                                imgSrc={captchaSrc}
                                loading={loadingCaptcha}
                                onRefresh={refetch}
                                locale={locale}
                            />
                        )}
                    />

                    {/* Send SMS */}
                    <Button
                        onClick={handleSmsClick}
                        loading={sendingSms}
                        disabled={loadingCaptcha || smsTimer > 0}
                        className="!bg-main-yellow !border-mainYellow !text-mainGreen"
                    >
                        {smsTimer > 0 ? format(smsTimer) : t('sendSms')}
                    </Button>

                    {/* OTP */}
                    <Controller
                        name="otpPhone"
                        control={controlPhone}
                        render={({ field }) => (
                            <div>
                                <label className="block mb-1 text-sm font-semibold">
                                    {t('otp')}
                                </label>
                                <Input {...field} size="large" dir="ltr" />
                                {errPhone.otpPhone && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errPhone.otpPhone.message}
                                    </p>
                                )}
                            </div>
                        )}
                    />

                    <Button
                        htmlType="submit"
                        type="primary"
                        className="w-full !bg-mainGreen"
                        loading={loggingIn}
                    >
                        {t('login')}
                    </Button>
                </form>
            ),
        },
    ];

    return (
        <div className="min-h-screen flex items-center justify-center relative">
            <Image
                src="/mainBackground.jpg"
                alt=""
                fill
                priority
                className="object-cover -z-10"
            />
            <div className="absolute inset-0 bg-white/95 -z-10" />

            <div className="bg-white rounded-lg shadow-lg flex overflow-hidden max-w-5xl w-full mx-4">
                <div className="hidden lg:block lg:w-1/2 relative">
                    <Image
                        src="/bannerImage.jpg"
                        alt=""
                        fill
                        className="object-cover"
                    />
                </div>

                <div
                    className="w-full lg:w-1/2 p-8 flex flex-col"
                    dir={locale === 'fa' ? 'rtl' : 'ltr'}
                >
                    <header className="flex justify-between items-center mb-6">
                        <Image
                            src="/bakhtarLogo.png"
                            alt="Bakhtar"
                            width={150}
                            height={40}
                        />
                        <Select
                            value={locale}
                            onChange={changeLocale}
                            className="w-28"
                            options={[
                                {
                                    value: 'fa',
                                    label: (
                                        <span className="flex items-center gap-1"><CountryFlag countryCode="IR" svg style={{ width: 20 }} />{' '}FA</span>
                                    ),
                                },
                                {
                                    value: 'en',
                                    label: (
                                        <span className="flex items-center gap-1"><CountryFlag countryCode="GB" svg style={{ width: 20 }} />{' '}EN</span>
                                    ),
                                },
                            ]}
                        />
                    </header>

                    <h2 className="text-xl font-bold text-center mb-4">{t('title')}</h2>
                    <Tabs defaultActiveKey="email" items={items} className="w-full" />
                </div>
            </div>
        </div>
    );
}
