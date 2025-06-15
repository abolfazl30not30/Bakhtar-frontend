// app/[locale]/dashboard/initial-info/page.tsx
"use client"
import React from "react";
import VendorInitialInfoForm from "@/components/dashboard/inital-info/VendorInitialInfoForm";




export default function InitialInfoPage() {
    return (
        <div className="text-center text-gray-500">
            <VendorInitialInfoForm/>
        </div>
    );
}
