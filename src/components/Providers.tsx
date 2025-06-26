"use client";

import React from "react";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {AntdRegistry} from "@ant-design/nextjs-registry";
import {ConfigProvider} from "antd";
import {makeTheme} from '@/utils/themConfigAnt';
import {ToastContainer} from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import {useLocale} from 'next-intl';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },

    },
});

export function Providers({children}: { children: React.ReactNode }) {
    const locale = useLocale();
    return (
        <QueryClientProvider client={queryClient}>
            <AntdRegistry>
                <ConfigProvider theme={makeTheme(locale)} direction={locale === 'fa' ? 'rtl' : 'ltr'}>
                    {children}
                    <ToastContainer newestOnTop closeOnClick draggable/>
                </ConfigProvider>
            </AntdRegistry>
        </QueryClientProvider>
    );
}
