import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getVendors,
    getMyVendors,
    getVendor,
    getVendorsByPersonId,
    createVendor,
    updateVendor,
    deleteVendor,
    submitVendor,
    searchVendorCartable,
} from "@/api/vendors/vendorService";
import {
    VendorPayload,
    VendorCartableSearchRequest,
    VendorCartableSearchResponse,
    VendorByPersonIdResponse,
} from "@/types/types";

/* ----------------------  READ  ------------------------------ */

/** لیست همهٔ وندورها */
export const useVendors = () =>
    useQuery({ queryKey: ["vendors"], queryFn: getVendors });

/** لیست وندورهای کاربر فعلی */
export const useMyVendors = () =>
    useQuery({ queryKey: ["myVendors"], queryFn: getMyVendors });

/** جزئیات یک وندور بر اساس id */
export const useVendor = (id: number | undefined) =>
    useQuery({
        queryKey: ["vendor", id],
        enabled: !!id,
        queryFn: () => getVendor(id!),
    });

/** لیست وندورها بر اساس person_id (GET) */
export const useVendorsByPersonId = (
    personId: number | undefined,
    page = 1,
    size = 50
) =>
    useQuery<VendorByPersonIdResponse>({
        queryKey: ["vendorsByPersonId", personId, page, size],
        enabled: !!personId,
        queryFn: () => getVendorsByPersonId(personId!, page, size),
    });

/* ----------------------  WRITE  ----------------------------- */

export const useCreateVendor = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: VendorPayload) => createVendor(body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["vendors"] });
            qc.invalidateQueries({ queryKey: ["myVendors"] });
        },
    });
};

export const useUpdateVendor = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: VendorPayload }) =>
            updateVendor(id, body),
        onSuccess: (_res, vars) => {
            qc.invalidateQueries({ queryKey: ["vendor", vars.id] });
            qc.invalidateQueries({ queryKey: ["vendors"] });
            qc.invalidateQueries({ queryKey: ["myVendors"] });
        },
    });
};

export const useDeleteVendor = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => deleteVendor(id),
        onSuccess: (_res, id) => {
            qc.invalidateQueries({ queryKey: ["vendor", id] });
            qc.invalidateQueries({ queryKey: ["vendors"] });
            qc.invalidateQueries({ queryKey: ["myVendors"] });
        },
    });
};

export const useSubmitVendor = () =>
    useMutation({
        mutationFn: (id: number) => submitVendor(id),
    });

/* -------------------  ADMIN: cartable search  ------------------- */

/** جستجوی کارتابل وندورها (imperative) */
export const useSearchVendorCartable = () =>
    useMutation<VendorCartableSearchResponse, unknown, VendorCartableSearchRequest>({
        mutationFn: (req) => searchVendorCartable(req),
    });
