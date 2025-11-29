// src/app/[locale]/admin/dashboard/persons/[personId]/page.tsx

type PageProps = {
    params: Promise<{ locale: string; personId: string; }>;
};

export  default async function PersonPage({ params }: PageProps) {
    const { personId } = await params;

    return (
        <div className="w-full p-4 md:p-6">
            <div className="bg-white rounded-lg shadow p-4 md:p-6">
                <h1 className="text-base md:text-lg font-semibold mb-2">
                    شخص شماره #{personId}
                </h1>
                <p className="text-xs md:text-sm text-gray-500">
                    این صفحه در حال حاضر خالی است و بعداً جزئیات پروفایل و اطلاعات
                    شخص در این بخش نمایش داده خواهد شد.
                </p>
            </div>
        </div>
    );
}
