"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { OrderSummary } from "../sepet/CartView";
import { getProductById } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { placeOrder, selectCartTotal, selectUser, useHydrated, useStore, type Order } from "@/lib/store";

const INSTALLMENTS = [1, 3, 6, 12];

const formatCard = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function Field({
  label,
  name,
  error,
  className = "",
  ...rest
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm">
        {label}
      </label>
      <input id={name} name={name} className="field" aria-invalid={!!error} aria-describedby={error ? `${name}-err` : undefined} {...rest} />
      {error && (
        <p id={`${name}-err`} className="mt-1 text-xs text-[#9a3b2a]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Checkout() {
  const hydrated = useHydrated();
  const user = useStore(selectUser);
  const cart = useStore((s) => s.cart);
  const total = useStore(selectCartTotal);

  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [installments, setInstallments] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) return <PageSkeleton />;

  if (order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-8">
        <CheckCircle2 size={44} strokeWidth={1.2} className="mx-auto text-taupe" />
        <h1 className="mt-6 font-display text-5xl font-light">Siparişiniz alındı</h1>
        <p className="mt-4 text-cocoa/85">
          <span className="font-medium">{order.id}</span> numaralı siparişiniz hazırlanıyor. Kargoya verildiğinde{" "}
          {user?.email} adresine bilgi göndereceğiz.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/hesabim" className="btn btn-primary">
            Siparişlerimi görüntüle
          </Link>
          <Link href="/urunler" className="btn btn-outline">
            Alışverişe devam et
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-8">
        <h1 className="font-display text-4xl font-light">Ödeme için sepetinizde ürün olmalı</h1>
        <Link href="/urunler" className="mt-6 btn btn-primary">
          Koleksiyona göz atın
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-8">
        <Lock size={32} strokeWidth={1.3} className="mx-auto text-taupe" />
        <h1 className="mt-5 font-display text-4xl font-light">Siparişi tamamlamak için giriş yapın</h1>
        <p className="mt-3 text-taupe-ink">Sepetiniz korunur; giriş yaptıktan sonra kaldığınız yerden devam edersiniz.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/giris?next=/odeme" className="btn btn-primary">
            Giriş yap
          </Link>
          <Link href="/uye-ol?next=/odeme" className="btn btn-outline">
            Üye ol
          </Link>
        </div>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const next: Record<string, string> = {};
    for (const k of ["fullName", "phone", "city", "district", "line", "cardName"]) {
      if (!get(k)) next[k] = "Bu alan zorunlu.";
    }
    if (card.replace(/\s/g, "").length !== 16) next.card = "Kart numarası 16 haneli olmalı.";
    const [mm, yy] = expiry.split("/");
    if (!mm || !yy || +mm < 1 || +mm > 12 || yy.length !== 2) next.expiry = "AA/YY biçiminde girin.";
    if (!/^\d{3}$/.test(get("cvc"))) next.cvc = "3 haneli kod.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    // Ödeme sağlayıcısına gidiş-dönüşü taklit eder
    window.setTimeout(() => {
      const o = placeOrder(
        {
          fullName: get("fullName"),
          phone: get("phone"),
          city: get("city"),
          district: get("district"),
          line: get("line"),
        },
        installments,
      );
      setSubmitting(false);
      if (o) {
        setOrder(o);
        window.scrollTo({ top: 0 });
      }
    }, 900);
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <h1 className="font-display text-5xl font-light">Ödeme</h1>
      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <section className="border border-line p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light">Teslimat adresi</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Ad soyad" name="fullName" defaultValue={`${user.firstName} ${user.lastName}`} autoComplete="name" error={errors.fullName} />
              <Field label="Telefon" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" error={errors.phone} />
              <Field label="İl" name="city" autoComplete="address-level1" error={errors.city} />
              <Field label="İlçe" name="district" autoComplete="address-level2" error={errors.district} />
              <Field label="Açık adres" name="line" autoComplete="street-address" className="sm:col-span-2" error={errors.line} />
            </div>
          </section>

          <section className="border border-line p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light">Kart bilgileri</h2>
            <p className="mt-2 bg-pearl px-3 py-2 text-xs">
              Bu bir demo mağazadır. Gerçek kart bilgisi girmeyin; örneğin 4242 4242 4242 4242 kullanabilirsiniz.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <Field label="Kart üzerindeki isim" name="cardName" autoComplete="cc-name" className="sm:col-span-4" error={errors.cardName} />
              <Field
                label="Kart numarası"
                name="card"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                value={card}
                onChange={(e) => setCard(formatCard(e.target.value))}
                className="sm:col-span-2"
                error={errors.card}
              />
              <Field
                label="Son kullanma"
                name="expiry"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="AA/YY"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                error={errors.expiry}
              />
              <Field label="CVC" name="cvc" inputMode="numeric" autoComplete="cc-csc" maxLength={3} placeholder="000" error={errors.cvc} />
            </div>

            <fieldset className="mt-8">
              <legend className="text-sm font-medium">Taksit seçenekleri</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {INSTALLMENTS.map((n) => (
                  <label
                    key={n}
                    className={`flex cursor-pointer items-center justify-between border px-4 py-3 text-sm transition-colors ${
                      installments === n ? "border-cocoa bg-pearl" : "border-line hover:border-taupe"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="installments"
                        checked={installments === n}
                        onChange={() => setInstallments(n)}
                        className="accent-cocoa"
                      />
                      {n === 1 ? "Tek çekim" : `${n} taksit`}
                    </span>
                    <span className="tabular-nums text-taupe-ink">
                      {n === 1 ? formatPrice(total) : `${n} × ${formatPrice(Math.ceil(total / n))}`}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        </div>

        <OrderSummary total={total}>
          <ul className="mt-6 space-y-3 border-t border-line pt-5">
            {cart.map((i) => {
              const p = getProductById(i.productId);
              if (!p) return null;
              return (
                <li key={i.key} className="flex items-center gap-3 text-sm">
                  <span className="relative h-12 w-10 shrink-0 overflow-hidden bg-pearl">
                    <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {p.name}
                    {i.variant === "cift" && <span className="text-taupe-ink"> (çift)</span>}
                    {i.qty > 1 && <span className="text-taupe-ink"> × {i.qty}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full btn btn-primary"
          >
            {submitting ? "Ödeme onaylanıyor…" : `${formatPrice(total)} öde`}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-taupe-ink">
            <Lock size={12} /> 256 bit SSL ile korunan ödeme (demo)
          </p>
        </OrderSummary>
      </form>
    </div>
  );
}
