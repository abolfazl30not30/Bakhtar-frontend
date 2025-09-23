import apiClient from "@/lib/apiClient";
import { Staff, StaffCreatePayload, StaffUpdatePayload } from "@/types/types";

/* لیست کارکنان یک وندور ─ GET /api/v1/staffs/{vendor_id} */
export async function getStaffsByVendor(vendorId: number): Promise<Staff[]> {
    const { data } = await apiClient.get<Staff[]>(`/api/v1/staffs/${vendorId}`);
    return data;
}

/* ایجاد کارمند ─ POST /api/v1/staffs */
export async function createStaff(body: StaffCreatePayload) {
    const { data } = await apiClient.post<Staff>("/api/v1/staffs", body);
    return data;
}

/* ویرایش کارمند ─ PUT /api/v1/staffs/{id} */
export async function updateStaff(id: number, body: StaffUpdatePayload) {
    const { data } = await apiClient.put<Staff>(`/api/v1/staffs/${id}`, body);
    return data;
}

/* حذف کارمند ─ DELETE /api/v1/staffs/{id} */
export async function deleteStaff(id: number) {
    const { data } = await apiClient.delete<void>(`/api/v1/staffs/${id}`);
    return data;
}
