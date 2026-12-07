import Image from "next/image";
import Link from "next/link";
import { BadgePercent, PenLine, Ruler } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { AutoScrollRail } from "@/components/AutoScrollRail";
import { ProductRail } from "@/components/ProductRail";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { categories, img, products } from "@/lib/products";
import heroImage from "../../public/images/hero.jpg";
import kapakAltin from "../../public/images/kapak-altin.jpg";
import kapakPirlanta from "../../public/images/kapak-pirlanta.jpg";
import rehberImage from "../../public/images/rehber.jpg";
import alyansImage from "../../public/images/alyans-vitrin.jpg";

const fourCs = [
  { term: "Karat", def: "Taşın ağırlığı. 1 karat 0,2 gramdır." },
  { term: "Renk", def: "D renksizden Z sarımsıya. G ve H, altınla en dengeli duran tonlardır." },
  { term: "Berraklık", def: "İç kusurların görünürlüğü. VS1 ve VS2 çıplak gözle temiz görünür." },
  { term: "Kesim", def: "Işığın taştan nasıl geri döndüğü. Parıltıyı en çok etkileyen özellik budur." },
];

/** Hero başlığındaki pırıltılar: 9 saniyelik döngüye eşit yayılır, yumuşakça belirip söner */
const heroSparkles: { pos: React.CSSProperties; size: string; delay: string }[] = [
  { pos: { left: "3%", top: "2%" }, size: "0.43em", delay: "1.20s" },
  { pos: { left: "22%", top: "-8%" }, size: "0.25em", delay: "5.70s" },
  { pos: { left: "40%", top: "4%" }, size: "0.33em", delay: "3.20s" },
  { pos: { left: "58%", top: "-4%" }, size: "0.22em", delay: "7.70s" },
  { pos: { right: "18%", top: "10%" }, size: "0.38em", delay: "2.21s" },
  { pos: { right: "2%", top: "-2%" }, size: "0.28em", delay: "9.20s" },
  { pos: { left: "10%", top: "30%" }, size: "0.22em", delay: "4.70s" },
  { pos: { left: "33%", top: "34%" }, size: "0.28em", delay: "6.70s" },
  { pos: { right: "30%", top: "28%" }, size: "0.22em", delay: "3.71s" },
  { pos: { right: "8%", top: "38%" }, size: "0.35em", delay: "8.21s" },
  { pos: { left: "2%", bottom: "26%" }, size: "0.25em", delay: "1.70s" },
  { pos: { left: "20%", bottom: "8%" }, size: "0.38em", delay: "6.20s" },
  { pos: { left: "38%", bottom: "30%" }, size: "0.22em", delay: "4.20s" },
  { pos: { left: "50%", bottom: "6%" }, size: "0.3em", delay: "8.70s" },
  { pos: { left: "62%", bottom: "22%" }, size: "0.22em", delay: "2.70s" },
  { pos: { right: "14%", bottom: "34%" }, size: "0.28em", delay: "7.20s" },
  { pos: { left: "28%", bottom: "-6%" }, size: "0.22em", delay: "5.21s" },
  { pos: { right: "26%", bottom: "4%" }, size: "0.33em", delay: "9.70s" },
];

const editorials = [
  {
    title: "Pırlanta",
    text: "Tektaşlardan su yolu bilekliklere, sertifikalı pırlanta seçkisi.",
    image: kapakPirlanta,
    alt: "Beyaz altın pırlanta gerdanlık, damla küpe, yüzük ve su yolu bileklik takan bir kadın",
    href: "/urunler?malzeme=pirlanta",
  },
  {
    title: "Altın",
    text: "14 ve 22 ayar sade altın yüzük, kolye, küpe, bileklik, bilezik ve setler.",
    image: kapakAltin,
    alt: "Yaprak motifli sarı altın pırlantalı kolye, küpe, yüzük ve bileklik takan bir kadın",
    href: "/urunler?malzeme=altin",
  },
];

