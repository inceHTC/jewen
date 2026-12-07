"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

/** Yatay kayan ürün şeridi */
export function ProductRail({
  title,
  intro,
  href,
  items,
  action,
}: {
  title: string;
  intro?: string;
  href?: string;
  items: Product[];
  /** Başlığın altında gösterilecek ek kontrol (örn. "Geçmişi temizle") */
  action?: React.ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: "smooth" });
  };

  return (
    <section className="py-12 sm:py-20">
      <div className="mx-auto max-w-[1600px] px-4 text-center sm:px-8">
        <h2 className="font-display text-3xl font-light sm:text-5xl">{title}</h2>
        {intro && <p className="mx-auto mt-2 max-w-lg text-sm text-taupe-ink sm:mt-4 sm:text-base">{intro}</p>}
        {action && <div className="mt-3">{action}</div>}
      </div>
      <div className="relative mx-auto mt-6 max-w-[1600px] px-4 sm:mt-12 sm:px-8">
        <ul ref={ref} className="scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto">
          {items.map((p) => (
            <li key={p.id} className="w-[calc(50%-4px)] shrink-0 snap-start md:w-[calc(33.333%-5.34px)] lg:w-[calc(25%-6px)]">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Önceki ürünler"
          onClick={() => scroll(-1)}
          className="absolute left-0 top-[38%] hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/90 transition-colors hover:bg-white md:inline-flex"
        >
          <ChevronLeft size={20} strokeWidth={1.2} />
        </button>
        <button
          type="button"
          aria-label="Sonraki ürünler"
          onClick={() => scroll(1)}
          className="absolute right-0 top-[38%] hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/90 transition-colors hover:bg-white md:inline-flex"
        >
          <ChevronRight size={20} strokeWidth={1.2} />
        </button>
      </div>
      {href && (
        <div className="mt-8 text-center sm:mt-10">
          <Link href={href} className="link-under">
            Tümünü keşfedin
          </Link>
        </div>
      )}
    </section>
  );
}
