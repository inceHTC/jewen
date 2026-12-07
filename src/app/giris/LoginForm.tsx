"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/store";
import { safeNext } from "@/lib/safe-next";

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    const res = await login(String(f.get("email")), String(f.get("password")));
    setPending(false);
    if (!res.ok) return setError(res.error);
    router.push(next);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm">
          E-posta
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm">
          Şifre
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {error && (
        <p role="alert" className=" bg-[#f6e1da] px-3 py-2 text-sm text-[#8a3424]">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="w-full btn btn-primary"
      >
        {pending ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
      <p className="text-center text-sm text-taupe-ink">
        Hesabınız yok mu?{" "}
        <Link href={`/uye-ol?next=${encodeURIComponent(next)}`} className="text-cocoa underline underline-offset-4">
          Üye olun
        </Link>
      </p>
    </form>
  );
}
