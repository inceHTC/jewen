import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Giriş yap" };

export default function LoginPage() {
  return (
    <AuthShell title="Giriş yap" intro="Siparişlerinizi takip edin, favorilerinizi saklayın.">
      <Suspense fallback={<div className="h-80 animate-pulse border border-line" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
