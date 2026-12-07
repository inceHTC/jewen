import Link from "next/link";
import { Logo } from "./Logo";
import { Newsletter } from "./Newsletter";
import { categories, goldPrices } from "@/lib/products";
import { formatDecimal } from "@/lib/format";

const columns = [
  {
    title: "Koleksiyon",
    links: [
      ...categories.map((c) => ({ label: c.name, href: `/urunler?kategori=${c.slug}` })),
      { label: "Pırlanta", href: "/urunler?malzeme=pirlanta" },
    ],
  },
  {
    title: "Müşteri hizmetleri",
    links: [
      { label: "Sipariş takibi", href: "/hesabim" },
      { label: "Kargo ve teslimat", href: "#" },
      { label: "İade ve değişim", href: "#" },
      { label: "Sıkça sorulan sorular", href: "#" },
    ],
  },
  {
    title: "Hesabım",
    links: [
      { label: "Giriş yap", href: "/giris" },
      { label: "Üye ol", href: "/uye-ol" },
      { label: "Favorilerim", href: "/favoriler" },
      { label: "Sepetim", href: "/sepet" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-32">
      <Newsletter />

      <div className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-4 lg:gap-12">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="caps">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-taupe-ink sm:mt-6 sm:space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-cocoa-deep">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div id="magaza">
            <h3 className="caps">Mağazamız</h3>
            <address className="mt-4 space-y-2.5 text-sm not-italic text-taupe-ink sm:mt-6 sm:space-y-3">
              <p>Abdi İpekçi Caddesi No: 41, Nişantaşı, Şişli / İstanbul</p>
              <p>Pazartesi–Cumartesi, 09.00–19.00</p>
              <p>
                <a href="tel:+902120000000" className="text-cocoa-deep hover:underline">
                  Bizi arayın: <span className="whitespace-nowrap">0212 000 00 00</span>
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="border-t border-line">
          <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8">
            <p className="caps text-taupe-ink">Günün altın fiyatları (demo)</p>
            <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm tabular-nums">
              {goldPrices.map((g) => (
                <li key={g.name}>
                  <span className="text-taupe-ink">{g.name}</span> {formatDecimal(g.price)}
                  {g.name.includes("USD") ? " $" : " TL"}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-line">
          <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-4 px-4 py-10 text-center sm:px-8">
            <Logo />
            <p className="text-xs text-taupe-ink">
              © 2026 Jewen. Bu site bir demodur, gerçek satış yapılmaz. 
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
