// src/hooks/useAuth.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getCaptchaKey,
    sendMobileCreate,
    sendEmailCreate,
    login,
    getCaptchaBlob
} from "@/api/auth/authService";
import { signIn } from "next-auth/react";
import {CaptchaKey, LoginPayload, LoginResponse, SendCodePayload} from "@/types/types";

export function useCaptcha() {
    return useQuery<CaptchaKey, Error>({
        queryKey: ["captchaKey"],
        queryFn: getCaptchaKey,
        staleTime: 0,
    });
}

export function useCaptchaImage(captchaKey: string | undefined) {
    return useQuery({
        queryKey: ["captchaImg", captchaKey],
        enabled: !!captchaKey,
        queryFn: async () => {
            const blob  = await getCaptchaBlob(captchaKey!);
            return URL.createObjectURL(blob);          // string src for <img>
        },
        // revoke the object-URL when cache entry is garbage-collected
        onSuccess: (url) => () => URL.revokeObjectURL(url),
    });
}

export function useSendMobileCode() {
    return useMutation({
        mutationFn: (body: SendCodePayload) => sendMobileCreate(body),
    });
}
export function useSendEmailCode() {
    return useMutation({
        mutationFn: (body: SendCodePayload) => sendEmailCreate(body),
    });
}

export function useOtpLogin() {
    const qc = useQueryClient();

    return useMutation<LoginResponse, Error, LoginPayload>({
        mutationFn: (body) => login(body),
        onSuccess: async (res, variables) => {
            /* pump token into next-auth */
            await signIn("credentials", {
                redirect: false,
                ...variables,
                accessToken: res.access_token,
            });
            qc.invalidateQueries({ queryKey: ["profile"] });
        },
    });
}
