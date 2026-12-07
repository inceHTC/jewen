import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileMenu } from "@/components/MobileMenu";
import { MobileTabBar } from "@/components/MobileTabBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Jewen | Altın ve pırlanta takılar",
    template: "%s | Jewen",
  },
  description:
    "Sertifikalı pırlanta, 14, 18 ve 22 ayar altın yüzük, kolye, bileklik ve küpeler. Sigortalı ücretsiz kargo ve 12 aya varan taksit.",
  // Ana ekrana eklendiğinde iPhone'da uygulama gibi açılır
  appleWebApp: { capable: true, title: "Jewen", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // iPhone'un alt çubuk / çentik alanına kadar uzanır; alt menü güvenli alana göre boşluk bırakır
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className={`${cormorant.variable} ${jost.variable}`}>
      <body className="min-h-dvh pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a
          href="#icerik"
          className="caps sr-only z-[60] bg-cocoa-deep px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          İçeriğe geç
        </a>
        <Header />
        <main id="icerik">{children}</main>
        <Footer />
        <CartDrawer />
        <MobileMenu />
        <MobileTabBar />
      </body>
    </html>
  );
}
