"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Package } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { formatDate, formatPrice } from "@/lib/format";
import { logout, selectUser, updateProfile, useHydrated, useStore } from "@/lib/store";

type Tab = "siparisler" | "bilgiler";

export function Account() {
  const hydrated = useHydrated();
  const user = useStore(selectUser);
  const allOrders = useStore((s) => s.orders);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("siparisler");
  const [saved, setSaved] = useState(false);

  const orders = useMemo(() => allOrders.filter((o) => o.userId === user?.id), [allOrders, user]);

  useEffect(() => {
    if (hydrated && !user) router.replace("/giris?next=/hesabim");
  }, [hydrated, user, router]);

  if (!hydrated || !user) return <PageSkeleton />;

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    updateProfile({
      firstName: String(f.get("firstName")).trim(),
      lastName: String(f.get("lastName")).trim(),
      phone: String(f.get("phone")).trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  const tabBtn = (id: Tab, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`border-b-2 pb-3 text-sm transition-colors ${
        tab === id ? "border-cocoa text-cocoa" : "border-transparent text-taupe-ink hover:text-cocoa"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-taupe-ink">{formatDate(user.createdAt)} tarihinden beri üye</p>
          <h1 className="mt-1 font-display text-5xl font-light">Merhaba, {user.firstName}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="btn btn-outline"
        >
          Çıkış yap
        </button>
      </div>

      <div role="tablist" className="mt-10 flex gap-8 border-b border-line">
        {tabBtn("siparisler", `Siparişlerim (${orders.length})`)}
        {tabBtn("bilgiler", "Üyelik bilgilerim")}
      </div>

      {tab === "siparisler" ? (
        <div role="tabpanel" className="mt-8">
          {orders.length === 0 ? (
            <div className="border border-line px-6 py-14 text-center">
              <Package size={32} strokeWidth={1.2} className="mx-auto text-taupe" />
              <p className="mt-4 font-display text-2xl font-light">Henüz siparişiniz yok</p>
              <p className="mt-2 text-sm text-taupe-ink">İlk siparişinizi verdiğinizde durumunu buradan takip edebilirsiniz.</p>
              <Link href="/urunler" className="mt-6 btn btn-primary">
                Koleksiyona göz atın
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="border border-line p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                    <div>
                      <p className="font-medium">Sipariş {o.id}</p>
                      <p className="mt-0.5 text-sm text-taupe-ink">
                        {formatDate(o.createdAt)}, {o.installments === 1 ? "tek çekim" : `${o.installments} taksit`}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block caps text-taupe-ink">{o.status}</span>
                      <p className="mt-1.5 tabular-nums">{formatPrice(o.total)}</p>
                    </div>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-4">
                    {o.lines.map((l) => (
                      <li key={`${l.productId}-${l.size}`} className="flex items-center gap-3 text-sm">
                        <span className="relative h-14 w-12 overflow-hidden bg-pearl">
                          <Image src={l.image} alt="" fill sizes="48px" className="object-cover" />
                        </span>
                        <span>
                          {l.name}
                          <span className="block text-xs text-taupe-ink">
                            {l.qty} adet{l.size && `, ölçü ${l.size}`}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs text-taupe-ink">
                    Teslimat: {o.address.district} / {o.address.city}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <form role="tabpanel" onSubmit={onSave} className="mt-8 max-w-lg space-y-5 border border-line p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="mb-1.5 block text-sm">
                Ad
              </label>
              <input id="firstName" name="firstName" defaultValue={user.firstName} required className="field" />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-1.5 block text-sm">
                Soyad
              </label>
              <input id="lastName" name="lastName" defaultValue={user.lastName} required className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm">
              E-posta
            </label>
            <input id="email" value={user.email} readOnly className="field bg-pearl text-taupe-ink" />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm">
              Cep telefonu
            </label>
            <input id="phone" name="phone" type="tel" defaultValue={user.phone} className="field" />
          </div>
          <div className="flex items-center gap-4">
            <button className="btn btn-primary">Bilgileri kaydet</button>
            {saved && (
              <p role="status" className="text-sm text-taupe-ink">
                Bilgileriniz kaydedildi.
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
