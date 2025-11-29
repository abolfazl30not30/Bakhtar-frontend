// src/api/persons/personService.ts

import apiClient from "@/lib/apiClient";
import {
    PersonProfile,
    PersonUpdatePayload,
    PersonCreatePayload,
    PersonCreateResponse,
    PersonSearchRequest,
    PersonSearchResponse,
    PersonCartableSearchRequest,
    PersonCartableSearchResponse,
} from "@/types/types";

/* ---------- GET /api/v1/persons/profile ---------- */
export async function getMyProfile(): Promise<PersonProfile> {
    const { data } = await apiClient.get<PersonProfile>("/api/v1/persons/profile");
    return data;
}

/* ---------- PUT /api/v1/persons/profile ---------- */
export async function updateMyProfile(
    body: PersonUpdatePayload
): Promise<PersonProfile> {
    const { data } = await apiClient.put<PersonProfile>(
        "/api/v1/persons/profile",
        body
    );
    return data;
}

/* ---------- POST /api/v1/persons/search ---------- */
export async function searchPerson(
    body: PersonSearchRequest
): Promise<PersonSearchResponse> {
    const { data } = await apiClient.post<PersonSearchResponse>(
        "/api/v1/persons/search",
        body
    );
    return data;
}

/* ---------- POST /api/v1/persons ---------- */
export async function createPerson(
    body: PersonCreatePayload
): Promise<PersonCreateResponse> {
    const { data } = await apiClient.post<PersonCreateResponse>(
        "/api/v1/persons",
        body
    );
    return data;
}

/* ---------- POST /api/v1/persons/cartable/search ---------- */
/**
 * page و size → در query
 * سایر فیلدها (شامل sort_by و sort_order) → در body
 */
export async function searchPersonCartable(
    req: PersonCartableSearchRequest
): Promise<PersonCartableSearchResponse> {
    const {
        page,
        size = 50,
        ...body
    } = req;

    const { data } = await apiClient.post<PersonCartableSearchResponse>(
        "/api/v1/persons/cartable/search",
        body,
        {
            params: {
                page,
                size,
            },
        }
    );

    return data;
}
