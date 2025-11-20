"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import clsx from "clsx";
import {
    AiOutlineAppstore,
    AiOutlineFileText,
    AiOutlineTeam,
    AiOutlineHome,
    AiOutlineSearch, AiOutlineUser,
} from "react-icons/ai";
import { IoChevronDownSharp } from "react-icons/io5";
import { Button, Drawer, Menu, Select, Dropdown } from "antd";
import type { MenuProps } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import useBreakpoint from "antd/es/grid/hooks/useBreakpoint";
import { FiLogOut } from "react-icons/fi";
import { signOut } from "next-auth/react";
import ConfirmLogoutModal from "@/components/common/ConfirmLogoutModal";
import CountryFlag from "react-country-flag";
import { useMe } from "@/hooks/useAuth";

interface AdminDashboardLayoutProps {
    children: React.ReactNode;
}

type AdminMenuItem = {
    key: string;
    href: string;
    icon: React.ReactNode;
    labelKey: string; // 👈 کلید ترجمه
};

const ADMIN_MENU_ITEMS: AdminMenuItem[] = [
    {
        key: "inbox",
        href: "/admin/dashboard/inbox",
        icon: <AiOutlineAppstore fontSize="1.2rem" />,
        labelKey: "sidebar.inbox",
    },
    {
        key: "basic-info",
        href: "/admin/dashboard/basic-info",
        icon: <AiOutlineFileText fontSize="1.2rem" />,
        labelKey: "sidebar.basicInfo",
    },
    {
        key: "persons",
        href: "/admin/dashboard/persons",
        icon: <AiOutlineTeam fontSize="1.2rem" />,
        labelKey: "sidebar.persons",
    },
    {
        key: "companies",
        href: "/admin/dashboard/companies",
        icon: <AiOutlineHome fontSize="1.2rem" />,
        labelKey: "sidebar.companies",
    },
    {
        key: "search-product-group",
        href: "/admin/dashboard/search-product-group",
        icon: <AiOutlineSearch fontSize="1.2rem" />,
        labelKey: "sidebar.searchProductGroup",
    },
];

