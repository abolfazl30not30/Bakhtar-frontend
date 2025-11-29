import React from "react";
import { Alert, Button, Spin, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { TableRowBase, TFunc } from "./BaseInfoPage";

interface LookupTableCardProps {
    sectionLabel: string;
    items: TableRowBase[];
    columns: ColumnsType<TableRowBase>;
    t: TFunc;
    parentMissing: boolean;
    parentMissingMessage: string | null;
    isLoading: boolean;
    isError: boolean;
    renderFilters: () => React.ReactNode | null;
    onAddClick: () => void;
}

export default function LookupTableCard({
                                            sectionLabel,
                                            items,
                                            columns,
                                            t,
                                            parentMissing,
                                            parentMissingMessage,
                                            isLoading,
                                            isError,
                                            renderFilters,
                                            onAddClick,
                                        }: LookupTableCardProps) {
    return (
        <section className="w-full md:w-2/3 lg:w-3/4">
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center justify-between mb-4 gap-2">
                    <h2 className="font-semibold text-base">{sectionLabel}</h2>
                    <Button
                        type="primary"
                        className="!bg-main-green"
                        onClick={onAddClick}
                        disabled={parentMissing}
                    >
                        {t("actions.add")}
                    </Button>
                </div>

                {renderFilters()}

                {parentMissing && parentMissingMessage && (
                    <Alert
                        type="info"
                        showIcon
                        message={parentMissingMessage}
                        className="mb-3"
                    />
                )}

                {isLoading ? (
                    <div className="flex justify-center py-10">
                        <Spin />
                    </div>
                ) : isError ? (
                    <Alert type="error" showIcon message={t("table.fetchError")} />
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <Table<TableRowBase>
                                rowKey="id"
                                size="middle"
                                columns={columns}
                                dataSource={items}
                                pagination={{ pageSize: 10 }}
                                scroll={{ x: true }}
                            />
                        </div>
                        {items.length === 0 && !parentMissing && (
                            <p className="text-xs text-gray-400 mt-2">
                                {t("table.empty")}
                            </p>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
