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

apiClient.interceptors.response.use(
    (res) => res,
    async (error) => {
        const { status,data } = error.response ?? {};
        const msg = data?.detail || data?.title || error.message || "Something went wrong";

        if (status === 401 || status === 403) {
            toastError('نشست به پایان رسید است-دوباره وارد شوید');
            await signOut({ callbackUrl:"/" });
            if (typeof window !== "undefined") {
                window.location.replace("/");
            }
        } else {
            toastError(msg);
        }
        return Promise.reject(error);
    }
);

export default apiClient;
