import apiClient from "@/lib/apiClient";

export interface FileUploadResponse {
    filename: string;
}

/* POST /api/v1/files/upload */
export async function uploadFile(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.post<FileUploadResponse>(
        "/api/v1/files/upload",
        form,
        {
            headers: { "Content-Type": "multipart/form-data" },
        }
    );
    return data.filename;
}

/* GET /api/v1/files/media/{media_id} */
export async function downloadFile(mediaId: string): Promise<Blob> {
    const response = await apiClient.get<Blob>(
        `/api/v1/files/media/${encodeURIComponent(mediaId)}`,
        { responseType: "blob" }
    );
    return response.data;
}
