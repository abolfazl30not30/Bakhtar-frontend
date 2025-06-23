import apiClient from "@/lib/apiClient";
import {Address, AddressPayloadPartial} from "@/types/types";

/* GET /api/v1/addresses/{vendor_id} */
export async function getVendorAddresses(
    vendorId: number
): Promise<Address[]> {
    const { data } = await apiClient.get<Address[]>(
        `/api/v1/addresses/${vendorId}`
    );
    return data;
}

/* POST /api/v1/addresses */
export async function createAddress(body: AddressPayloadPartial) {
    const { data } = await apiClient.post<Address>("/api/v1/addresses", body);
    return data;
}

/* PUT /api/v1/addresses/{id} */
export async function updateAddress(id: number, body: AddressPayloadPartial) {
    const { data } = await apiClient.put<Address>(
        `/api/v1/addresses/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/addresses/{id} */
export async function deleteAddress(id: number) {
    const { data } = await apiClient.delete<void>(`/api/v1/addresses/${id}`);
    return data;
}
