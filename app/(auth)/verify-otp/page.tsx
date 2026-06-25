'use client';

import VerifyOtpClient from "@/features/auth/components/VerifyOtpClient";
import { Suspense } from "react";

export default function VerifyOtpPage() {


    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyOtpClient />
        </Suspense>
    );
}