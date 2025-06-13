import { useEffect } from "react";
import { useMyVendors } from "@/hooks/vendors/useVendors";
import { useVendorStore } from "@/store/vendorStore";
import { useRouter } from "next/navigation";
import { toastError } from "@/lib/toast";
import { AxiosError } from "axios";

export default function useBootstrapVendors() {
    const { setVendors, clearVendors } = useVendorStore();
    const router = useRouter();

    const { data, error, isSuccess } = useMyVendors();

    /* موفق: Vendorها را در Store بنویس */
    useEffect(() => {
        if (isSuccess && data) {
            setVendors(data);
        }
    }, [isSuccess, data, setVendors]);

    /* خطای 422 ⇒ یعنی Vendor برای این یوزر وجود ندارد */
        useEffect(() => {
               const axiosErr = error as AxiosError | undefined;

                    if (axiosErr?.response?.status === 422) {
                        clearVendors();
                        router.replace("/dashboard/initial-info");
                    } else if (axiosErr && axiosErr.response?.status !== 422) {
                        toastError("خطا در بارگیری اطلاعات تامین‌کننده");
                    }
            }, [error, clearVendors, router]);
}
