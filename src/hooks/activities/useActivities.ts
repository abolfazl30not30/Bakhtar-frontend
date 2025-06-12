import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getActivitiesByVendor,
    createActivity,
    updateActivity,
    deleteActivity,
} from "@/api/activities/activityService";
import { ActivityPayload } from "@/types/types";

/* ---------- READ ---------- */
export const useActivities = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["activities", vendorId],
        enabled: !!vendorId,
        queryFn: () => getActivitiesByVendor(vendorId!),
    });

/* ---------- CREATE ---------- */
export const useCreateActivity = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: ActivityPayload) => createActivity(body),
        onSuccess: (_res, body) => {
            qc.invalidateQueries({ queryKey: ["activities", body.vendor_id] });
        },
    });
};

/* ---------- UPDATE ---------- */
export const useUpdateActivity = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: ActivityPayload }) =>
            updateActivity(id, body),
        onSuccess: (_res, { body }) => {
            qc.invalidateQueries({ queryKey: ["activities", body.vendor_id] });
        },
    });
};

/* ---------- DELETE ---------- */
export const useDeleteActivity = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) =>
            deleteActivity(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["activities", vendorId] });
        },
    });
};
