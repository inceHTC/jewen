"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Yakın çekim karesi için kaynak görsel daha yüksek çözünürlükte istenir */
const hiRes = (src: string) => src.replace(/([?&])w=\d+/, "$1w=2400");

/**
 * Yakın çekim yalnızca yüksek çözünürlükte istenebilen uzak görsellerde (Unsplash) gösterilir.
 * Mağazanın kendi küçük fotoğrafları (public/images) büyütülünce pikselleştiği için onlarda atlanır.
 */
const canZoom = (src: string) => src.startsWith("https://images.unsplash.com/");

/**
 * Ürün görselleri slider olarak gösterilir: oklar, önizlemeler, kaydırma ve klavye ile geçiş.
 * Her görsel uzak çekim olarak, çözünürlüğü yetiyorsa ayrıca yakın çekim olarak yer alır.
 */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLUListElement>(null);

  const slides = images.flatMap((src) => [
    { key: `${src}-uzak`, src, zoom: false },
    ...(canZoom(src) ? [{ key: `${src}-yakin`, src: hiRes(src), zoom: true }] : []),
  ]);
  const many = slides.length > 1;

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const next = (i + slides.length) % slides.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setActive(next);
  };

  // Küçük, beyaz fonlu mağaza fotoğrafları kırpılmadan ve daha az büyütülerek gösterilir
  const imageClass = (s: (typeof slides)[number]) =>
    s.zoom ? "scale-[1.45] object-cover" : canZoom(s.src) ? "object-cover" : "object-contain p-[12%]";
  const bgClass = (s: (typeof slides)[number]) => (canZoom(s.src) ? "bg-ivory" : "bg-white");

  const arrow =
    "absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/90 text-cocoa-deep opacity-0 transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 lg:inline-flex";

  return (
    <div
      role="region"
      aria-roledescription="slider"
      aria-label={`${name} görselleri`}
      tabIndex={many ? 0 : undefined}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowRight") goTo(active + 1);
        if (e.key === "ArrowLeft") goTo(active - 1);
      }}
      className="outline-none"
    >
      <div className="group relative">
        <ul
          ref={trackRef}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== active) setActive(i);
          }}
        >
          {slides.map((s, i) => (
            <li
              key={s.key}
              aria-label={`${i + 1} / ${slides.length}`}
              className={`relative aspect-square w-full shrink-0 snap-center overflow-hidden ${bgClass(s)}`}
            >
              <Image
                src={s.src}
                alt={s.zoom ? `${name}, yakın çekim` : name}
                fill
                priority={i === 0}
                sizes={s.zoom ? "(max-width: 1024px) 145vw, 85vw" : "(max-width: 1024px) 100vw, 58vw"}
                className={imageClass(s)}
              />
            </li>
          ))}
        </ul>

        {many && (
          <>
            <button type="button" aria-label="Önceki görsel" onClick={() => goTo(active - 1)} className={`${arrow} left-3`}>
              <ChevronLeft size={22} strokeWidth={1.2} />
            </button>
            <button type="button" aria-label="Sonraki görsel" onClick={() => goTo(active + 1)} className={`${arrow} right-3`}>
              <ChevronRight size={22} strokeWidth={1.2} />
            </button>
            <span className="absolute bottom-3 right-3 bg-white/85 px-2.5 py-1 text-xs tabular-nums text-cocoa-deep lg:hidden">
              {active + 1} / {slides.length}
            </span>
          </>
        )}
      </div>

      {many && (
        <>
          {/* Masaüstü: önizlemeler */}
          <ul className="mt-2 hidden gap-2 lg:flex" aria-label="Görsel önizlemeleri">
            {slides.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${i + 1}. görsele git${s.zoom ? " (yakın çekim)" : ""}`}
                  aria-current={i === active ? "true" : undefined}
                  className={`relative block h-20 w-20 overflow-hidden border transition-opacity ${bgClass(s)} ${
                    i === active ? "border-cocoa-deep" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={s.src} alt="" fill sizes="80px" className={imageClass(s)} />
                </button>
              </li>
            ))}
          </ul>

          {/* Mobil: konum çizgileri */}
          <div className="mt-4 flex justify-center gap-2 lg:hidden" aria-hidden>
            {slides.map((s, i) => (
              <span key={s.key} className={`h-px w-8 ${i === active ? "bg-cocoa-deep" : "bg-cocoa-deep/20"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
