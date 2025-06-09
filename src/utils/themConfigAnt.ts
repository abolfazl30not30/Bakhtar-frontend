
import type { ThemeConfig } from 'antd';


const theme: ThemeConfig = {
    token: {
        fontFamily: `var(--font-iransans), var(--font-roboto-condensed), sans-serif`,
        colorPrimary: '#006A71',
        colorWarning: '#FFDE60',
    },
    components:{
        Pagination: {
            itemBg:"#F7FAFD"
        },
        Button:{
            colorWarning: '#FFDE60',
            colorWarningHover: '#ffe888',
            colorWarningActive: '#e7ce55',
        }
    },


};

export default theme;