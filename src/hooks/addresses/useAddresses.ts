import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getVendorAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
} from "@/api/addresses/addressService";
import {AddressPayloadPartial} from "@/types/types";

/* READ: آدرس‌های یک وندور */
export const useVendorAddresses = (vendorId: number | undefined) =>
    useQuery({
        queryKey: ["addresses", vendorId],
        enabled: !!vendorId,
        queryFn: () => getVendorAddresses(vendorId!),
    });

/* CREATE */
export const useCreateAddress = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: AddressPayloadPartial) => createAddress(body),
        onSuccess: (_res, vars) => {
            qc.invalidateQueries({ queryKey: ["addresses", vars.vendor_id] });
        },
    });
};

/* UPDATE */
export const useUpdateAddress = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: number; body: AddressPayloadPartial }) =>
            updateAddress(id, body),
        onSuccess: (_res, vars) => {
            qc.invalidateQueries({ queryKey: ["addresses", vars.body.vendor_id] });
        },
    });
};

/* DELETE */
export const useDeleteAddress = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id }: { id: number; vendorId: number }) => deleteAddress(id),
        onSuccess: (_res, { vendorId }) => {
            qc.invalidateQueries({ queryKey: ["addresses", vendorId] });
        },
    });
};
