"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { register } from "@/lib/store";
import { safeNext } from "@/lib/safe-next";

export function RegisterForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password.length < 6) return setError("Şifre en az 6 karakter olmalı.");
    if (!f.get("terms")) return setError("Devam etmek için üyelik koşullarını onaylayın.");
    setPending(true);
    const res = await register({
      firstName: String(f.get("firstName")),
      lastName: String(f.get("lastName")),
      email: String(f.get("email")),
      phone: String(f.get("phone")),
      password,
    });
    setPending(false);
    if (!res.ok) return setError(res.error);
    router.push(next);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="mb-1.5 block text-sm">
            Ad
          </label>
          <input id="firstName" name="firstName" required autoComplete="given-name" className="field" />
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1.5 block text-sm">
            Soyad
          </label>
          <input id="lastName" name="lastName" required autoComplete="family-name" className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm">
          E-posta
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1.5 block text-sm">
          Cep telefonu
        </label>
        <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="05xx xxx xx xx" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm">
          Şifre
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          aria-describedby="pw-hint"
          className="field"
        />
        <p id="pw-hint" className="mt-1 text-xs text-taupe-ink">
          En az 6 karakter.
        </p>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="terms" className="mt-1 accent-cocoa" />
        <span className="text-cocoa/85">
          Üyelik koşullarını ve kişisel verilerin işlenmesine ilişkin aydınlatma metnini okudum.
        </span>
      </label>
      <p className=" bg-pearl px-3 py-2 text-xs">
        Demo: hesabınız yalnızca bu tarayıcıda saklanır, sunucuya gönderilmez.
      </p>
      {error && (
        <p role="alert" className=" bg-[#f6e1da] px-3 py-2 text-sm text-[#8a3424]">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="w-full btn btn-primary"
      >
        {pending ? "Hesap açılıyor…" : "Üye ol"}
      </button>
      <p className="text-center text-sm text-taupe-ink">
        Zaten üye misiniz?{" "}
        <Link href={`/giris?next=${encodeURIComponent(next)}`} className="text-cocoa underline underline-offset-4">
          Giriş yapın
        </Link>
      </p>
    </form>
  );
}
