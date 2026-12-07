"use client";

import { Children, useEffect, useRef } from "react";

/**
 * Kendiliğinden, yavaş ve kesintisiz sola kayan ürün şeridi.
 * - Üzerine gelince durur; dokunma, sürükleme ya da tekerlekle gezildiğinde kısa süre sonra kaldığı yerden devam eder.
 * - Liste iki kez çizilir; ilk yarının sonuna gelince fark edilmeden başa sarar.
 * - Ekranda görünmüyorsa kaymaz. "Hareketi azalt" açıksa daha yavaş kayar; her zaman dokunarak durdurulabilir.
 */
export function AutoScrollRail({
  children,
  speed = 26,
  minItems = 8,
  label,
}: {
  children: React.ReactNode;
  /** Piksel / saniye */
  speed?: number;
  /** Döngünün akıcı olması için bir turda en az bu kadar kart olacak şekilde liste tekrarlanır */
  minItems?: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const resumeAt = useRef(0);

  const items = Children.toArray(children);
  const repeat = items.length ? Math.max(1, Math.ceil(minItems / items.length)) : 1;
  const set = Array.from({ length: repeat }, () => items).flat();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Bazı telefonlarda bu ayar açık olabilir; şerit durmaz, yalnızca yavaşlar
    const rate = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? speed * 0.6 : speed;

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const half = el.scrollWidth / 2;
      if (visible && !hovering.current && now >= resumeAt.current && half > el.clientWidth / 2) {
        pos += (rate * dt) / 1000;
        if (pos >= half) pos -= half;
        el.scrollLeft = pos;
      } else {
        // Kullanıcı elle kaydırdıysa kaldığı yerden devam et; sona gelindiyse başa sar
        pos = el.scrollLeft;
        if (pos >= half) {
          pos -= half;
          el.scrollLeft = pos;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [speed]);

  const holdFor = (ms: number) => {
    resumeAt.current = performance.now() + ms;
  };

  const itemClass = "w-[44vw] shrink-0 sm:w-[30vw] lg:w-[min(22vw,340px)]";

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      className="scrollbar-none overflow-x-auto"
      // Yalnızca gerçek fare imleci durdurur; dokunmatikte "hover" kalıcı duraklatma yapmasın
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hovering.current = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          hovering.current = false;
          holdFor(600);
        }
      }}
      onPointerDown={() => holdFor(2500)}
      onTouchStart={() => holdFor(2500)}
      onTouchEnd={() => holdFor(2500)}
      onWheel={() => holdFor(2500)}
      // Klavyeyle gezinirken (odak görünürken) durur
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) hovering.current = true;
      }}
      onBlur={() => (hovering.current = false)}
    >
      <ul className="flex w-max gap-2 px-4 sm:px-8">
        {set.map((child, i) => (
          <li key={`a-${i}`} className={itemClass}>
            {child}
          </li>
        ))}
        {/* Kesintisiz döngü için kopya; klavye ve ekran okuyucular için devre dışı */}
        {set.map((child, i) => (
          <li key={`b-${i}`} className={itemClass} inert aria-hidden>
            {child}
          </li>
        ))}
      </ul>
    </div>
  );
}
