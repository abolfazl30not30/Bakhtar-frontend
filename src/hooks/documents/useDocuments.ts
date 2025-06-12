import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getDocumentsByVendor,
    createDocument,
    updateDocument,
    deleteDocument,
} from "@/api/documents/documentService";
import { DocumentPayload } from "@/types/types";

/* ---------- READ ---------- */

export const useDocuments = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["documents", vendorId],
        enabled: !!vendorId,
        queryFn: () => getDocumentsByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */

export const useCreateDocument = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: DocumentPayload) => createDocument(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["documents", body.vendor_id] });
        },
    });
};

/* ---------- UPDATE ---------- */

export const useUpdateDocument = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: DocumentPayload }) =>
            updateDocument(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({ queryKey: ["documents", body.vendor_id] });
        },
    });
};

/* ---------- DELETE ---------- */

export const useDeleteDocument = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) =>
            deleteDocument(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["documents", vendorId] });
        },
    });
};
