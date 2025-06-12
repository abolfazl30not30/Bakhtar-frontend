import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getAgencyBrandsByVendor,
    createAgencyBrand,
    updateAgencyBrand,
    deleteAgencyBrand,
} from "@/api/agencyBrands/agencyBrandService";
import { AgencyBrandPayload } from "@/types/types";

/* ---------- READ ---------- */
export const useAgencyBrands = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["agencyBrands", vendorId],
        enabled: !!vendorId,
        queryFn: () => getAgencyBrandsByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */
export const useCreateAgencyBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: AgencyBrandPayload) => createAgencyBrand(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["agencyBrands", body.vendor_id] });
        },
    });
};

/* ---------- UPDATE ---------- */
export const useUpdateAgencyBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: AgencyBrandPayload }) =>
            updateAgencyBrand(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({ queryKey: ["agencyBrands", body.vendor_id] });
        },
    });
};

/* ---------- DELETE ---------- */
export const useDeleteAgencyBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) =>
            deleteAgencyBrand(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["agencyBrands", vendorId] });
        },
    });
};
