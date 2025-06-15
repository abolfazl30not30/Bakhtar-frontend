import { useEffect } from "react";
import { useMyVendors } from "@/hooks/vendors/useVendors";
import { useVendorStore } from "@/store/vendorStore";
import { useRouter, usePathname } from "next/navigation";

export default function useBootstrapVendors() {
    const { setVendors, clearVendors } = useVendorStore();
    const router     = useRouter();
    const pathname   = usePathname();

    const { data, isSuccess } = useMyVendors();

    useEffect(() => {
        if (!isSuccess) return;

        /** اطمینان از آرایه‌بودن جواب */
        const list =
            data == null
                ? []
                : Array.isArray(data)
                    ? data
                    : [data];

        if (list.length > 0) {
            /* Vendor وجود دارد */
            setVendors(list);
            if (pathname === "/dashboard/initial-info") {
                router.replace("/dashboard/activity");
            }
        } else {
            /* Vendor وجود ندارد */
            clearVendors();
            if (pathname !== "/dashboard/initial-info") {
                router.replace("/dashboard/initial-info");
            }
        }
    }, [isSuccess, data, setVendors, clearVendors, router, pathname]);
}
