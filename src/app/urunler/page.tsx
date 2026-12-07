import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "./Catalog";

export const metadata: Metadata = {
  title: "Mücevherler",
  description: "Altın ve pırlanta yüzük, kolye, bileklik, küpe ve setler.",
};

function CatalogFallback() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-8">
      <div className="mx-auto h-14 w-72 animate-pulse bg-pearl" />
      <div className="mt-20 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse bg-ivory" />
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <Catalog />
    </Suspense>
  );
}
