import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getSupportedBrandsByVendor,
    createSupportedBrand,
    updateSupportedBrand,
    deleteSupportedBrand, createSupportedBrandsBatch,
} from "@/api/supportedBrands/supportedBrandService";
import {SupportedBrandPayload, SupportedBrandsBatchRequest, SupportedBrandsBatchResponse} from "@/types/types";

/* ---------- READ ---------- */

export const useSupportedBrands = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["supportedBrands", vendorId],
        enabled: !!vendorId,
        queryFn: () => getSupportedBrandsByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */

export const useCreateSupportedBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: SupportedBrandPayload) => createSupportedBrand(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({
                queryKey: ["supportedBrands", body.vendor_id],
            });
        },
    });
};

/* ---------- UPDATE ---------- */

export const useUpdateSupportedBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: SupportedBrandPayload }) =>
            updateSupportedBrand(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({
                queryKey: ["supportedBrands", body.vendor_id],
            });
        },
    });
};

/* ---------- DELETE ---------- */

export const useDeleteSupportedBrand = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) =>
            deleteSupportedBrand(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({
                queryKey: ["supportedBrands", vendorId],
            });
        },
    });
};

export const useCreateSupportedBrandsBatch = () => {
    const qc = useQueryClient();
    return useMutation<SupportedBrandsBatchResponse, unknown, SupportedBrandsBatchRequest>({
        mutationFn: (body) => createSupportedBrandsBatch(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["supportedBrands", body.vendor_id] });
        },
    });
};