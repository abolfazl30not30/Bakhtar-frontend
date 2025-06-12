import apiClient from "@/lib/apiClient";
import { Activity, ActivityPayload } from "@/types/types";

/* GET /api/v1/activities/{vendor_id} */
export async function getActivitiesByVendor(
    vendorId: number
): Promise<Activity[]> {
    const { data } = await apiClient.get<Activity[]>(
        `/api/v1/activities/${vendorId}`
    );
    return data;
}

/* POST /api/v1/activities */
export async function createActivity(body: ActivityPayload) {
    const { data } = await apiClient.post<Activity>(
        "/api/v1/activities",
        body
    );
    return data;
}

/* PUT /api/v1/activities/{id} */
export async function updateActivity(id: number, body: ActivityPayload) {
    const { data } = await apiClient.put<Activity>(
        `/api/v1/activities/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/activities/{id} */
export async function deleteActivity(id: number) {
    const { data } = await apiClient.delete<void>(
        `/api/v1/activities/${id}`
    );
    return data;
}
