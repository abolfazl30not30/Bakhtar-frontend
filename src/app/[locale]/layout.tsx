import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import type {Metadata} from "next";
import {Providers} from "@/components/Providers";
import "../../styles/globals.css"
import {iranSans, robotoCondensed} from '@/utils/fonts';
import React from "react";

export const metadata: Metadata = {
    title: "Bakhtar",
    description: "Connects you directly with professors",
};

export default async function LocaleLayout({
                                               children,
                                               params
                                           }: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {

    const {locale} = await params;
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    return (
        <html lang={locale} dir={locale === 'fa' ? 'rtl' : 'ltr'}  className={`${iranSans.variable} ${robotoCondensed.variable} ${iranSans.className}`} >
        <body>
        <NextIntlClientProvider>
            <Providers>
                {children}
            </Providers>
        </NextIntlClientProvider>
        </body>
        </html>
    );
}