"use client";

import Image from "next/image";
import {Link, useRouter, usePathname} from "@/i18n/navigation";
import {useLocale, useTranslations} from "next-intl";
import {
    Menu,
    Select,
    Drawer,
    Button,
    message
} from "antd";
import {MenuOutlined} from "@ant-design/icons";
import CountryFlag from "react-country-flag";
import {
    AiOutlineInfoCircle,
    AiOutlineAppstore,
    AiOutlineTeam,
    AiOutlineShopping,
    AiOutlineHome,
    AiOutlineFileText,
    AiOutlineFileDone,
    AiOutlineBank
} from "react-icons/ai";
import clsx from "clsx";
import React, {useState} from "react";
import useBreakpoint from "antd/es/grid/hooks/useBreakpoint";
import {toastSuccess} from "@/lib/toast";

/* helper for translations */
const tx = (ns: string) => useTranslations(ns);

export default function DashboardLayout({children}: {children: React.ReactNode}) {
    /* ---------- locale / routing ---------- */
    const router      = useRouter();
    const pathname    = usePathname();          // "/dashboard/initial-info" (بدون locale)
    const locale      = useLocale();
    const trDash      = tx("dashboard");
    const isRtl       = locale === "fa";
    const currentSlug = pathname.split("/").pop() || "initial-info";

    /* ---------- step list ---------- */
    const STEPS = [
        {key: "initial-info", label: trDash("steps.initialInfo"), icon: <AiOutlineInfoCircle fontSize="1.2rem" />},
        {key: "activity",     label: trDash("steps.activity"),    icon: <AiOutlineAppstore  fontSize="1.2rem" />},
        {key: "related",      label: trDash("steps.related"),     icon: <AiOutlineTeam      fontSize="1.2rem" />},
        {key: "brands",       label: trDash("steps.brands"),      icon: <AiOutlineShopping  fontSize="1.2rem" />},
        {key: "agencies",     label: trDash("steps.agencies"),    icon: <AiOutlineHome      fontSize="1.2rem" />},
        {key: "addresses",    label: trDash("steps.addresses"),   icon: <AiOutlineFileText  fontSize="1.2rem" />},
        {key: "documents",    label: trDash("steps.documents"),   icon: <AiOutlineFileDone  fontSize="1.2rem" />},
        {key: "banking",      label: trDash("steps.banking"),     icon: <AiOutlineBank      fontSize="1.2rem" />}
    ];

    /* ---------- Menu items (یکسان برای سایدبار و دراور) ---------- */
    const menuItems = STEPS.map(({key, label, icon}) => ({
        key,
        label: (
            <Link href={`/dashboard/${key}`}>
                <div className="w-full h-full flex items-center gap-2">
                    {icon}
                    <span>{label}</span>
                </div>
            </Link>
        ),
        className: clsx(
            "!p-4 !mb-2 !border !border-white !rounded-lg !text-white !transition-colors",
            key === currentSlug ? "!bg-main-green" : "!hover:bg-main-green/20"
        )
    }));

    /* ---------- responsive Drawer ---------- */
    const [open, setOpen] = useState(false);
    const screens = useBreakpoint();        // antd ≤ lg ⇒ true برای نمایش موبایل
    const showDrawerBtn = !screens.lg;      // دکمه فقط در عرض < lg

    const toggleDrawer = () => setOpen(!open);

    /* ---------- locale switch ---------- */
    const changeLocale = (lng: string) => {
        if (lng === locale) return;
        router.push(pathname, {locale: lng});
    };

    return (
        <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen flex bg-gray-50">
            <aside className="hidden lg:block w-64 p-4 flex-shrink-0">
                <div className="shadow-lg p-4 rounded-xl bg-side-green">
                    <div className="flex justify-center bg-white rounded-xl m-4 mb-6 text-center">
                        <Image src="/bakhtarLogo.png" alt="Bakhtar" width={130} height={70}/>
                    </div>
                    <Menu
                        mode="inline"
                        selectedKeys={[currentSlug]}
                        className="!bg-transparent border-none"
                        items={menuItems}
                    />
                </div>
            </aside>

            {showDrawerBtn && (
                <>
                    <Drawer
                        placement={isRtl ? "right" : "left"}
                        open={open}
                        onClose={toggleDrawer}
                        width={250}
                        bodyStyle={{padding: 0}}
                        className="!bg-side-green"
                    >
                        <div className="p-2 bg-side-green h-full">
                            <div className="flex justify-center bg-white rounded-xl m-4 mb-6 text-center">
                                <Image src="/bakhtarLogo.png" alt="Bakhtar" width={150} height={70}/>
                            </div>
                            <Menu
                                mode="inline"
                                selectedKeys={[currentSlug]}
                                items={menuItems}
                                className="!bg-transparent"
                                onClick={toggleDrawer}   /* بستن بعد از انتخاب آیتم */
                            />
                        </div>
                    </Drawer>
                </>
            )}

            {/* ---------- Main ---------- */}
            <div className={clsx("flex-1 p-3 md:p-8", isRtl ? "text-right" : "text-left")}>
                {
                    showDrawerBtn && (
                        <div className="mb-5">
                            <Button
                                type="text"
                                icon={<MenuOutlined className="!text-xl" />}
                                className="lg:hidden"
                                onClick={toggleDrawer}
                            />
                        </div>
                    )
                }
                {/* header */}
                <div className="flex gap-4 flex-col-reverse flex-col  md:flex-row items-center justify-between mb-6">
                    <div className="w-full md:w-1/3 px-6 py-2 rounded-md bg-gradient-to-l from-yellow-300 to-bg-gray-50 font-medium">
                        {STEPS.find(s => s.key === currentSlug)?.label}
                    </div>
                    <div className="flex items-center gap-2">
                        {/* language picker */}
                        <Select
                            value={locale}
                            onChange={changeLocale}
                            className="w-28"
                            options={[
                                {value: "fa", label: <span className="flex items-center gap-1"><CountryFlag countryCode="IR" svg style={{width: 20}}/> FA</span>},
                                {value: "en", label: <span className="flex items-center gap-1"><CountryFlag countryCode="GB" svg style={{width: 20}}/> EN</span>}
                            ]}
                        />

                        {/* buttons */}
                        <Button className="!bg-main-green !text-white !rounded-md hover:!bg-main-green/90 transition">
                            {trDash("save")}
                        </Button>
                        <Button
                            className="!bg-green-700 !text-white !rounded-md hover:!bg-green-700/90 transition"
                            onClick={() => toastSuccess("ثبت نهایی با موفقیت انجام شد")}
                        >
                            {trDash("complete")}
                        </Button>
                    </div>
                </div>
                {/* page body */}
                <div className="bg-white rounded-lg shadow p-6 min-h-[60vh]">
                    {children}
                </div>
            </div>

        </div>
    );
}
