import apiClient from "@/lib/apiClient";
import {
    SubmitCheckResponse,
    Vendor,
    VendorPayload,
    VendorCartableSearchRequest,
    VendorCartableSearchResponse,
} from "@/types/types";

/* helper یک خطی برای GET لیستی */
const fetchList = <T,>(path: string) => async () => {
    const { data } = await apiClient.get<T>(path);
    return data;
};

/* ----------------------  CRUD  ------------------------------ */

/** GET /api/v1/vendors */
export const getVendors = fetchList<Vendor[]>("/api/v1/vendors");

/** POST /api/v1/vendors */
export async function createVendor(body: VendorPayload ) {
    const { data } = await apiClient.post<Vendor>("/api/v1/vendors", body);
    return data;
}

/** GET /api/v1/vendors/{id} */
export async function getVendor(id: number) {
    const { data } = await apiClient.get<Vendor>(`/api/v1/vendors/${id}`);
    return data;
}

/** PUT /api/v1/vendors/{id} */
export async function updateVendor(id: number, body: VendorPayload ) {
    const { data } = await apiClient.put<Vendor>(
        `/api/v1/vendors/${id}`,
        body
    );
    return data;
}

/** DELETE /api/v1/vendors/{id} */
export async function deleteVendor(id: number) {
    const { data } = await apiClient.delete<void>(`/api/v1/vendors/${id}`);
    return data;
}

/** GET /api/v1/vendors/me  (برمی‌گرداند آرایه‌ای از Vendor) */
export const getMyVendors = fetchList<Vendor[]>("/api/v1/vendors/me");

export async function submitVendor(id: number) {
    const { data } = await apiClient.get<SubmitCheckResponse>(
        `/api/v1/vendors/submit/${id}`
    );
    return data;
}

/* ---------- POST /api/v1/vendors/cartable/search ---------- */
/**
 * page و size → در query
 * سایر فیلدها (شامل sort_by و sort_order) → در body
 */
export async function searchVendorCartable(
    req: VendorCartableSearchRequest
): Promise<VendorCartableSearchResponse> {
    const { page, size = 50, ...body } = req;

    const { data } = await apiClient.post<VendorCartableSearchResponse>(
        "/api/v1/vendors/cartable/search",
        body,
        {
            params: {
                page,
                size,
            },
        }
    );

    return data;
}
