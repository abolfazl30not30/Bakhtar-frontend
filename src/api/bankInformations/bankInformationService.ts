import apiClient from "@/lib/apiClient";
import {
    BankInformation,
    BankInformationPayload,
} from "@/types/types";

/* GET /api/v1/bank_informations/{vendor_id} */
export async function getBankInformationsByVendor(
    vendorId: number
): Promise<BankInformation[]> {
    const { data } = await apiClient.get<BankInformation[]>(
        `/api/v1/bank_informations/${vendorId}`
    );
    return data;
}

/* POST /api/v1/bank_informations */
export async function createBankInformation(body: BankInformationPayload) {
    const { data } = await apiClient.post<BankInformation>(
        "/api/v1/bank_informations",
        body
    );
    return data;
}

/* PUT /api/v1/bank_informations/{id} */
export async function updateBankInformation(
    id: number,
    body: BankInformationPayload
) {
    const { data } = await apiClient.put<BankInformation>(
        `/api/v1/bank_informations/${id}`,
        body
    );
    return data;
}

/* DELETE /api/v1/bank_informations/{id} */
export async function deleteBankInformation(id: number) {
    const { data } = await apiClient.delete<void>(
        `/api/v1/bank_informations/${id}`
    );
    return data;
}
