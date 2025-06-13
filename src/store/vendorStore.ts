import { create } from "zustand";
import { Vendor } from "@/types/types";

interface VendorState {
    vendors: Vendor[];                // ممکن است کاربر چند Vendor داشته باشد
    setVendors: (v: Vendor[]) => void;
    clearVendors: () => void;
}

export const useVendorStore = create<VendorState>((set) => ({
    vendors: [],
    setVendors: (v) => set({ vendors: v }),
    clearVendors: () => set({ vendors: [] }),
}));
