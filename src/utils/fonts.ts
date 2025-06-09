// src/theme/fonts.ts
import {Roboto_Condensed} from 'next/font/google';
import localFont from 'next/font/local';

/* Roboto Condensed (لاتین) */
export const robotoCondensed = Roboto_Condensed({
    subsets: ['latin'],
    variable: '--font-roboto-condensed',
    display: 'swap',
});

/* IranSans (محلی) */
export const iranSans = localFont({
    src: [
        {path: '../fonts/IRANSans(FaNum)_Light.ttf',  weight: '300', style: 'normal'},
        {path: '../fonts/IRANSans(FaNum).ttf',        weight: '400', style: 'normal'},
        {path: '../fonts/IRANSans(FaNum)_Medium.ttf', weight: '500', style: 'normal'},
        {path: '../fonts/IRANSans(FaNum)_Bold.ttf',   weight: '700', style: 'normal'},
    ],
    variable: '--font-iransans',
    display: 'swap',
});
