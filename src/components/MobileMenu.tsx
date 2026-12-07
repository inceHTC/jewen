"use client";

import Link from "next/link";
import { Drawer } from "./Drawer";
import { subsWithProducts } from "./Header";
import { categories } from "@/lib/products";
import { selectUser, ui, useStore, useUi } from "@/lib/store";

export function MobileMenu() {
  const open = useUi((s) => s.menuOpen);
  const user = useStore(selectUser);

  return (
    <Drawer open={open} onClose={ui.closeMenu} title="Menü" side="left">
      <nav aria-label="Mobil menü" className="px-6 py-6">
        <ul>
          <li>
            <Link href="/urunler" onClick={ui.closeMenu} className="block border-b border-line py-4 font-display text-[1.7rem] font-light">
              Tüm mücevherler
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug} className="border-b border-line">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-[1.7rem] font-light">
                  {c.name}
                  <span className="font-sans text-xl font-light transition-transform duration-300 group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <ul className="space-y-3 pb-5 pl-1">
                  <li>
                    <Link href={`/urunler?kategori=${c.slug}`} onClick={ui.closeMenu} className="caps">
                      Tüm {c.name.toLocaleLowerCase("tr")}
                    </Link>
                  </li>
                  {subsWithProducts(c.slug).map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/urunler?kategori=${c.slug}&alt=${s.slug}`}
                        onClick={ui.closeMenu}
                        className="text-[0.95rem] text-taupe-ink hover:text-cocoa-deep"
                      >
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
          <li>
            <Link
              href="/urunler?malzeme=pirlanta"
              onClick={ui.closeMenu}
              className="block border-b border-line py-4 font-display text-[1.7rem] font-light"
            >
              Pırlanta
            </Link>
          </li>
        </ul>
        <ul className="mt-10 space-y-5">
          <li>
            <Link href={user ? "/hesabim" : "/giris"} onClick={ui.closeMenu} className="caps">
              {user ? `Hesabım (${user.firstName})` : "Giriş yap / Üye ol"}
            </Link>
          </li>
          <li>
            <Link href="/favoriler" onClick={ui.closeMenu} className="caps">
              Favorilerim
            </Link>
          </li>
          <li>
            <a href="tel:+902120000000" className="caps">
              Bizi arayın: 0212 000 00 00
            </a>
          </li>
        </ul>
      </nav>
    </Drawer>
  );
}
