"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, House, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { selectCartCount, selectUser, ui, useStore, useUi } from "@/lib/store";

/**
 * Mobil uygulama hissi veren alt sekme çubuğu (yalnızca mobil ve tablette).
 * Bulunulan sayfanın sekmesi vurgulanır; sepet ve favorilerde sayı rozeti görünür.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const cartCount = useStore(selectCartCount);
  const favCount = useStore((s) => s.favorites.length);
  const user = useStore(selectUser);
  const menuOpen = useUi((s) => s.menuOpen);

  const is = (...prefixes: string[]) => prefixes.some((p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)));

  const tabs = [
    { key: "home", label: "Ana sayfa", href: "/", icon: House, active: is("/") && !menuOpen },
    { key: "menu", label: "Kategoriler", icon: LayoutGrid, active: menuOpen || is("/urunler", "/urun/") },
    { key: "fav", label: "Favoriler", href: "/favoriler", icon: Heart, active: is("/favoriler") && !menuOpen, badge: favCount },
    { key: "cart", label: "Sepet", href: "/sepet", icon: ShoppingBag, active: is("/sepet", "/odeme") && !menuOpen, badge: cartCount },
    {
      key: "account",
      label: user ? "Hesabım" : "Giriş",
      href: user ? "/hesabim" : "/giris",
      icon: User,
      active: is("/hesabim", "/giris", "/uye-ol") && !menuOpen,
    },
  ];

  return (
    <nav
      aria-label="Alt menü"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {tabs.map(({ key, label, href, icon: Icon, active, badge }) => {
          const inner = (
            <>
              <span className="relative">
                <Icon size={22} strokeWidth={active ? 1.7 : 1.3} className={active ? "fill-champagne/40" : ""} />
                {badge ? (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa-deep px-1 text-[0.6rem] text-white tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span className={`text-[0.65rem] ${active ? "font-medium" : ""}`}>{label}</span>
              {active && <span className="absolute top-0 h-0.5 w-8 bg-cocoa-deep" aria-hidden />}
            </>
          );
          const cls = `relative flex h-full flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${
            active ? "text-cocoa-deep" : "text-taupe-ink"
          }`;
          return (
            <li key={key}>
              {href ? (
                <Link href={href} className={cls} aria-current={active ? "page" : undefined} onClick={ui.closeMenu}>
                  {inner}
                </Link>
              ) : (
                <button
                  type="button"
                  className={`${cls} w-full`}
                  aria-expanded={menuOpen}
                  onClick={menuOpen ? ui.closeMenu : ui.openMenu}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
