import apiClient from "@/lib/apiClient";
import { Document, DocumentPayload } from "@/types/types";

/* GET /api/v1/documents/{vendor_id} */
export async function getDocumentsByVendor(
    vendorId: number
): Promise<Document[]> {
    const { data } = await apiClient.get<Document[]>(
        `/api/v1/documents/${vendorId}`
    );
    return data;
}

/* POST /api/v1/documents */
export async function createDocument(body: DocumentPayload) {
    const { data } = await apiClient.post<Document>("/api/v1/documents", body);
    return data;
}

/* PUT /api/v1/documents/{id} */
export async function updateDocument(id: number, body: DocumentPayload) {
    const { data } = await apiClient.put<Document>(
        `/api/v1/documents/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/documents/{id} */
export async function deleteDocument(id: number) {
    const { data } = await apiClient.delete<void>(`/api/v1/documents/${id}`);
    return data;
}
