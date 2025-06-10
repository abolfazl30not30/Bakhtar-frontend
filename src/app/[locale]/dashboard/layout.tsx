"use client";
import Image from 'next/image';
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Menu } from "antd";
import {
    AiOutlineInfoCircle,
    AiOutlineAppstore,
    AiOutlineTeam,
    AiOutlineShopping,
    AiOutlineHome,
    AiOutlineFileText,
    AiOutlineFileDone,
    AiOutlineBank,
} from "react-icons/ai";
import React from "react";

const steps = [
    { key: "initial-info", label: "اطلاعات اولیه", icon: <AiOutlineInfoCircle fontSize="1.2rem"/> },
    { key: "activity",     label: "حوزه فعالیت",    icon: <AiOutlineAppstore fontSize="1.2rem"/> },
    { key: "related",      label: "افراد مرتبط",    icon: <AiOutlineTeam fontSize="1.2rem"/> },
    { key: "brands",       label: "برندها",        icon: <AiOutlineShopping fontSize="1.2rem"/> },
    { key: "agencies",     label: "نمایندگی ها",   icon: <AiOutlineHome fontSize="1.2rem"/> },
    { key: "addresses",    label: "آدرس ها",       icon: <AiOutlineFileText fontSize="1.2rem"/> },
    { key: "documents",    label: "مستندات",       icon: <AiOutlineFileDone fontSize="1.2rem"/> },
    { key: "banking",      label: "اطلاعات بانکی",  icon: <AiOutlineBank fontSize="1.2rem"/> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { locale } = useParams();
    const path = usePathname();
    const current = path?.split("/").pop() || "initial-info";

    const currentStep = steps.find((s) => s.key === current);
    const currentLabel = currentStep?.label || "";

    const items = steps.map(({ key, label, icon }) => {
        const isActive = key === current;
        return {
            key,
            label: (
                <Link href={`/${locale}/dashboard/${key}`}>
                    <div className="w-full h-full flex items-center gap-2">
                        {icon}
                        <span>{label}</span>
                    </div>
                </Link>
            ),
            className: [
                "!p-4",
                "!mb-2",
                "!border",
                "!border-white",
                "!rounded-lg",
                "!text-white",
                "!transition-colors",
                isActive
                    ? "!bg-main-green"
                    : "!hover:bg-main-green/20",
            ].join(" "),
        };
    });

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 p-4 flex-shrink-0">
                <div className="shadow-lg p-4 rounded-xl bg-side-green">
                    <div className="bg-white rounded-xl mb-6 text-center">
                        <Image width={150} height={70} src="/bakhtarLogo.png" alt="Bakhtar" className="mx-auto h-20" />
                    </div>

                    <Menu
                        mode="inline"
                        inlineIndent={0}
                        selectedKeys={[current]}
                        className="!bg-transparent border-none"
                        items={items}
                    />
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 p-8">
                {/* ——— Header with buttons + gradient title ——— */}
                <div className="flex items-center justify-between mb-6">
                    {/* Right gradient title */}
                    <div className="w-1/3 px-6 py-2 rounded-md bg-gradient-to-l from-yellow-300 to-bg-gray-50 font-medium">
                        {currentLabel}
                    </div>
                    {/* Left buttons */}
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-main-green text-white rounded-md hover:bg-main-green/90 transition">
                            ذخیره
                        </button>
                        <button className="px-4 py-2 bg-green-700 text-white rounded-md hover:bg-green-700/90 transition">
                            ثبت نهایی
                        </button>
                    </div>
                </div>

                {/* where each step’s form will render */}
                <div className="bg-white rounded-lg shadow p-6 min-h-[60vh]">
                    {children}
                </div>
            </div>
        </div>
    );
}
