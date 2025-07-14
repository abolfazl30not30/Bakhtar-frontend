// lib/apiClient.ts ----------------------------------------------
import axios from "axios";
import { getSession, signOut } from "next-auth/react";
import { toastError } from "@/lib/toast";


const apiClient = axios.create({
    baseURL: `https://avl-dev-demo-api.netflowai.com`,
});

apiClient.interceptors.request.use(async (config) => {
    if (typeof window === "undefined") return config;
    const session = await getSession();
    const token   = session?.accessToken as string | undefined;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});
const getLangFromUrl = () => {
    if (typeof window === "undefined") return "fa"; // SSR-safe default
    const pathLang = window.location.pathname.split("/")[1]; // e.g. "en", "fa"
    return ["en", "fa"].includes(pathLang) ? pathLang : "fa";
};

const isMultilingualObject = (val: unknown): val is { fa?: string; en?: string } => {
    return (
        typeof val === "object" &&
        val !== null &&
        !Array.isArray(val) &&
        ("fa" in val || "en" in val)
    );
};


apiClient.interceptors.response.use(
    (res) => res,
    async (error) => {
        const { status, data } = error.response ?? {};
        const lang = getLangFromUrl();

        console.log("ERROR DETAIL SHAPE:", data?.detail); // 👈 DEBUG LOG

        let msg: string;

        if (isMultilingualObject(data?.detail)) {
            msg = data.detail[lang] || data.detail["fa"] || data.detail["en"];
        } else {
            msg = data?.detail || data?.title || error.message || "خطای نامشخصی رخ داده است.";
        }

        if (status === 401 || status === 403) {
            toastError(lang === "en" ? "Session expired. Please log in again." : "نشست به پایان رسیده است - دوباره وارد شوید");
            await signOut({ callbackUrl: "/" + lang });
            if (typeof window !== "undefined") {
                window.location.replace("/" + lang);
            }
        } else {
            toastError(msg);
        }

        return Promise.reject(error);
    }
);

export default apiClient;
