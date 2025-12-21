import CompanyDetailsPage from "@/components/admin/Companies/Details/CompanyDetailsPage";
import { notFound } from "next/navigation";

interface Props {
    params: Promise<{ vendorId: string; locale: string }>;
}

export default async function CompanyDetailsRoute({ params }: Props) {
    const { vendorId } = await params;
    const id = Number(vendorId);
    if (!Number.isFinite(id) || id <= 0) {
        notFound();
    }
    return <CompanyDetailsPage vendorId={id} />;
}
