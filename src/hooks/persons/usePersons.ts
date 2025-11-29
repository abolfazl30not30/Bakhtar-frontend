// src/hooks/persons/usePersons.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getMyProfile,
    updateMyProfile,
    searchPerson,
    createPerson,
    searchPersonCartable,
} from "@/api/persons/personService";
import {
    PersonUpdatePayload,
    PersonSearchRequest,
    PersonSearchResponse,
    PersonCreatePayload,
    PersonCreateResponse,
    PersonProfile,
    PersonCartableSearchRequest,
    PersonCartableSearchResponse,
} from "@/types/types";

/* ---------- READ: my profile ---------- */
export const useProfile = () =>
    useQuery<PersonProfile>({
        queryKey: ["profile"],
        queryFn: () => getMyProfile(),
    });

/* ---------- UPDATE: my profile ---------- */
export const useUpdateProfile = () => {
    const qc = useQueryClient();
    return useMutation<PersonProfile, unknown, PersonUpdatePayload>({
        mutationFn: (body) => updateMyProfile(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["profile"] });
        },
    });
};

/* ---------- SEARCH: person (imperative) ---------- */
export const useSearchPerson = () =>
    useMutation<PersonSearchResponse, unknown, PersonSearchRequest>({
        mutationFn: (body) => searchPerson(body),
    });

/* ---------- CREATE: person ---------- */
export const useCreatePerson = () => {
    const qc = useQueryClient();
    return useMutation<PersonCreateResponse, unknown, PersonCreatePayload>({
        mutationFn: (body) => createPerson(body),
        onSuccess: () => {
            // بسته به منطق خودت می‌تونی keyها رو تغییر بدی
            qc.invalidateQueries({ queryKey: ["profile"] });
        },
    });
};

/* ---------- SEARCH: person cartable (imperative) ---------- */
export const useSearchPersonCartable = () =>
    useMutation<
        PersonCartableSearchResponse,
        unknown,
        PersonCartableSearchRequest
    >({
        mutationFn: (req) => searchPersonCartable(req),
    });
