// src/app/[locale]/auth/page.tsx – FULL PAGE (using typed form interfaces)
"use client";

import Image from "next/image";
import {
    Tabs,
    Button,
    Input,
    Select,
} from "antd";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import CountryFlag from "react-country-flag";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import {
    useCaptcha,
    useCaptchaImage,
    useSendMobileCode,
    useSendEmailCode,
    useOtpLogin
} from "@/hooks/useAuth";
import CaptchaField from "@/components/auth/CaptchaField";
import {toastSuccess} from "@/lib/toast";

// Define form data types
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

// Validation schemas
const emailSchema: yup.ObjectSchema<EmailForm> = yup.object({
    email: yup.string().email().required(),
    captcha_text: yup.string().length(5).required(),
    otp: yup.string().length(5).required()
});
const phoneSchema: yup.ObjectSchema<PhoneForm> = yup.object({
    phone: yup.string().matches(/^09\d{9}$/).required(),
    captcha_text: yup.string().length(5).required(),
    otpPhone: yup.string().length(5).required()
});

export default function AuthPage() {
    const t = useTranslations("auth");
    const locale = useLocale() as "fa" | "en";
    const router = useRouter();
    const pathname = usePathname();
    const changeLocale = (l: "fa" | "en") => router.replace(pathname, { locale: l });

    // Captcha hooks
    const { data: captcha, isFetching, refetch } = useCaptcha();
    const { data: captchaSrc, isLoading: imgLoading } = useCaptchaImage(captcha?.captcha_key);
    console.log(typeof captchaSrc)
    // Auth mutations
    const sendMobileCode = useSendMobileCode();
    const sendEmailCode = useSendEmailCode();
    const otpLogin = useOtpLogin();

    // Email form
    const {
        control: controlEmail,
        handleSubmit: handleEmailSubmit,
        trigger: triggerEmail,
        getValues: getEmailValues,
        formState: { errors: errEmail }
    } = useForm<EmailForm>({
        resolver: yupResolver(emailSchema),
        defaultValues: { email: "", captcha_text: "", otp: "" }
    });
    // Phone form
    const {
        control: controlPhone,
        handleSubmit: handlePhoneSubmit,
        trigger: triggerPhone,
        getValues: getPhoneValues,
        formState: { errors: errPhone }
    } = useForm<PhoneForm>({
        resolver: yupResolver(phoneSchema),
        defaultValues: { phone: "", captcha_text: "", otpPhone: "" }
    });

    // Send email code
    const handleEmailSend = async () => {
        const valid = await triggerEmail(["email", "captcha_text"]);
        if (!valid) return;
        const { email, captcha_text } = getEmailValues();
        await sendEmailCode.mutateAsync({ email, captcha_key: captcha!.captcha_key, captcha_text });
        toastSuccess(t("sendEmailDone"));
    };
    // Send SMS code
    const handleSmsClick = async () => {
        const valid = await triggerPhone(["phone", "captcha_text"]);
        if (!valid) return;
        const { phone, captcha_text } = getPhoneValues();
        await sendMobileCode.mutateAsync({ phonenumber: phone, captcha_key: captcha!.captcha_key, captcha_text });
        toastSuccess(t("sendSmsDone"));
    };

    // Login handlers
    const onEmailLogin = (data: EmailForm) =>
        otpLogin.mutate(data, { onSuccess: () => router.push(`/${locale}/dashboard`) });
    const onPhoneLogin = (data: PhoneForm) =>
        otpLogin.mutate(
            { phonenumber: data.phone, otp: data.otpPhone },
            { onSuccess: () => router.push(`/${locale}/dashboard`) }
        );

    // loading flags
    const sendingEmail = sendEmailCode.status === "pending";
    const sendingSms = sendMobileCode.status === "pending";
    const loggingIn = otpLogin.status === "pending";

    // Tabs items
    const items: Parameters<typeof Tabs>[0]["items"] = [
        {
            key: "email",
            label: <span className="flex items-center gap-1"><FaEnvelope />{t("tabEmail")}</span>,
            children: (
                <form onSubmit={handleEmailSubmit(onEmailLogin)} className="flex flex-col gap-3">
                    {/* Email */}
                    <Controller name="email" control={controlEmail} render={({ field }) => (
                        <div>
                            <label className="block mb-1 text-sm font-semibold">{t("email")}</label>
                            <Input {...field} size="large" dir="ltr" />
                            {errEmail.email && <p className="text-red-500 text-xs mt-1">{errEmail.email.message}</p>}
                        </div>
                    )} />
                    {/* Captcha */}
                    <Controller name="captcha_text" control={controlEmail} render={({ field }) => (
                        <CaptchaField
                            field={field}
                            error={errEmail.captcha_text?.message}
                            imgSrc={captchaSrc}
                            loading={isFetching || imgLoading}
                            onRefresh={refetch}
                        />
                    )} />
                    {/* Send email code */}
                    <Button onClick={handleEmailSend} loading={sendingEmail} className="!bg-main-yellow !border-mainYellow !text-mainGreen" disabled={isFetching}>{t("sendEmail")}</Button>
                    {/* OTP */}
                    <Controller name="otp" control={controlEmail} render={({ field }) => (
                        <div>
                            <label className="block mb-1 text-sm font-semibold">{t("otp")}</label>
                            <Input {...field} size="large" dir="ltr" />
                            {errEmail.otp && <p className="text-red-500 text-xs mt-1">{errEmail.otp.message}</p>}
                        </div>
                    )} />
                    <Button htmlType="submit" type="primary" className="w-full !bg-mainGreen" loading={loggingIn}>{t("login")}</Button>
                </form>
            )
        },
        {
            key: "phone",
            label: <span className="flex items-center gap-1"><FaPhone />{t("tabPhone")}</span>,
            children: (
                <form onSubmit={handlePhoneSubmit(onPhoneLogin)} className="flex flex-col gap-3">
                    {/* Phone */}
                    <Controller name="phone" control={controlPhone} render={({ field }) => (
                        <div>
                            <label className="block mb-1 text-sm font-semibold">{t("phone")}</label>
                            <Input {...field} size="large" dir="ltr" />
                            {errPhone.phone && <p className="text-red-500 text-xs mt-1">{errPhone.phone.message}</p>}
                        </div>
                    )} />
                    {/* Captcha */}
                    <Controller name="captcha_text" control={controlPhone} render={({ field }) => (
                        <CaptchaField
                            field={field}
                            error={errPhone.captcha_text?.message}
                            imgSrc={captchaSrc}
                            loading={isFetching || imgLoading}
                            onRefresh={refetch}
                        />
                    )} />
                    {/* Send SMS code */}
                    <Button onClick={handleSmsClick} loading={sendingSms} className="!bg-main-yellow !border-mainYellow !text-mainGreen" disabled={isFetching}>{t("sendSms")}</Button>
                    {/* OTP */}
                    <Controller name="otpPhone" control={controlPhone} render={({ field }) => (
                        <div>
                            <label className="block mb-1 text-sm font-semibold">{t("otp")}</label>
                            <Input {...field} size="large" dir="ltr" />
                            {errPhone.otpPhone && <p className="text-red-500 text-xs mt-1">{errPhone.otpPhone.message}</p>}
                        </div>
                    )} />
                    <Button htmlType="submit" type="primary" className="w-full !bg-mainGreen" loading={loggingIn}>{t("login")}</Button>
                </form>
            )
        }
    ];

    return (
        <div className="min-h-screen flex items-center justify-center relative">
            <Image src="/mainBackground.jpg" alt="" fill priority className="object-cover -z-10" />
            <div className="absolute inset-0 bg-white/95 -z-10" />

            <div className="bg-white rounded-lg shadow-lg flex overflow-hidden max-w-5xl w-full mx-4">
                <div className="hidden lg:block lg:w-1/2 relative">
                    <Image src="/bannerImage.jpg" alt="" fill className="object-cover" />
                </div>

                <div className="w-full lg:w-1/2 p-8 flex flex-col" dir={locale === 'fa' ? 'rtl' : 'ltr'}>
                    <header className="flex justify-between items-center mb-6">
                        <Image src="/bakhtarLogo.png" alt="Bakhtar" width={150} height={40} />
                        <Select
                            value={locale}
                            onChange={changeLocale}
                            className="w-28"
                            options={[
                                { value: 'fa', label: (<span className="flex items-center gap-1"><CountryFlag countryCode="IR" svg style={{width:20}}/> FA</span>) },
                                { value: 'en', label: (<span className="flex items-center gap-1"><CountryFlag countryCode="GB" svg style={{width:20}}/> EN</span>) }
                            ]}
                        />
                    </header>

                    <h2 className="text-xl font-bold text-center mb-4">{t("title")}</h2>

                    <Tabs defaultActiveKey="email" items={items} className="w-full" />

                    <p className="text-center mt-6 text-sm">
                        {t("noAccount")} <a href="#" className="text-sideGreen hover:underline">{t("register")}</a>
                    </p>
                </div>
            </div>
        </div>
    );
}
