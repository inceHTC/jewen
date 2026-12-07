"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import {
  categories,
  getCategory,
  getSub,
  materials,
  products,
  unitPrice,
  type CategorySlug,
  type Product,
  type Variant,
} from "@/lib/products";

const sorts = [
  { value: "onerilen", label: "Önerilen" },
  { value: "yeni", label: "Yeni gelenler" },
  { value: "populer", label: "En çok tercih edilen" },
  { value: "fiyat-artan", label: "Fiyat: düşükten yükseğe" },
  { value: "fiyat-azalan", label: "Fiyat: yüksekten düşüğe" },
];

const normalize = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");

const selectCls = "select-line w-full min-w-0 lg:w-auto";

type Tab = { key: string | null; name: string; count: number; href: string; active: boolean };

function Tabs({ items, small = false }: { items: Tab[]; small?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const activeKey = items.find((t) => t.active)?.name;

  // Seçili sekme dar ekranda kenarda kalmasın: liste içinde görünür alana kaydır
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !el) return;
    const left = el.offsetLeft - list.offsetLeft;
    if (left < list.scrollLeft || left + el.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: left - (list.clientWidth - el.offsetWidth) / 2 });
    }
  }, [activeKey]);

  return (
    <ul ref={listRef} className={`scrollbar-none -mx-1 flex overflow-x-auto px-1 ${small ? "gap-5" : "gap-7"}`}>
      {items.map((t) => (
        <li key={t.name} className="shrink-0">
          <Link
            href={t.href}
            scroll={false}
            aria-current={t.active ? "true" : undefined}
            className={`caps block border-b py-2 transition-colors ${small ? "text-[0.65rem]" : ""} ${
              t.active ? "border-cocoa-deep" : "border-transparent text-taupe-ink hover:text-cocoa-deep"
            }`}
          >
            {t.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Catalog() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Eski "koleksiyon=alyans" linkleri Yüzük > Alyans'a karşılık gelir
  const legacyAlyans = params.get("koleksiyon") === "alyans";
  const kategoriParam = legacyAlyans ? "yuzuk" : params.get("kategori");
  const category = kategoriParam ? getCategory(kategoriParam) : undefined;
  const kategori = (category?.slug ?? null) as CategorySlug | null;
  const altParam = legacyAlyans ? "alyans" : params.get("alt");
  const sub = kategori && altParam ? getSub(kategori, altParam) : undefined;
  const alt = sub?.slug ?? null;

  // Eski "metal=altin" linkleri sade altın filtresine (malzeme=altin) karşılık gelir
  const malzeme = params.get("malzeme") ?? (params.get("metal") === "altin" ? "altin" : null);
  const q = params.get("q")?.trim() ?? "";
  const siralama = params.get("siralama") ?? "onerilen";
  // Alyans: her model tek ve çift olarak ayrı kart; adet=tek|cift ile süzülür
  const isAlyans = alt === "alyans";
  const adet = isAlyans ? params.get("adet") : null;

  const hrefWith = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("koleksiyon");
    if (next.get("metal") === "altin" && !next.has("malzeme")) next.set("malzeme", "altin");
    next.delete("metal");
    if (legacyAlyans) {
      next.set("kategori", "yuzuk");
      next.set("alt", "alyans");
    }
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    const s = next.toString();
    return s ? `${pathname}?${s}` : pathname;
  };
  const go = (patch: Record<string, string | null>) => router.replace(hrefWith(patch), { scroll: false });

  // Kategori, alt kategori ve malzeme dışındaki filtreler
  const scope = products.filter(
    (p) =>
      !q ||
      normalize(
        `${p.name} ${p.metal} ${p.karat} ${p.stone ?? ""} ${getCategory(p.category)?.name} ${
          getSub(p.category, p.sub)?.name ?? ""
        }`,
      ).includes(normalize(q)),
  );

  const inMaterial = scope.filter((p) => !malzeme || p.material === malzeme);
  const inCategory = inMaterial.filter((p) => !kategori || p.category === kategori);

  const results = inCategory.filter((p) => !alt || p.sub === alt);
  if (siralama === "yeni") results.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
  if (siralama === "populer") results.sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller));

  const materialBase = scope.filter((p) => (!kategori || p.category === kategori) && (!alt || p.sub === alt));
  const materialCounts = new Map(
    materials.map((m) => [m.slug, materialBase.filter((p) => p.material === m.slug).length]),
  );

  // Kartlar: alyans sayfasında "Tümü"de her model bir kez (tek fiyatı + altında çift fiyatı),
  // "Çift alyans" sekmesinde çift fiyatıyla, "Tek alyans" sekmesinde tek fiyatıyla gösterilir
  const entries: { product: Product; variant?: Variant; showPairPrice?: boolean }[] =
    isAlyans && adet === "cift"
      ? results.filter((p) => p.pairable).map((p) => ({ product: p, variant: "cift" as const }))
      : results.map((p) => ({ product: p, showPairPrice: isAlyans && !adet }));
  if (siralama === "fiyat-artan")
    entries.sort((a, b) => unitPrice(a.product, a.variant) - unitPrice(b.product, b.variant));
  if (siralama === "fiyat-azalan")
    entries.sort((a, b) => unitPrice(b.product, b.variant) - unitPrice(a.product, a.variant));

  // Sekmeler: kategori seçiliyse alt kategoriler, değilse kategoriler. Boş olanlar gösterilmez.
  const primaryTabs: Tab[] = category
    ? [
        { key: null, name: "Tümü", count: inCategory.length, href: hrefWith({ alt: null, adet: null }), active: !alt },
        ...category.subs.map((s) => ({
          key: s.slug,
          name: s.name,
          count: inCategory.filter((p) => p.sub === s.slug).length,
          href: hrefWith({ alt: s.slug, adet: null }),
          active: alt === s.slug,
        })),
      ].filter((t) => t.key === null || t.count > 0 || t.active)
    : [
        {
          key: null,
          name: "Tümü",
          count: inMaterial.length,
          href: hrefWith({ kategori: null, alt: null }),
          active: true,
        },
        ...categories.map((c) => ({
          key: c.slug,
          name: c.name,
          count: inMaterial.filter((p) => p.category === c.slug).length,
          href: hrefWith({ kategori: c.slug, alt: null }),
          active: false,
        })),
      ].filter((t) => t.key === null || t.count > 0);
  const showPrimary = primaryTabs.length > 2 || !!alt;

  const pairCount = results.filter((p) => p.pairable).length;
  const alyansTabs: Tab[] = [
    { key: null, name: "Tümü", count: results.length, href: hrefWith({ adet: null }), active: !adet },
    { key: "tek", name: "Tek alyans", count: results.length, href: hrefWith({ adet: "tek" }), active: adet === "tek" },
    { key: "cift", name: "Çift alyans", count: pairCount, href: hrefWith({ adet: "cift" }), active: adet === "cift" },
  ];

  const material = materials.find((m) => m.slug === malzeme);
  const lower = (s: string) => s.toLocaleLowerCase("tr");
  const title = q
    ? `“${q}”`
    : sub
      ? sub.name
      : category
        ? material
          ? `${material.name} ${lower(category.name)}`
          : category.name
        : material
          ? material.slug === "altin"
            ? "Altın"
            : `${material.name} takılar`
          : "Tüm mücevherler";

  const subtitle = q
    ? "araması için sonuçlar"
    : isAlyans
      ? "İç yüzeye isim ve tarih yazımı ücretsiz. Ölçünüzü bilmiyorsanız ölçü yüzüğünü adresinize gönderelim."
      : category
        ? `${category.tagline}.`
        : material?.slug === "altin"
          ? "14 ve 22 ayar sade altın yüzük, kolye, küpe, bileklik, bilezik ve setler."
          : "Altın ve pırlanta takılar; mağazada ve online.";

  return (
    <div>
      <div className="mx-auto max-w-3xl px-6 pb-10 pt-12 text-center sm:pb-12 sm:pt-14">
        <nav aria-label="Konum" className="text-xs text-taupe-ink">
          <Link href="/" className="hover:underline">
            Ana sayfa
          </Link>
          {q ? (
            <>
              <span className="mx-2">/</span>
              <span>Arama</span>
            </>
          ) : (
            <>
              {category && (
                <>
                  <span className="mx-2">/</span>
                  {sub ? (
                    <Link href={`/urunler?kategori=${category.slug}`} className="hover:underline">
                      {category.name}
                    </Link>
                  ) : (
                    <span>{category.name}</span>
                  )}
                </>
              )}
              {(sub || !category) && (
                <>
                  <span className="mx-2">/</span>
                  <span>{sub ? sub.name : title}</span>
                </>
              )}
            </>
          )}
        </nav>
        <h1 className="mt-5 font-display text-5xl font-light sm:mt-6 sm:text-6xl">{title}</h1>
        <p className="mt-4 text-taupe-ink">{subtitle}</p>
      </div>

      <div className="border-y border-line">
        <div
          className={`mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-8 lg:flex-row lg:items-center ${
            showPrimary ? "lg:justify-between" : "lg:justify-end"
          }`}
        >
          {showPrimary && (
            <div className="min-w-0">
              <Tabs items={primaryTabs} />
              {isAlyans && (
                <div className="mt-1 border-t border-line pt-1">
                  <Tabs items={alyansTabs} small />
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-5 sm:gap-6">
            <label className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
              <span className="caps text-taupe-ink">Malzeme</span>
              <select
                value={malzeme ?? ""}
                onChange={(e) => go({ malzeme: e.target.value || null })}
                className={selectCls}
              >
                <option value="">Tümü</option>
                {materials
                  .filter((m) => (materialCounts.get(m.slug) ?? 0) > 0 || m.slug === malzeme)
                  .map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
              <span className="caps text-taupe-ink">Sırala</span>
              <select
                value={siralama}
                onChange={(e) => go({ siralama: e.target.value === "onerilen" ? null : e.target.value })}
                className={selectCls}
              >
                {sorts.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        {/* Ürün sayısı gösterilmez; aramada yalnızca "Aramayı temizle" bağlantısı */}
        {q ? (
          <div className="flex justify-end py-5 text-sm text-taupe-ink">
            <Link
              href={hrefWith({ q: null })}
              scroll={false}
              className="inline-flex items-center gap-1.5 hover:text-cocoa-deep"
            >
              Aramayı temizle <X size={13} aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="h-6 sm:h-8" />
        )}

        {entries.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {entries.map((e, i) => (
              <ProductCard
                key={`${e.product.id}-${e.variant ?? "tek"}`}
                product={e.product}
                variant={e.variant}
                showPairPrice={e.showPairPrice}
                priority={i < 4}
              />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-md py-24 text-center">
            <p className="font-display text-3xl font-light">Bu seçimle eşleşen ürün yok</p>
            <p className="mt-3 text-taupe-ink">Filtrelerden birini kaldırın ya da farklı bir kelimeyle arayın.</p>
            <Link href="/urunler" className="btn btn-primary mt-8">
              Filtreleri temizle
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