export default function AdminDashboardLayout({
                                                 children,
                                             }: AdminDashboardLayoutProps) {
    const locale = useLocale();
    const t = useTranslations("admin"); // 👈 namespace: admin
    const isRtl = locale === "fa";
    const pathname = usePathname();
    const router = useRouter();

    const segments = pathname.split("/").filter(Boolean);
    const currentSlug = segments[segments.length - 1] || "inbox";

    const activeItem =
        ADMIN_MENU_ITEMS.find((m) => m.key === currentSlug) ||
        ADMIN_MENU_ITEMS[0];
    const activeLabel = t(activeItem.labelKey);

    const [logoutOpen, setLogoutOpen] = useState(false);

    // نقش کاربر از /auth/me
    const { data: me } = useMe();
    const userRole = (locale === "fa" ? me?.roles?.[0]?.role_type?.title : me?.roles?.[0]?.role_type?.en_title) || t("user.noRole");

    /* ---------- Sidebar menu items (UI only) ---------- */
    const baseMenuItems = ADMIN_MENU_ITEMS.map((item) => {
        const labelText = t(item.labelKey);

        const innerLabel = (
            <Link href={item.href}>
                <div className="w-full h-full flex items-center gap-2">
                    {item.icon}
                    <span>{labelText}</span>
                </div>
            </Link>
        );

        return {
            key: item.key,
            label: innerLabel,
            className: clsx(
                "!p-4 !mb-2 !border !rounded-lg !transition-colors",
                item.key === currentSlug
                    ? "!bg-side-green !text-white"
                    : "!text-white !hover:bg-main-green/20"
            ),
        } as const;
    });

    const menuItems = [
        ...baseMenuItems,
        {
            key: "logout",
            label: (
                <button
                    onClick={() => setLogoutOpen(true)}
                    className="w-full h-full flex items-center gap-2"
                >
                    <FiLogOut fontSize="1.2rem" />
                    <span>{t("userMenu.logout")}</span>
                </button>
            ),
            className:
                "!p-4 !mt-4 !border !rounded-lg !text-white hover:!bg-red-500/50 !transition-colors",
        } as const,
    ];

    /* ---------- Drawer (mobile) ---------- */
    const [open, setOpen] = useState(false);
    const screens = useBreakpoint();
    const showDrawerBtn = !screens.lg;
    const toggleDrawer = () => setOpen((p) => !p);

    const changeLocale = (lng: string) => {
        if (lng === locale) return;
        router.push(pathname, { locale: lng });
    };

    /* ---------- User role dropdown menu ---------- */
    const userMenuItems: MenuProps["items"] = [
        // {
        //     key: "profile",
        //     label: (
        //         <Link
        //             href="/admin/profile"
        //             className={clsx(
        //                 "flex items-center gap-2",
        //             )}
        //         >
        //             <AiOutlineUser />
        //             <span>{isRtl ? "پروفایل" : "Profile"}</span>
        //         </Link>
        //     ),
        // },
        {
            key: "logout",
            icon: <FiLogOut />,
            label: t("userMenu.logout"),
            danger: true,
        },
    ];

    const handleUserMenuClick: MenuProps["onClick"] = ({ key }) => {
        if (key === "logout") {
            setLogoutOpen(true);
        }
    };

    return (
        <>
            <div
                dir={isRtl ? "rtl" : "ltr"}
                className="min-h-screen flex bg-gray-50"
            >
                {/* -------- Sidebar (desktop) -------- */}
                <aside className="hidden lg:block w-70 p-4 flex-shrink-0">
                    <div className="shadow-lg p-4 rounded-xl bg-main-green">
                        <div className="flex justify-center bg-white rounded-xl m-4 mb-6">
                            <Image
                                src="/bakhtarLogo.png"
                                alt="Bakhtar"
                                width={130}
                                height={70}
                            />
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
                    <Drawer
                        placement={isRtl ? "right" : "left"}
                        open={open}
                        onClose={toggleDrawer}
                        width={250}
                        styles={{ body: { padding: 0 } }}
                        className="!bg-main-green"
                    >
                        <div className="p-2 bg-main-green h-full">
                            <div className="flex justify-center bg-white rounded-xl m-4 mb-6">
                                <Image
                                    src="/bakhtarLogo.png"
                                    alt="Bakhtar"
                                    width={150}
                                    height={70}
                                />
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
                )}

                {/* -------- Main -------- */}
                <main
                    className={clsx(
                        "flex-1 min-w-0 p-3 md:p-8",
                        isRtl ? "text-right" : "text-left"
                    )}
                >
                    {/* دکمه‌ی باز کردن سایدبار در موبایل */}
                    {showDrawerBtn && (
                        <Button
                            type="text"
                            icon={<MenuOutlined className="!text-xl" />}
                            className="lg:hidden mb-2"
                            onClick={toggleDrawer}
                        />
                    )}

                    {/* ====== Header ====== */}
                    <header className="mb-4">
                        <div className="w-full rounded-full bg-gray-100 flex items-stretch overflow-hidden shadow-sm">
                            {/* دکمه عنوان صفحه (کارتابل و ...) */}
                            <div className="flex items-center">
                                <button
                                    type="button"
                                    className="h-full px-4 sm:px-6 py-2 bg-main-green text-white text-xs sm:text-sm font-semibold"
                                >
                                    {activeLabel}
                                </button>
                            </div>

                            {/* فضای خالی وسط */}
                            <div className="flex-1" />

                            {/* سوییچر زبان */}
                            <div className="mx-4 flex items-center gap-2">
                                <Select
                                    value={locale}
                                    onChange={changeLocale}
                                    className="w-28"
                                    options={[
                                        {
                                            value: "fa",
                                            label: (
                                                <span className="flex items-center gap-1">
                                                    <CountryFlag
                                                        countryCode="IR"
                                                        svg
                                                        style={{ width: 20 }}
                                                    />{" "}
                                                    FA
                                                </span>
                                            ),
                                        },
                                        {
                                            value: "en",
                                            label: (
                                                <span className="flex items-center gap-1">
                                                    <CountryFlag
                                                        countryCode="GB"
                                                        svg
                                                        style={{ width: 20 }}
                                                    />{" "}
                                                    EN
                                                </span>
                                            ),
                                        },
                                    ]}
                                />
                            </div>

                            {/* Action button: نمایش نقش + Dropdown */}
                            <Dropdown
                                menu={{
                                    items: userMenuItems,
                                    onClick: handleUserMenuClick,
                                }}
                                trigger={["click"]}
                            >
                                <button
                                    type="button"
                                    className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm bg-[#c9f3f7]"
                                >
                                    <span className="font-semibold">
                                        {userRole}
                                    </span>
                                    <IoChevronDownSharp className="text-xs" />
                                </button>
                            </Dropdown>
                        </div>
                    </header>

                    {/* ====== Content ====== */}
                    <section className="flex-1 mt-2">
                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                            {children}
                        </div>
                    </section>
                </main>
            </div>

            {/* Modal خروج */}
            <ConfirmLogoutModal
                open={logoutOpen}
                onCancel={() => setLogoutOpen(false)}
                onConfirm={() => {
                    setLogoutOpen(false);
                    signOut({ callbackUrl: "/" });
                }}
                confirmLoading={false}
            />
        </>
    );
}
