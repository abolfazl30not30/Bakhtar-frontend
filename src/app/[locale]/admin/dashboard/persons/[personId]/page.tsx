// src/app/[locale]/admin/dashboard/persons/[personId]/page.tsx

import PersonDetailsPage from "@/components/admin/Presons/PersonDetailsPage";

type PageProps = {
    params: Promise<{ locale: string; personId: string }>;
};

export default async function PersonPage({ params }: PageProps) {
    const { personId } = await params;
    const id = Number(personId);

    return (
        <div className="w-full p-4 md:p-6">
            <PersonDetailsPage personId={Number.isFinite(id) ? id : 0} />
        </div>
    );
}
