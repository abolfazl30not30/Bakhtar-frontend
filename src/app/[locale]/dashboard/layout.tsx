"use client";

import Image from "next/image";
import {Link, usePathname, useRouter} from "@/i18n/navigation";
import {useLocale, useTranslations} from "next-intl";
import {Button, Drawer, Menu, Select} from "antd";
import {MenuOutlined} from "@ant-design/icons";
import CountryFlag from "react-country-flag";
import {
    AiOutlineAppstore,
    AiOutlineBank,
    AiOutlineFileDone,
    AiOutlineFileText,
    AiOutlineHome,
    AiOutlineInfoCircle,
    AiOutlineShopping,
    AiOutlineTeam
} from "react-icons/ai";
import clsx from "clsx";
import React, {useState} from "react";
import useBreakpoint from "antd/es/grid/hooks/useBreakpoint";
import {toastError, toastSuccess} from "@/lib/toast";
import useBootstrapVendors from "@/hooks/useBootstrapVendors";
import {useVendorStore} from "@/store/vendorStore";
import {useSubmitVendor} from "@/hooks/vendors/useVendors";
import { signOut } from "next-auth/react";
import { FiLogOut } from "react-icons/fi";

export default function DashboardLayout({children}: { children: React.ReactNode }) {
    /* ---------- locale / routing ---------- */
    const router = useRouter();
    const pathname = usePathname();              // `/dashboard/...`
    const locale = useLocale();
    const trDash = useTranslations("dashboard");

    /* ---------- Vendor state ---------- */
    useBootstrapVendors();
    const {vendors} = useVendorStore();
    const hasVendor = vendors.length > 0;        // اگر خالی است یعنی هنوز ثبت‌نام نشده
    const isRtl = locale === "fa";
    const currentSlug = pathname.split("/").pop() || "initial-info";

    const [errorKeys, setErrorKeys] = useState<string[]>([]);
    const submitMut = useSubmitVendor();
    React.useEffect(() => {
        if (!hasVendor && currentSlug !== "initial-info") {
            router.replace("/dashboard/initial-info");
        }
    }, [hasVendor, currentSlug, router]);

    /* ---------- step list (with translations) ---------- */
    const STEPS = [
        {key: "initial-info", label: trDash("steps.initialInfo"), icon: <AiOutlineInfoCircle fontSize="1.2rem"/>},
        {key: "activity", label: trDash("steps.activity"), icon: <AiOutlineAppstore fontSize="1.2rem"/>},
        {key: "related", label: trDash("steps.related"), icon: <AiOutlineTeam fontSize="1.2rem"/>},
        {key: "agencies", label: trDash("steps.agencies"), icon: <AiOutlineHome fontSize="1.2rem"/>},
        {key: "brands", label: trDash("steps.brands"), icon: <AiOutlineShopping fontSize="1.2rem"/>},
        {key: "addresses", label: trDash("steps.addresses"), icon: <AiOutlineFileText fontSize="1.2rem"/>},
        {key: "documents", label: trDash("steps.documents"), icon: <AiOutlineFileDone fontSize="1.2rem"/>},
        {key: "banking", label: trDash("steps.banking"), icon: <AiOutlineBank fontSize="1.2rem"/>},
    ];

    const KEY_TO_STEP: Record<string, string> = {
        staffs: "related",
        bank_informations: "banking",
        addresses: "addresses",
        supported_brands: "brands",
        agency_brands: "agencies",
        documents: "documents",
        activities: "activity",
    };

    /* ---------- Menu items (مشترک برای سایدبار و دراور) ---------- */
    const menuItems = [
        ...STEPS.map(({ key, label, icon }) => {
            const hasErr = errorKeys.some((k) => KEY_TO_STEP[k] === key);
            return {
                key,
                label: (
                    <Link href={`/dashboard/${key}`}>
                        <div className="w-full h-full flex items-center gap-2">
                            {icon}
                            <span>{label}</span>
                        </div>
                    </Link>
                ),
                disabled: !hasVendor && key !== "initial-info",
                className: clsx(
                    "!p-4 !mb-2 !border !rounded-lg !transition-colors",
                    key === currentSlug
                        ? "!bg-main-green !text-white"
                        : hasErr
                            ? "!bg-red-200 !text-red-800"
                            : "!text-white " +
                            (!hasVendor && key !== "initial-info"
                                ? "!opacity-40 cursor-not-allowed"
                                : "!hover:bg-main-green/20")
                ),
            };
        }),

        {
            key: "logout",
            label: (
                <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full h-full flex items-center gap-2"
                >
                    <FiLogOut fontSize="1.2rem" />
                    <span>{trDash("logout")}</span>
                </button>
            ),
            className: "!p-4 !mt-4 !border !rounded-lg !text-white hover:!bg-red-500/50 !transition-colors",
        },
    ];

    /* ---------- Drawer (responsive) ---------- */
    const [open, setOpen] = useState(false);
    const screens = useBreakpoint();
    const showDrawerBtn = !screens.lg;

    const toggleDrawer = () => setOpen((p) => !p);

    /* ---------- locale switch ---------- */
    const changeLocale = (lng: string) => {
        if (lng === locale) return;
        router.push(pathname, {locale: lng});
    };

    const handleComplete = () => {
        if (!hasVendor) return;
        submitMut.mutate(vendors[0].id, {
            onSuccess: (res) => {
                if (res.success) {
                    toastSuccess(trDash("submitDone"));          // پیام دلخواه
                    setErrorKeys([]);
                } else {
                    setErrorKeys(res.details.map((d) => d.key));
                    toastError((locale === "fa" ? res.message : res.message_en) || trDash("submitFailed"));
                    res.details.map((d) => toastError(locale === "fa" ? d.message : d.message_en))
                }
            },
            onError: () => toastError(trDash("serverError")),
        });
    };

    return (
        <>
            <div dir={isRtl ? "rtl" : "ltr"} className="flex bg-gray-50">
                {/* -------- Sidebar (desktop) -------- */}
                <aside className="hidden lg:block w-70 p-4 flex-shrink-0">
                    <div className="shadow-lg p-4 rounded-xl bg-side-green">
                        <div className="flex justify-center bg-white rounded-xl m-4 mb-6">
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

                {/* -------- Drawer (mobile) -------- */}
                {showDrawerBtn && (
                    <>
                        <Drawer
                            placement={isRtl ? "right" : "left"}
                            open={open}
                            onClose={toggleDrawer}
                            width={250}
                            /* ←← FIX: bodyStyle → styles.body */
                            styles={{body: {padding: 0}}}
                            className="!bg-side-green"
                        >
                            <div className="p-2 bg-side-green h-full">
                                <div className="flex justify-center bg-white rounded-xl m-4 mb-6">
                                    <Image src="/bakhtarLogo.png" alt="Bakhtar" width={150} height={70}/>
                                </div>
                                <Menu
                                    mode="inline"
                                    selectedKeys={[currentSlug]}
                                    items={menuItems}
                                    className="!bg-transparent"
                                    onClick={toggleDrawer}
                                />
                            </div>
                        </Drawer>
                    </>
                )}

                {/* -------- Main -------- */}
                <div className={clsx("flex-1 min-w-0 p-3 md:p-8", isRtl ? "text-right" : "text-left")}>
                    {
                        showDrawerBtn && (<div>
                            <Button
                                type="text"
                                icon={<MenuOutlined className="!text-xl"/>}
                                className="lg:hidden mb-2"
                                onClick={toggleDrawer}
                            />
                        </div>)
                    }
                    {/* Header */}
                    <div className="flex gap-4 flex-col-reverse md:flex-row items-center justify-between mb-6">
                        <div
                            className={clsx("w-full md:w-1/3 px-6 py-2 rounded-md bg-gradient-to-l from-yellow-300 to-bg-gray-50 font-medium",isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r")}>
                            {STEPS.find((s) => s.key === currentSlug)?.label}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* locale picker */}
                            <Select
                                value={locale}
                                onChange={changeLocale}
                                className="w-28"
                                options={[
                                    {
                                        value: "fa",
                                        label: <span className="flex items-center gap-1"><CountryFlag countryCode="IR" svg
                                                                                                      style={{width: 20}}/> FA</span>
                                    },
                                    {
                                        value: "en",
                                        label: <span className="flex items-center gap-1"><CountryFlag countryCode="GB" svg
                                                                                                      style={{width: 20}}/> EN</span>
                                    }
                                ]}
                            />

                            {/* buttons */}
                            <Button onClick={()=>toastSuccess(trDash("saveMassage"))} className="!bg-main-green !text-white !rounded-md hover:!bg-main-green/90 transition">
                                {trDash("save")}
                            </Button>
                            <Button
                                className="!bg-green-700 !text-white !rounded-md hover:!bg-green-700/90 transition"
                                loading={submitMut.isPending}
                                onClick={handleComplete}          // ⇠ وصل شد
                            >
                                {trDash("complete")}
                            </Button>
                        </div>
                    </div>

                    {/* page content */}
                    <div className="bg-white rounded-lg shadow p-6">
                        {children}
                    </div>

                </div>
            </div>
        </>
    );
}
