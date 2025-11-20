// src/hooks/useAuth.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getCaptchaKey,
    sendMobileCreate,
    sendEmailCreate,
    login,
    getCaptchaBlob, getMe
} from "@/api/auth/authService";
import { signIn } from "next-auth/react";
import {AuthMeResponse, CaptchaKey, LoginPayload, LoginResponse, SendCodePayload} from "@/types/types";
import React from "react";

export function useCaptcha() {
    return useQuery<CaptchaKey, Error>({
        queryKey: ["captchaKey"],
        queryFn: getCaptchaKey,
        staleTime: 0,
    });
}

export function useCaptchaImage(captchaKey: string | undefined) {
    const queryResult = useQuery<string, Error>({
        queryKey: ['captchaImg', captchaKey],
        enabled: !!captchaKey,
        queryFn: async () => {
            const blob = await getCaptchaBlob(captchaKey!);

            return URL.createObjectURL(blob);
        },
    });

    React.useEffect(() => {
        return () => {
            if (queryResult.data) {
                URL.revokeObjectURL(queryResult.data);
            }
        };
    }, [queryResult.data]);

    return queryResult;
}

export function useMe() {
    return useQuery<AuthMeResponse, Error>({
        queryKey: ["me"],
        queryFn: getMe,
        staleTime: 5 * 60 * 1000,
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
            await signIn("credentials", {
                redirect: false,
                ...variables,
                accessToken: res.access_token,
            });
            qc.invalidateQueries({ queryKey: ["me"] });
        },
    });
}