const alyansPerks = [
  { icon: PenLine, text: "İsim ve tarih yazımı ücretsiz" },
  { icon: Ruler, text: "Ölçü yüzüğü adresinize gönderilir" },
  { icon: BadgePercent, text: "Çift alımda %5 avantaj" },
];

const services = [
  {
    title: "Mağazada randevu",
    text: "Jewen mağazasında size ayrılan saatte, ölçünüzü alıp parçaları birlikte deneyelim.",
    image: img("1606760227091-3dd870d97f1d", 900),
    cta: "Bizi arayın",
    href: "tel:+902120000000",
  },
  {
    title: "Kişiye özel yazım",
    text: "Alyans ve madalyonlara isim, tarih ya da kısa bir not yazdırın. Yazım ücretsizdir.",
    image: img("1627293509201-cd0c780043e6", 900),
    cta: "Alyansları görün",
    href: "/urunler?kategori=yuzuk&alt=alyans",
  },
  {
    title: "Bakım ve temizlik",
    text: "Jewen'den aldığınız her parçaya yılda bir kez ücretsiz temizlik ve taş kontrolü yapıyoruz.",
    image: img("1631982690223-8aa4be0a2497", 900),
    cta: "Mağazamız",
    href: "#magaza",
  },
];

export default function Home() {
  // En son eklenen yeni ürünler önce (ürün kodu büyük olan daha yeni)
  const byNewest = (a: { id: string }, b: { id: string }) => Number(b.id.slice(1)) - Number(a.id.slice(1));
  const newArrivals = products
    .filter((p) => p.isNew)
    .sort(byNewest)
    .slice(0, 8);
  const icons = products.filter((p) => p.isBestseller);
  const pairRings = products.filter((p) => p.pairable);

  return (
    <>
      {/* Hero — mobilde ekranın yarısından biraz fazlası, ürünler hemen altında başlar */}
      <section className="relative h-[58svh] min-h-[400px] overflow-hidden bg-cocoa-deep sm:h-[70svh] lg:h-[calc(100svh-161px)] lg:max-h-[960px] lg:min-h-[560px]">
        <Image
          src={heroImage}
          alt="Damla kesim pırlanta kolye, küpe, yüzük ve su yolu bileklik takmış gülümseyen bir kadın"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="hero-zoom object-cover object-[62%_20%] lg:object-[50%_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent lg:bg-gradient-to-r lg:from-black/60 lg:via-black/15" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-9 text-center text-white sm:pb-16 lg:inset-y-0 lg:right-auto lg:w-[44%] lg:items-start lg:justify-end lg:pb-24 lg:pl-20 lg:text-left">
          <p className="caps hero-rise hidden sm:block" style={{ animationDelay: "0.4s" }}>
            Yeni sezon
          </p>
          <h1
            className="hero-rise max-w-xl font-display text-[2.6rem] font-light leading-[1.05] sm:mt-5 sm:text-7xl"
            style={{ animationDelay: "0.55s" }}
          >
            <span className="text-glow inline-block pb-[0.08em]">
              Işığını yansıtan pırlanta
              {/* Pırıltılar (dekoratif) */}
              {heroSparkles.map((sp, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="sparkle"
                  style={{ ...sp.pos, width: sp.size, height: sp.size, animationDelay: sp.delay }}
                />
              ))}
            </span>
          </h1>
          <p className="hero-rise mt-5 hidden max-w-md text-white/85 sm:block" style={{ animationDelay: "0.7s" }}>
            Damla kesim pırlanta kolye ve küpeler, su yolu bileklikler.
          </p>
          <Link
            href="/urunler?malzeme=pirlanta"
            className="link-under hero-rise mt-5 sm:mt-8"
            style={{ animationDelay: "0.85s" }}
          >
            Keşfedin
          </Link>
        </div>
      </section>

      {/* Kategoriler — mobilde ve tablette 3×2, masaüstünde tek sıra */}
      <section aria-labelledby="kategoriler" className="mx-auto max-w-[1600px] pt-10 sm:px-8 sm:pt-20">
        <h2 id="kategoriler" className="sr-only">
          Kategoriler
        </h2>
        <ul className="grid grid-cols-3 gap-x-2 gap-y-6 px-4 sm:px-0 lg:grid-cols-6">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/urunler?kategori=${c.slug}`} className="group block">
                <span className="relative block aspect-square overflow-hidden bg-ivory">
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 33vw, 17vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-105"
                  />
                </span>
                <span className="caps mt-3 block text-center text-[0.65rem] sm:mt-4 sm:text-[0.72rem]">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Yeni gelenler — tek bakışta görünsün diye ızgara (mobilde 2×4, masaüstünde 4×2) */}
      <section className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8 sm:py-20">
        <div className="text-center">
          <h2 className="font-display text-3xl font-light sm:text-5xl">Yeni gelenler</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-taupe-ink sm:mt-4 sm:text-base">
            Bu ay koleksiyona eklenen parçalar.
          </p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-2 gap-y-8 sm:mt-12 md:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <div className="mt-8 text-center sm:mt-10">
          <Link href="/urunler?siralama=yeni" className="link-under">
            Tüm yeni ürünleri keşfedin
          </Link>
        </div>
      </section>

      {/* İkili editoryal — mobilde yan yana, kısa */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-2 gap-2 px-4 sm:px-8">
        {editorials.map((b) => (
          <Link key={b.title} href={b.href} className="group block">
            <span className="relative block aspect-[3/2] overflow-hidden bg-ivory">
              <Image
                src={b.image}
                alt={b.alt}
                fill
                placeholder="blur"
                sizes="50vw"
                className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.03]"
              />
            </span>
            <span className="block px-2 pb-2 pt-4 text-center sm:px-6 sm:pt-8">
              <span className="block font-display text-xl font-light sm:text-4xl">{b.title}</span>
              <span className="mt-3 hidden text-taupe-ink sm:block">{b.text}</span>
              <span className="link-under mt-3 sm:mt-6">Keşfedin</span>
            </span>
          </Link>
        ))}
      </section>

      <ProductRail
        title="İkonik parçalar"
        intro="Müşterilerimizin en çok tercih ettiği modeller."
        href="/urunler?siralama=populer"
        items={icons}
      />

      {/* Pırlanta rehberi */}
      <section className="grid bg-pearl lg:grid-cols-[1.3fr_1fr] lg:items-center">
        {/* Görselin içinde marka yazısı var; kırpılmasın diye kendi oranında (7:4) gösterilir */}
        <div className="lg:py-16 lg:pl-16">
          <div className="relative aspect-[7/4] w-full">
            <Image
              src={rehberImage}
              alt="Pembe kumaş üzerinde halo pırlanta kolye ve üzerinde Jewen yazısı"
              fill
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 56vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center sm:px-16 sm:py-20">
          <p className="caps text-taupe-ink">Pırlanta rehberi</p>
          <h2 className="mt-4 max-w-md font-display text-3xl font-light leading-tight sm:mt-5 sm:text-5xl">
            Her pırlanta sertifikasıyla gelir
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-taupe-ink sm:mt-5 sm:text-base">
            Bir pırlantanın değerini dört özellik belirler. Ürün sayfalarında her taşın bu dört değerini açıkça
            yazıyoruz.
          </p>
          <dl className="mt-8 grid max-w-lg grid-cols-2 gap-x-6 gap-y-6 text-left sm:mt-12 sm:gap-x-12 sm:gap-y-8">
            {fourCs.map((c) => (
              <div key={c.term} className="border-t border-cocoa-deep/20 pt-3 sm:pt-4">
                <dt className="font-display text-xl sm:text-2xl">{c.term}</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-taupe-ink sm:text-sm">{c.def}</dd>
              </div>
            ))}
          </dl>
          <Link href="/urunler?malzeme=pirlanta" className="link-under mt-10 sm:mt-12">
            Pırlantaları keşfedin
          </Link>
        </div>
      </section>

      {/* Alyans vitrini: koyu bant + çift alyans ürünleri */}
      <section className="mt-12 bg-cocoa-deep text-white sm:mt-20">
        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[620px]">
            <Image
              src={alyansImage}
              alt="Kuvars kristalleri üzerinde iki renkli, fırça dokulu bir çift alyans"
              fill
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[50%_52%]"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20 lg:py-16">
            <p className="caps text-champagne">Alyans</p>
            <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] sm:mt-5 sm:text-6xl">
              Bir ömür, iki isim
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-white/80">
              Klasik, iki renk ve ince modellerimizi tek ya da çift olarak seçin. Kadın ve erkek ölçüsünü ayrı ayrı
              belirleyin, iç yüzeye yazılacak isimleri biz işleyelim.
            </p>
            <ul className="mt-8 space-y-4">
              {alyansPerks.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-4 text-sm">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-champagne/40 text-champagne">
                    <Icon size={18} strokeWidth={1.3} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/urunler?kategori=yuzuk&alt=alyans&adet=cift" className="btn btn-light">
                Çift alyansları gör
              </Link>
              <Link href="/urunler?kategori=yuzuk&alt=alyans" className="link-under">
                Tüm alyanslar
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="cift-alyanslar"
        className="mx-auto max-w-[1600px] pb-16 pt-12 sm:pb-24 sm:pt-16"
      >
        <div className="flex items-end justify-between gap-4 px-4 sm:px-8">
          <h2 id="cift-alyanslar" className="font-display text-2xl font-light sm:text-4xl">
            Çift alyanslar
          </h2>
          <p className="text-xs text-taupe-ink sm:text-sm">Çift alımda %5 avantajlı fiyat</p>
        </div>
        <div className="mt-6">
          <AutoScrollRail label="Çift alyanslar">
            {pairRings.map((p) => (
              <ProductCard key={p.id} product={p} variant="cift" />
            ))}
          </AutoScrollRail>
        </div>
        <div className="mt-8 text-center sm:mt-10">
          <Link href="/urunler?kategori=yuzuk&alt=alyans" className="link-under">
            Tüm alyansları keşfedin
          </Link>
        </div>
      </section>

      {/* En son gezdikleriniz — yalnızca daha önce ürün gezildiyse görünür */}
      <RecentlyViewed divider />

      {/* Hizmetler — mobilde görsel solda, metin sağda */}
      <section id="hizmetler" className="mx-auto max-w-[1600px] scroll-mt-40 px-4 sm:px-8">
        <div className="border-t border-line pt-16 sm:pt-24">
          <h2 className="text-center font-display text-3xl font-light sm:text-5xl">Hizmetlerimiz</h2>
          <ul className="mt-10 grid gap-6 sm:mt-14 md:grid-cols-3 md:gap-6">
            {services.map((s) => (
              <li key={s.title} className="grid grid-cols-[120px_1fr] items-center gap-5 md:block md:text-center">
                <span className="relative block aspect-square overflow-hidden bg-ivory md:aspect-[4/3]">
                  <Image src={s.image} alt="" fill sizes="(max-width: 768px) 120px, 33vw" className="object-cover" />
                </span>
                <span className="block">
                  <h3 className="font-display text-xl md:mt-8 md:text-2xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-taupe-ink md:mx-auto md:mt-3 md:max-w-sm">{s.text}</p>
                  <Link href={s.href} className="link-under mt-3 md:mt-6">
                    {s.cta}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Hikâye */}
      <section className="mx-auto max-w-2xl px-6 pt-16 text-center sm:pt-28">
        <h2 className="font-display text-3xl font-light leading-tight sm:text-5xl">Mağazada ve online, aynı özen</h2>
        <p className="mt-5 text-sm leading-relaxed text-taupe-ink sm:mt-6 sm:text-base">
          Parçaları Jewen mağazasında deneyebilir ya da tüm koleksiyonu internet mağazamızdan sipariş edebilirsiniz.
          Pırlantalarımız laboratuvar sertifikalı, altınımız damgalı; her parça faturası ve sertifikasıyla, sigortalı
          kargoyla kapınıza gelir.
        </p>
      </section>
    </>
  );
}
