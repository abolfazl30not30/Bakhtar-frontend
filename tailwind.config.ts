// tailwind.config.ts
import type { Config } from 'tailwindcss';

export default <Config>{
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter',"IranSans"],
            },
            colors:{
                mainGreen:"#006A71",
                sideGreen:"#11ABA9",
                mainYellow:"#FFDE60"
            }

        },
    },
    plugins: [],
};
