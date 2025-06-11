// app/[locale]/dashboard/initial-info/page.tsx
import VendorAddressForm from "@/components/dashboard/addresses/VendorAddressForm";

export default function InitialInfoPage() {
    return (
        <div className="text-center text-gray-500">
            <VendorAddressForm/>
        </div>
    );
}
