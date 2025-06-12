import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getBankInformationsByVendor,
    createBankInformation,
    updateBankInformation,
    deleteBankInformation,
} from "@/api/bankInformations/bankInformationService";
import { BankInformationPayload } from "@/types/types";

/* ---------- READ ---------- */

export const useBankInformations = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["bankInformations", vendorId],
        enabled: !!vendorId,
        queryFn: () => getBankInformationsByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */

export const useCreateBankInformation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: BankInformationPayload) => createBankInformation(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["bankInformations", body.vendor_id] });
        },
    });
};

/* ---------- UPDATE ---------- */

export const useUpdateBankInformation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({
                         id,
                         body,
                     }: {
            id: number;
            body: BankInformationPayload;
        }) => updateBankInformation(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({ queryKey: ["bankInformations", body.vendor_id] });
        },
    });
};

/* ---------- DELETE ---------- */

export const useDeleteBankInformation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) =>
            deleteBankInformation(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["bankInformations", vendorId] });
        },
    });
};
