import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center sm:px-8">
      <p className="font-display text-8xl text-taupe">404</p>
      <h1 className="mt-4 font-display text-4xl font-light">Aradığınız sayfa bulunamadı</h1>
      <p className="mt-3 text-taupe-ink">Ürün kaldırılmış ya da adres yanlış yazılmış olabilir.</p>
      <Link href="/urunler" className="mt-8 btn btn-primary">
        Ürünlere dönün
      </Link>
    </div>
  );
}
