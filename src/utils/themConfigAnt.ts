// utils/themeConfig.ts
import {ThemeConfig} from 'antd';

export const makeTheme = (locale: string): ThemeConfig => ({
    token: {
        /* فونت متناسب با زبان */
        fontFamily:
            locale === 'fa'
                ? `var(--font-iransans), sans-serif`
                : `var(--font-roboto-condensed), sans-serif`,
        colorPrimary: '#006A71',
        colorWarning: '#FFDE60'
    },
    components: {
        Pagination: {itemBg: '#F7FAFD'},
        Button: {
            colorWarning: '#FFDE60',
            colorWarningHover: '#ffe888',
            colorWarningActive: '#e7ce55'
        }
    }
});
