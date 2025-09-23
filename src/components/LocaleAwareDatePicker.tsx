/* ===== LocaleAwareDatePicker.tsx ===== */
import dayjs, { Dayjs } from "dayjs";
import jalaliday from "jalaliday";
import { DatePicker as GDatePicker, ConfigProvider } from "antd";
import { DatePicker as JDatePicker, JalaliLocaleListener } from "antd-jalali";
import { useEffect } from "react";
import { useLocale } from "next-intl";
import faIR from "antd/locale/fa_IR";
import enUS from "antd/locale/en_US";

dayjs.extend(jalaliday);

type StatusType = "" | "warning" | "error";

export interface LDatePickerProps {
    value?: Dayjs | null;
    onChange?: (d: Dayjs | null) => void;
    status?: StatusType;
    disabled?:boolean;
}

export default function LocaleAwareDatePicker({
                                                  value = null,
                                                  onChange,
                                                  status,
                                                  disabled
                                              }: LDatePickerProps) {

    const locale = useLocale() as "fa" | "en";

    useEffect(() => {
        // @ts-expect-error – jalaliday adds .calendar at runtime; typings are missing
        dayjs.calendar(locale === "fa" ? "jalali" : "gregory");
    }, [locale]);


    const Picker  = locale === "fa" ? JDatePicker : GDatePicker;
    const config  = locale === "fa" ? faIR        : enUS;
    const format  = locale === "fa" ? "YYYY/MM/DD": "YYYY-MM-DD";

    return (
        <ConfigProvider locale={config} direction={locale === "fa" ? "rtl" : "ltr"}>
            {locale === "fa" && <JalaliLocaleListener />}
            <Picker
                disabled={disabled}
                value={value as unknown}
                onChange={onChange}
                format={format}
                status={status}
                className="w-full"
            />
        </ConfigProvider>
    );
}
