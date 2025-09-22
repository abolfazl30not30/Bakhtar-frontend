import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getMyProfile,
    updateMyProfile,
    searchPerson,
    createPerson,
} from "@/api/persons/personService";
import {
    PersonUpdatePayload,
    PersonSearchRequest,
    PersonSearchResponse,
    PersonCreatePayload,
} from "@/types/types";

/* ---------- READ: my profile ---------- */
export const useProfile = () =>
    useQuery({
        queryKey: ["profile"],
        queryFn: () => getMyProfile(),
    });

/* ---------- UPDATE: my profile ---------- */
export const useUpdateProfile = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: PersonUpdatePayload) => updateMyProfile(body),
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
    return useMutation({
        mutationFn: (body: PersonCreatePayload) => createPerson(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["profile"] });
        },
    });
};
