'use client';

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useVerifyResetOtpMutation } from "@/features/auth/authApi";

export default function VerifyOtpClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") ?? "";

  const [otp, setOtp] = useState("");
  const [verifyOtp, { isLoading }] = useVerifyResetOtpMutation();

  const handleVerify = async () => {
    try {
      await verifyOtp({ email, otp }).unwrap();

      toast.success("OTP verified");

      router.push(`/reset-password?email=${email}&otp=${otp}`);

    } catch (err: any) {
      toast.error(err?.data?.message ?? "Invalid OTP");
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      <h2 className="text-xl font-semibold">Verify OTP</h2>

      <p className="text-sm text-muted-foreground">
        Enter the OTP sent to {email}
      </p>

      <Input
        placeholder="Enter 6 digit OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />

      <Button onClick={handleVerify} className="w-full" disabled={isLoading}>
        Verify OTP
      </Button>
    </div>
  );
}