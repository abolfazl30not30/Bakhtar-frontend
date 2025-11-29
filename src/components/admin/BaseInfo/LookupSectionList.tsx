import React from "react";
import clsx from "clsx";
import type { SectionId, TFunc } from "./BaseInfoPage";

interface SectionConfig {
    id: SectionId;
    labelKey: string;
}

interface LookupSectionListProps {
    selectedSectionId: SectionId;
    onSelect: (id: SectionId) => void;
    t: TFunc;
    sections: SectionConfig[];
}

export default function LookupSectionList({
                                              selectedSectionId,
                                              onSelect,
                                              t,
                                              sections,
                                          }: LookupSectionListProps) {
    return (
        <aside className="w-full md:w-1/3 lg:w-1/4">
            <div className="bg-white rounded-lg shadow p-3 h-full max-h-[520px] flex flex-col">
                <h3 className="font-semibold mb-3">{t("sidebar.title")}</h3>
                <div className="flex-1 overflow-y-auto space-y-2">
                    {sections.map((sec) => {
                        const isActive = sec.id === selectedSectionId;
                        return (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => onSelect(sec.id)}
                                className={clsx(
                                    "w-full text-sm px-3 py-2 rounded-md border transition flex items-center",
                                    isActive
                                        ? "bg-main-green text-white border-main-green"
                                        : "bg-gray-50 hover:bg-gray-100 border-gray-200"
                                )}
                            >
                                {t(sec.labelKey)}
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}
