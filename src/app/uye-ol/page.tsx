import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Üye ol" };

export default function RegisterPage() {
  return (
    <AuthShell title="Üye olun" intro="Bir dakikada hesap açın; siparişleriniz ve favorileriniz tek yerde dursun.">
      <Suspense fallback={<div className="h-[460px] animate-pulse border border-line" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
