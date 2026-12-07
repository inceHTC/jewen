"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";
import { useHydrated, useStore } from "@/lib/store";

export function Favorites() {
  const hydrated = useHydrated();
  const ids = useStore((s) => s.favorites);

  if (!hydrated) return <PageSkeleton />;

  const items = products.filter((p) => ids.includes(p.id));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
      <h1 className="font-display text-5xl font-light">Favorilerim</h1>
      {items.length === 0 ? (
        <div className="mt-12 border border-line px-6 py-16 text-center">
          <Heart size={32} strokeWidth={1.2} className="mx-auto text-taupe" />
          <p className="mt-4 font-display text-3xl font-light">Henüz favoriniz yok</p>
          <p className="mt-3 text-taupe-ink">Ürünlerdeki kalbe dokunarak beğendiklerinizi buraya ekleyin.</p>
          <Link href="/urunler" className="mt-6 btn btn-primary">
            Koleksiyona göz atın
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
