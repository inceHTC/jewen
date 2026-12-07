import Image from "next/image";
import Link from "next/link";
import { pairPrice, type Product, type Variant } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { FavoriteButton } from "./FavoriteButton";

export function ProductCard({
  product,
  priority = false,
  variant,
  showPairPrice = false,
}: {
  product: Product;
  priority?: boolean;
  /** "cift": çift alyans olarak gösterilir (fiyat ve link çift içindir) */
  variant?: Variant;
  /** Tek fiyatının altında çift fiyatını da göster (alyans listesi "Tümü") */
  showPairPrice?: boolean;
}) {
  const sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw";
  const isPair = variant === "cift" && product.pairable;
  const href = `/urun/${product.slug}${isPair ? "?adet=cift" : ""}`;
  const price = isPair ? pairPrice(product) : product.price;
  const oldPrice = isPair ? product.price * 2 : product.oldPrice;
  // Görsel üzerinde tek/çift yazılmaz; seçim ürün sayfasında yapılır
  const badge = product.oldPrice ? "İndirimde" : product.isNew ? "Yeni" : null;
  const label = isPair ? `${product.name}, çift` : product.name;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-ivory">
        <Link href={href} aria-label={label} className="absolute inset-0">
          {/* Üzerine gelince aynı görsel yakınlaşır (yakın çekim etkisi) */}
          <Image
            src={product.images[0]}
            alt=""
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.35]"
          />
        </Link>
        {badge && (
          <span className="caps pointer-events-none absolute left-3 top-3 text-[0.62rem] text-cocoa-deep">{badge}</span>
        )}
        <FavoriteButton productId={product.id} productName={product.name} />
      </div>
      <div className="flex flex-1 flex-col items-center px-2 pb-2 pt-5 text-center">
        <h3 className="text-[0.92rem] leading-snug">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-[0.8rem] text-taupe-ink">
          {isPair ? "Çift alyans, " : ""}
          {isPair ? product.metal.toLocaleLowerCase("tr") : product.metal}
          {product.material === "pirlanta" ? ", pırlanta" : ""}
        </p>
        <p className="mt-2 text-[0.88rem] tabular-nums">
          {oldPrice && <span className="mr-2 text-taupe-ink line-through">{formatPrice(oldPrice)}</span>}
          {formatPrice(price)}
        </p>
        {showPairPrice && product.pairable && !isPair && (
          <p className="mt-0.5 text-xs text-taupe-ink tabular-nums">Çift: {formatPrice(pairPrice(product))}</p>
        )}
      </div>
    </article>
  );
}
