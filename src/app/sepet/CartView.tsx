"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { QtyStepper } from "@/components/QtyStepper";
import { getProductById, unitPrice } from "@/lib/products";
import { formatPrice, installment } from "@/lib/format";
import { removeFromCart, selectCartTotal, setQty, useHydrated, useStore } from "@/lib/store";

export function OrderSummary({ total, children }: { total: number; children?: React.ReactNode }) {
  return (
    <aside className="h-fit border border-line p-6 lg:sticky lg:top-28">
      <h2 className="font-display text-2xl font-light">Sipariş özeti</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-taupe-ink">Ürünler</dt>
          <dd className="tabular-nums">{formatPrice(total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-taupe-ink">Sigortalı kargo</dt>
          <dd>Ücretsiz</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-taupe-ink">Hediye paketi</dt>
          <dd>Ücretsiz</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <dt className="font-medium">Toplam</dt>
          <dd className="font-display text-2xl font-light tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>
      <p className="mt-2 text-right text-xs text-taupe-ink">12 taksitle aylık {installment(total)}</p>
      {children}
    </aside>
  );
}

export function CartView() {
  const hydrated = useHydrated();
  const cart = useStore((s) => s.cart);
  const total = useStore(selectCartTotal);

  if (!hydrated) return <PageSkeleton />;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
      <h1 className="font-display text-5xl font-light">Sepetiniz</h1>

      {cart.length === 0 ? (
        <div className="mt-12 border border-line px-6 py-16 text-center">
          <p className="font-display text-3xl font-light">Sepetiniz boş</p>
          <p className="mt-3 text-taupe-ink">Beğendiğiniz parçaları sepete ekleyin, burada görünsün.</p>
          <Link href="/urunler" className="mt-6 btn btn-primary">
            Koleksiyona göz atın
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="divide-y divide-line border border-line px-5 sm:px-7">
            {cart.map((item) => {
              const p = getProductById(item.productId);
              if (!p) return null;
              return (
                <li key={item.key} className="flex gap-5 py-6">
                  <Link href={`/urun/${p.slug}`} className="relative h-32 w-26 shrink-0 overflow-hidden bg-pearl">
                    <Image src={p.images[0]} alt={p.name} fill sizes="104px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <Link href={`/urun/${p.slug}`} className="font-medium hover:underline">
                          {p.name}
                        </Link>
                        <p className="mt-1 text-sm text-taupe-ink">
                          {p.karat} {p.metal.toLowerCase()}
                          {item.variant === "cift" ? `, çift alyans` : ""}
                    {item.size && `, ölçü ${item.size}`}
                    {item.note && `, yazı: “${item.note}”`}
                        </p>
                      </div>
                      <p className="shrink-0 tabular-nums">{formatPrice(unitPrice(p, item.variant) * item.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <QtyStepper label={`${p.name} adedi`} value={item.qty} min={1} onChange={(n) => setQty(item.key, n)} />
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="inline-flex items-center gap-1.5 text-sm text-taupe-ink hover:text-cocoa"
                      >
                        <Trash2 size={15} strokeWidth={1.5} />
                        Kaldır
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <OrderSummary total={total}>
            <Link
              href="/odeme"
              className="mt-6 btn btn-primary"
            >
              Ödemeye geç
            </Link>
            <Link href="/urunler" className="mt-3 block text-center text-sm underline underline-offset-4">
              Alışverişe devam et
            </Link>
          </OrderSummary>
        </div>
      )}
    </div>
  );
}
