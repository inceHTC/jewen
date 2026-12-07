"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { categories, goldPrices, products } from "@/lib/products";
import { formatDecimal } from "@/lib/format";
import { selectCartCount, selectUser, ui, useStore } from "@/lib/store";

export const navLinks = [
  ...categories.map((c) => ({ href: `/urunler?kategori=${c.slug}`, label: c.name, slug: c.slug })),
  { href: "/urunler?malzeme=pirlanta", label: "Pırlanta" },
];

/** Menüde yalnızca ürünü olan alt kategoriler gösterilir */
export function subsWithProducts(slug: string) {
  const cat = categories.find((c) => c.slug === slug);
  return cat ? cat.subs.filter((s) => products.some((p) => p.category === cat.slug && p.sub === s.slug)) : [];
}

const popular = ["Tektaş", "Alyans", "Pırlanta kolye", "Bileklik", "Halka küpe"];

function IconLink({
  label,
  href,
  onClick,
  badge,
  className = "",
  children,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  badge?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = `relative h-10 w-10 items-center justify-center text-cocoa-deep transition-opacity hover:opacity-60 ${
    /(^|\s)hidden(\s|$)/.test(className) ? "" : "inline-flex"
  } ${className}`;
  const inner = (
    <>
      {children}
      {badge ? (
        <span className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa-deep px-1 text-[0.6rem] text-white tabular-nums">
          {badge}
        </span>
      ) : null}
    </>
  );
  return href ? (
    <Link href={href} aria-label={label} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" aria-label={label} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function Header() {
  const router = useRouter();
  const cartCount = useStore(selectCartCount);
  const favCount = useStore((s) => s.favorites.length);
  const user = useStore(selectUser);
  const [searchOpen, setSearchOpen] = useState(false);
  const gram = goldPrices[0];

  function search(q: string) {
    setSearchOpen(false);
    router.push(q ? `/urunler?q=${encodeURIComponent(q)}` : "/urunler");
  }

  return (
    <>
      {/* Yardımcı bar */}
      <div className="hidden border-b border-line bg-white md:block">
        <div className="mx-auto flex h-9 max-w-[1600px] items-center justify-between px-8 text-[0.75rem] text-taupe-ink">
          <p className="tabular-nums">
            {gram.name}: <span className="text-cocoa-deep">{formatDecimal(gram.price)} TL</span>
            <span className="ml-2">
              {gram.change >= 0 ? "+" : "−"}%{formatDecimal(Math.abs(gram.change))}
            </span>
            <span className="ml-2 text-taupe">(demo veri)</span>
          </p>
          <ul className="flex items-center gap-6">
            <li>
              <a href="tel:+902120000000" className="hover:text-cocoa-deep">
                0212 000 00 00
              </a>
            </li>
            <li>
              <Link href="/#hizmetler" className="hover:text-cocoa-deep">
                Hizmetlerimiz
              </Link>
            </li>
            <li>
              <Link href="/#magaza" className="hover:text-cocoa-deep">
                Mağazamız
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto grid h-[72px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8 lg:h-[88px]">
          <div className="flex items-center gap-1">
            <IconLink label="Menüyü aç" onClick={ui.openMenu} className="lg:hidden">
              <Menu size={22} strokeWidth={1.2} />
            </IconLink>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? "Aramayı kapat" : "Ürün ara"}
              className="inline-flex h-10 items-center gap-2.5 px-2 text-cocoa-deep transition-opacity hover:opacity-60"
            >
              {searchOpen ? <X size={20} strokeWidth={1.2} /> : <Search size={20} strokeWidth={1.2} />}
              <span className="caps hidden lg:inline">Ara</span>
            </button>
          </div>

          <Logo />

          <div className="flex items-center justify-end gap-0.5 sm:gap-2">
            <IconLink
              label={user ? `Hesabım, ${user.firstName}` : "Giriş yap"}
              href={user ? "/hesabim" : "/giris"}
              className="hidden sm:inline-flex"
            >
              <User size={20} strokeWidth={1.2} />
            </IconLink>
            <IconLink label={`Favoriler, ${favCount} ürün`} href="/favoriler" badge={favCount} className="hidden sm:inline-flex">
              <Heart size={20} strokeWidth={1.2} />
            </IconLink>
            <IconLink label={`Sepet, ${cartCount} ürün`} badge={cartCount} onClick={ui.openCart}>
              <ShoppingBag size={20} strokeWidth={1.2} />
            </IconLink>
          </div>
        </div>

        {/* Ana menü + açılır panel */}
        <nav aria-label="Kategoriler" className="hidden lg:block">
          <ul className="flex items-center justify-center gap-9">
            {navLinks.map((l) => {
              const cat = "slug" in l ? categories.find((c) => c.slug === l.slug) : undefined;
              const featured = cat ? products.filter((p) => p.category === cat.slug).slice(0, 4) : [];
              return (
                <li key={l.href} className="group">
                  <Link
                    href={l.href}
                    className="caps relative block pb-5 pt-1 after:absolute after:inset-x-0 after:bottom-3 after:h-px after:origin-center after:scale-x-0 after:bg-cocoa-deep after:transition-transform after:duration-300 group-hover:after:scale-x-100"
                  >
                    {l.label}
                  </Link>
                  {cat && (
                    <div className="invisible absolute inset-x-0 top-full border-t border-line bg-white opacity-0 shadow-[0_24px_40px_-24px_rgba(43,32,27,0.18)] transition-[opacity,visibility] duration-300 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_1fr_1.3fr] gap-12 px-8 py-12">
                        <div>
                          <p className="caps text-taupe-ink">{cat.name}</p>
                          <ul className="mt-5 space-y-3">
                            {subsWithProducts(cat.slug).map((s) => (
                              <li key={s.slug}>
                                <Link
                                  href={`/urunler?kategori=${cat.slug}&alt=${s.slug}`}
                                  className="font-display text-xl hover:text-taupe-ink"
                                >
                                  {s.name}
                                </Link>
                              </li>
                            ))}
                            <li>
                              <Link href={l.href} className="link-under mt-3">
                                Tüm {cat.name.toLocaleLowerCase("tr")} modelleri
                              </Link>
                            </li>
                          </ul>
                        </div>
                        <div>
                          <p className="caps text-taupe-ink">Öne çıkanlar</p>
                          <ul className="mt-5 space-y-3">
                            {featured.map((p) => (
                              <li key={p.id}>
                                <Link href={`/urun/${p.slug}`} className="text-[0.95rem] hover:text-taupe-ink">
                                  {p.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Link href={l.href} className="group/img block">
                          <span className="relative block aspect-[16/10] overflow-hidden bg-ivory">
                            <Image
                              src={cat.image}
                              alt=""
                              fill
                              sizes="420px"
                              className="object-cover transition-transform duration-700 group-hover/img:scale-105"
                            />
                          </span>
                          <span className="mt-3 block font-display text-lg">{cat.tagline}</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {searchOpen && (
          <div className="fade-in absolute inset-x-0 top-full border-t border-line bg-white shadow-[0_24px_40px_-24px_rgba(43,32,27,0.18)]">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                search(String(new FormData(e.currentTarget).get("q") ?? "").trim());
              }}
              className="mx-auto max-w-3xl px-6 py-12"
            >
              <label htmlFor="site-search" className="caps text-taupe-ink">
                Ne arıyorsunuz?
              </label>
              <div className="mt-3 flex items-end gap-4 border-b border-cocoa-deep">
                <input
                  id="site-search"
                  name="q"
                  autoFocus
                  placeholder="Yüzük, pırlanta kolye, alyans…"
                  className="w-full bg-transparent py-3 font-display text-3xl outline-none placeholder:text-taupe/70"
                />
                <button className="caps shrink-0 pb-4">Ara</button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <span className="text-taupe-ink">Sık arananlar:</span>
                {popular.map((p) => (
                  <button key={p} type="button" onClick={() => search(p)} className="underline-offset-4 hover:underline">
                    {p}
                  </button>
                ))}
              </div>
            </form>
          </div>
        )}
      </header>
    </>
  );
}
