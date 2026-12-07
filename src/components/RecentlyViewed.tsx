"use client";

import { useEffect } from "react";
import { ProductRail } from "./ProductRail";
import { getProductById } from "@/lib/products";
import { clearRecent, trackView, useHydrated, useStore } from "@/lib/store";

/** Ürün sayfasında gezilen ürünü kaydeder (görünür bir şey çizmez). */
export function TrackView({ productId }: { productId: string }) {
  useEffect(() => {
    trackView(productId);
  }, [productId]);
  return null;
}

/**
 * "En son gezdikleriniz" şeridi. Veriler tarayıcıda saklanır;
 * hiç ürün gezilmemişse (ya da yalnızca şu an bakılan ürün varsa) hiç görünmez.
 */
export function RecentlyViewed({ excludeId, divider = false }: { excludeId?: string; divider?: boolean }) {
  const hydrated = useHydrated();
  const ids = useStore((s) => s.recent);
  if (!hydrated) return null;

  const items = ids
    .filter((id) => id !== excludeId)
    .map((id) => getProductById(id))
    .filter((p) => p !== undefined);
  if (items.length === 0) return null;

  return (
    <div>
      {/* Sayfadaki diğer bölümlerle aynı hizada ince ayırıcı */}
      {divider && (
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="border-t border-line" />
        </div>
      )}
      <ProductRail
        title="En son gezdikleriniz"
        items={items}
        action={
          <button
            type="button"
            onClick={clearRecent}
            className="text-xs text-taupe-ink underline underline-offset-4 hover:text-cocoa-deep"
          >
            Geçmişi temizle
          </button>
        }
      />
    </div>
  );
}
