// app/[locale]/dashboard/initial-info/page.tsx
import BankAccountsForm from "@/components/dashboard/banking/BankAccountsForm";

export default function InitialInfoPage() {
    return (
        <div className="text-center text-gray-500">
            <BankAccountsForm/>
        </div>
    );
}
