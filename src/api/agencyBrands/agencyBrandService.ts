import apiClient from "@/lib/apiClient";
import { AgencyBrand, AgencyBrandPayload } from "@/types/types";

/* GET /api/v1/agency_brands/{vendor_id} */
export async function getAgencyBrandsByVendor(
    vendorId: number
): Promise<AgencyBrand[]> {
    const { data } = await apiClient.get<AgencyBrand[]>(
        `/api/v1/agency_brands/${vendorId}`
    );
    return data;
}

/* POST /api/v1/agency_brands/{vendor_id} */
export async function createAgencyBrand(body: AgencyBrandPayload) {
    const { data } = await apiClient.post<AgencyBrand>(
        `/api/v1/agency_brands/${body.vendor_id}`,
        body
    );
    return data;
}

/* PUT /api/v1/agency_brands/{id} */
export async function updateAgencyBrand(id: number, body: AgencyBrandPayload) {
    const { data } = await apiClient.put<AgencyBrand>(
        `/api/v1/agency_brands/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/agency_brands/{id} */
export async function deleteAgencyBrand(id: number) {
    const { data } = await apiClient.delete<void>(
        `/api/v1/agency_brands/${id}`
    );
    return data;
}
