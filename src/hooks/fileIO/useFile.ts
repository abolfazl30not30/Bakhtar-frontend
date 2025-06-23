import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { uploadFile, downloadFile } from "@/api/files/fileService";

/* ---------- UPLOAD ---------- */
export const useUploadFile = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (file: File) => uploadFile(file),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["files"] });
        },
    });
};

/* ---------- DOWNLOAD ---------- */
export const useDownloadFile = (mediaId?: string) =>
    useQuery({
        queryKey: ["file", mediaId],
        queryFn: () => downloadFile(mediaId!),
        enabled: !!mediaId,
    });
