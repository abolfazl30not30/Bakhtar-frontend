// lib/toast.ts ---------------------------------------------------
import { toast, ToastOptions } from "react-toastify";

export const toastOptions: ToastOptions = {
    position: "top-center",
    autoClose: 3500,
    pauseOnFocusLoss: false,
    hideProgressBar: false,
    theme: "colored",
};

export function toastSuccess(msg: string) {
    toast.success(msg, toastOptions);
}
export function toastError(msg: string) {
    toast.error(msg, toastOptions);
}
