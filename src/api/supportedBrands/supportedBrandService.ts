import apiClient from "@/lib/apiClient";
import {
    SupportedBrand,
    SupportedBrandPayload, SupportedBrandsBatchRequest, SupportedBrandsBatchResponse,
} from "@/types/types";

/* GET /api/v1/supported_brands/{vendor_id} */
export async function getSupportedBrandsByVendor(
    vendorId: number
): Promise<SupportedBrand[]> {
    const { data } = await apiClient.get<SupportedBrand[]>(
        `/api/v1/supported_brands/${vendorId}`
    );
    return data;
}

/* POST /api/v1/supported_brands */
export async function createSupportedBrand(body: SupportedBrandPayload) {
    const { data } = await apiClient.post<SupportedBrand>(
        "/api/v1/supported_brands",
        body
    );
    return data;
}

/* PUT /api/v1/supported_brands/{id} */
export async function updateSupportedBrand(
    id: number,
    body: SupportedBrandPayload
) {
    const { data } = await apiClient.put<SupportedBrand>(
        `/api/v1/supported_brands/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/supported_brands/{id} */
export async function deleteSupportedBrand(id: number) {
    const { data } = await apiClient.delete<void>(
        `/api/v1/supported_brands/${id}`
    );
    return data;
}

export async function createSupportedBrandsBatch(
    body: SupportedBrandsBatchRequest
): Promise<SupportedBrandsBatchResponse> {
    const { data } = await apiClient.post<SupportedBrandsBatchResponse>(
        "/api/v1/supported_brands/batch",
        body
    );
    return data;
}