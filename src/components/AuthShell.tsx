import Image from "next/image";
import { img } from "@/lib/products";

export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16">
      <div className="relative hidden min-h-[640px] overflow-hidden lg:block">
        <Image
          src={img("1620656798579-1984d9e87df7", 1400)}
          alt="Altın yüzük ve kolye takan bir kadın"
          fill
          sizes="50vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center">
        <div className="w-full max-w-md lg:mx-auto">
          <h1 className="font-display text-5xl font-light">{title}</h1>
          <p className="mt-3 text-taupe-ink">{intro}</p>
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
