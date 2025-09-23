import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getStaffsByVendor,
    createStaff,
    updateStaff,
    deleteStaff,
} from "@/api/staffs/staffService";
import { StaffCreatePayload, StaffUpdatePayload } from "@/types/types";

/* ---------- READ ---------- */
export const useStaffs = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["staffs", vendorId],
        enabled: !!vendorId,
        queryFn: () => getStaffsByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */
export const useCreateStaff = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: StaffCreatePayload) => createStaff(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["staffs", body.vendor_id] });
        },
    });
};

/* ---------- UPDATE ---------- */
export const useUpdateStaff = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: StaffUpdatePayload }) =>
            updateStaff(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({ queryKey: ["staffs", body.vendor_id] });
        },
    });
};

/* ---------- DELETE ---------- */
export const useDeleteStaff = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) => deleteStaff(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["staffs", vendorId] });
        },
    });
};
