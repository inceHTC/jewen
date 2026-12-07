"use client";

import { Heart } from "lucide-react";
import { toggleFavorite, useStore } from "@/lib/store";

export function FavoriteButton({
  productId,
  productName,
  variant = "overlay",
}: {
  productId: string;
  productName: string;
  variant?: "overlay" | "inline";
}) {
  const active = useStore((s) => s.favorites.includes(productId));
  const label = active ? `${productName} ürününü favorilerden çıkar` : `${productName} ürününü favorilere ekle`;

  if (variant === "inline") {
    return (
      <button
        type="button"
        aria-pressed={active}
        onClick={() => toggleFavorite(productId)}
        className="caps inline-flex items-center gap-2 hover:opacity-60"
      >
        <Heart size={16} strokeWidth={1.3} className={active ? "fill-cocoa-deep" : ""} />
        {active ? "Favorilerinizde" : "Favorilere ekle"}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        toggleFavorite(productId);
      }}
      className="absolute right-2 top-2 z-10 inline-flex h-9 w-9 items-center justify-center text-cocoa-deep transition-opacity hover:opacity-60"
    >
      <Heart size={17} strokeWidth={1.2} className={active ? "fill-cocoa-deep" : ""} />
    </button>
  );
}
