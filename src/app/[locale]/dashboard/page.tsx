// app/[locale]/dashboard/page.tsx
import { redirect } from "next/navigation";

interface Props {
    params: Promise<{ locale: string }>;
}

export default async function DashboardIndexPage({ params }: Props) {
    const {locale} = await params
    // redirect(`/${locale}/dashboard/initial-info`);
}