"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Drawer } from "./Drawer";
import { QtyStepper } from "./QtyStepper";
import { getProductById, unitPrice } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { removeFromCart, selectCartCount, selectCartTotal, setQty, ui, useStore, useUi } from "@/lib/store";

export function CartDrawer() {
  const open = useUi((s) => s.cartOpen);
  const cart = useStore((s) => s.cart);
  const count = useStore(selectCartCount);
  const total = useStore(selectCartTotal);
  const router = useRouter();

  const go = (href: string) => {
    ui.closeCart();
    router.push(href);
  };

  return (
    <Drawer
      open={open}
      onClose={ui.closeCart}
      title={`Sepetiniz (${count})`}
      footer={
        cart.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="caps">Ara toplam</span>
              <span className="text-lg tabular-nums">{formatPrice(total)}</span>
            </div>
            <p className="mt-2 text-xs text-taupe-ink">Sigortalı kargo ücretsiz. Taksit seçenekleri ödeme adımında.</p>
            <button type="button" onClick={() => go("/odeme")} className="btn btn-primary mt-6 w-full">
              Ödemeye geç
            </button>
            <button type="button" onClick={() => go("/sepet")} className="btn btn-outline mt-2 w-full">
              Sepeti görüntüle
            </button>
          </div>
        )
      }
    >
      {cart.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <p className="font-display text-3xl font-light">Sepetiniz boş</p>
          <p className="mt-3 text-sm text-taupe-ink">Beğendiğiniz parçaları sepete ekleyin, burada görünsün.</p>
          <button type="button" onClick={() => go("/urunler")} className="btn btn-primary mt-8">
            Mücevherleri keşfedin
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-line px-6">
          {cart.map((item) => {
            const p = getProductById(item.productId);
            if (!p) return null;
            return (
              <li key={item.key} className="flex gap-5 py-6">
                <Link href={`/urun/${p.slug}`} onClick={ui.closeCart} className="relative h-28 w-28 shrink-0 bg-ivory">
                  <Image src={p.images[0]} alt={p.name} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link href={`/urun/${p.slug}`} onClick={ui.closeCart} className="text-sm hover:underline">
                    {p.name}
                  </Link>
                  <p className="mt-1 text-xs text-taupe-ink">
                    {p.karat} {p.metal.toLowerCase()}
                    {item.variant === "cift" ? `, çift alyans` : ""}
                    {item.size && `, ölçü ${item.size}`}
                    {item.note && `, yazı: “${item.note}”`}
                  </p>
                  <p className="mt-2 text-sm tabular-nums">{formatPrice(unitPrice(p, item.variant) * item.qty)}</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QtyStepper label={`${p.name} adedi`} value={item.qty} min={1} onChange={(n) => setQty(item.key, n)} />
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="text-xs text-taupe-ink underline underline-offset-4 hover:text-cocoa-deep"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
