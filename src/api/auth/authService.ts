// src/api/auth/authService.ts
import apiClient from "@/lib/apiClient";
import {AuthMeResponse, CaptchaKey, LoginPayload, LoginResponse, SendCodePayload} from "@/types/types";


export async function getCaptchaKey() {
    const { data } = await apiClient.get<CaptchaKey>("/api/v1/captcha");
    return data;
}

export async function getCaptchaBlob(key: string) {
    const { data } = await apiClient.get<Blob>(`/api/v1/captcha/captcha/${key}`, {
        responseType: "blob",
    });
    return data;
}

export async function sendMobileCreate(body: SendCodePayload) {
    const { data } = await apiClient.post("/api/v1/users/create/mobile", body);
    return data;
}

export async function sendEmailCreate(body: SendCodePayload) {
    const { data } = await apiClient.post("/api/v1/users/create/email", body);
    return data;
}

export async function login(body: LoginPayload) {
    const { data } = await apiClient.post<LoginResponse>("/api/v1/auth/login", null, {
        params: body,
    });
    return data;
}

export async function getMe(): Promise<AuthMeResponse> {
    const { data } = await apiClient.get<AuthMeResponse>("/api/v1/auth/me");
    return data;
}

