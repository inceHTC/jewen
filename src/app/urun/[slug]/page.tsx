import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductRail } from "@/components/ProductRail";
import { RecentlyViewed, TrackView } from "@/components/RecentlyViewed";
import { Suspense } from "react";
import { getCategory, getProduct, getSub, pairPrice, products } from "@/lib/products";
import { formatPrice, installment } from "@/lib/format";
import { Gallery } from "./Gallery";
import { PurchasePanel } from "./PurchasePanel";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/urun/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "Ürün bulunamadı" };
  return {
    title: p.name,
    description: p.description,
    openGraph: { images: [p.images[0]] },
  };
}

function Accordion({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-line" open={open}>
      <summary className="caps flex cursor-pointer list-none items-center justify-between py-5">
        {title}
        <span className="text-base font-light transition-transform duration-300 group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="pb-6 text-sm leading-relaxed text-taupe-ink">{children}</div>
    </details>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:px-8 xl:gap-24">
      <div className="aspect-square animate-pulse bg-ivory lg:my-8" />
      <div className="mx-auto w-full max-w-md px-6 py-16">
        <div className="mx-auto h-10 w-3/4 animate-pulse bg-ivory" />
        <div className="mx-auto mt-6 h-5 w-1/3 animate-pulse bg-ivory" />
        <div className="mt-12 h-12 animate-pulse bg-ivory" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/urun/[slug]">) {
  // Parametre okuma Suspense içinde: sayfa geçişleri anında başlar, kabuk önceden hazırdır
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: { params: PageProps<"/urun/[slug]">["params"] }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category)!;
  const sub = getSub(product.category, product.sub);
  // Önce aynı alt kategori, sonra aynı kategorideki diğer ürünler
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => Number(b.sub === product.sub) - Number(a.sub === product.sub));
  const code = product.id.toUpperCase().replace("P", "JW-");

  const specs: [string, string][] = [
    ["Ayar", product.karat],
    ["Metal", product.metal],
    ["Ağırlık", `${product.weight.toLocaleString("tr-TR")} gr (yaklaşık)`],
    ...(product.stone ? ([["Taş", product.stone]] as [string, string][]) : []),
  ];

  return (
    <>
      <div className="mx-auto max-w-[1600px] lg:px-8">
        <div className="grid lg:grid-cols-[1.35fr_1fr] lg:gap-16 xl:gap-24">
          <div className="lg:py-8">
            <Gallery images={product.images} name={product.name} />
          </div>

          <div className="px-6 pb-8 pt-10 lg:sticky lg:top-[140px] lg:self-start lg:px-0 lg:py-16">
            <div className="mx-auto max-w-md text-center">
              <nav aria-label="Konum" className="text-xs text-taupe-ink">
                <Link href="/" className="hover:underline">
                  Ana sayfa
                </Link>
                <span className="mx-2">/</span>
                <Link href={`/urunler?kategori=${category.slug}`} className="hover:underline">
                  {category.name}
                </Link>
                {sub && (
                  <>
                    <span className="mx-2">/</span>
                    <Link href={`/urunler?kategori=${category.slug}&alt=${sub.slug}`} className="hover:underline">
                      {sub.name}
                    </Link>
                  </>
                )}
              </nav>
              {product.isNew && <p className="caps mt-8 text-taupe-ink">Yeni</p>}
              <h1 className={`${product.isNew ? "mt-3" : "mt-8"} font-display text-4xl font-light leading-tight sm:text-[2.6rem]`}>
                {product.name}
              </h1>
              <p className="mt-3 text-sm text-taupe-ink">
                {product.karat} {product.metal.toLowerCase()}
                {product.material === "pirlanta" ? ", pırlanta" : ""}
              </p>
              <p className="mt-1 text-xs text-taupe">Referans: {code}</p>

              <p className="mt-8 text-lg tabular-nums">
                {product.oldPrice && (
                  <span className="mr-3 text-taupe-ink line-through">{formatPrice(product.oldPrice)}</span>
                )}
                {formatPrice(product.price)}
                {product.pairable && <span className="ml-2 text-sm text-taupe-ink">(tek)</span>}
              </p>
              <p className="mt-1 text-xs text-taupe-ink">12 taksitle aylık {installment(product.price)}</p>

              <div className="text-left">
                <Suspense fallback={<div className="mt-10 h-48 animate-pulse bg-ivory" />}>
                  <PurchasePanel
                    productId={product.id}
                    productName={product.name}
                    sizes={product.sizes}
                    pairable={product.pairable}
                    price={product.price}
                    pairPrice={product.pairable ? pairPrice(product) : undefined}
                    engraving={product.engraving}
                  />
                </Suspense>
              </div>

              <ul className="mt-10 space-y-1.5 text-xs text-taupe-ink">
                <li>Sigortalı ücretsiz kargo, 1–3 iş günü</li>
                <li>30 gün içinde ücretsiz iade</li>
                <li>Hediye kutusu ve sertifika ile</li>
              </ul>
            </div>

            <div className="mx-auto mt-12 max-w-md border-t border-line">
              <Accordion title="Ürün açıklaması" open>
                <p>{product.description}</p>
              </Accordion>
              <Accordion title="Ürün detayları">
                <dl className="space-y-2">
                  {specs.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[90px_1fr] gap-4">
                      <dt>{k}</dt>
                      <dd className="text-cocoa-deep">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Accordion>
              <Accordion title="Kargo ve iade">
                <p>
                  Siparişiniz 1–3 iş günü içinde sigortalı kargoyla, imza karşılığı teslim edilir. Kullanılmamış ürünleri
                  30 gün içinde ücretsiz iade edebilirsiniz. İsim yazılan ürünlerde iade yapılmaz.
                </p>
              </Accordion>
              <Accordion title="Bakım önerileri">
                <p>
                  Parfüm ve kremden sonra takın, yüzmeden ve sporadan önce çıkarın. Ilık sabunlu suda yumuşak bir
                  fırçayla temizleyip kurulayın. Yılda bir kez mağazamızda ücretsiz taş kontrolü yaptırabilirsiniz.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-12 border-t border-line">
          <ProductRail title="Bunları da beğenebilirsiniz" href={`/urunler?kategori=${category.slug}`} items={related} />
        </div>
      )}

      <RecentlyViewed excludeId={product.id} divider />
      <TrackView productId={product.id} />
    </>
  );
}
