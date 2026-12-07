"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { FavoriteButton } from "@/components/FavoriteButton";
import { addToCart } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { PAIR_DISCOUNT, type Variant } from "@/lib/products";

/** Erkek alyans ölçüleri kadın ölçülerinden daha geniş bir aralıktadır */
const MEN_SIZES = Array.from({ length: 11 }, (_, i) => String(16 + i));

function SizeSelect({
  id,
  label,
  sizes,
  value,
  onChange,
  invalid,
}: {
  id: string;
  label: string;
  sizes: string[];
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
}) {
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="caps text-taupe-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
        className="select-line mt-2 w-full py-3 text-[0.95rem]"
      >
        <option value="">Ölçü seçin</option>
        {sizes.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PurchasePanel({
  productId,
  productName,
  sizes,
  pairable = false,
  price,
  pairPrice,
  engraving = false,
}: {
  productId: string;
  productName: string;
  sizes?: string[];
  pairable?: boolean;
  price: number;
  pairPrice?: number;
  engraving?: boolean;
}) {
  const searchParams = useSearchParams();
  const initialVariant: Variant = pairable && searchParams.get("adet") === "cift" ? "cift" : "tek";
  const [variant, setVariant] = useState<Variant>(initialVariant);
  const [size, setSize] = useState("");
  const [size2, setSize2] = useState("");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);

  const isPair = pairable && variant === "cift";

  function onAdd() {
    const sizeMissing = !!sizes && (!size || (isPair && !size2));
    const noteMissing = engraving && !note.trim();
    setError(sizeMissing);
    setNoteError(noteMissing);
    if (sizeMissing || noteMissing) return;
    const sizeLabel = isPair ? `kadın ${size}, erkek ${size2}` : size || undefined;
    addToCart(productId, sizeLabel, 1, isPair ? "cift" : undefined, engraving ? note.trim() : undefined);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="mt-10">
      {pairable && pairPrice && (
        <fieldset className="mb-8">
          <legend className="caps text-taupe-ink">Alyans</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { v: "tek", label: "Tek alyans", sub: formatPrice(price) },
                { v: "cift", label: "Çift alyans", sub: formatPrice(pairPrice) },
              ] as const
            ).map((o) => (
              <label
                key={o.v}
                className={`flex cursor-pointer flex-col items-center border px-3 py-4 text-center transition-colors ${
                  variant === o.v ? "border-cocoa-deep" : "border-line hover:border-taupe"
                }`}
              >
                <input
                  type="radio"
                  name="variant"
                  value={o.v}
                  checked={variant === o.v}
                  onChange={() => {
                    setVariant(o.v);
                    setError(false);
                  }}
                  className="sr-only"
                />
                <span className="text-sm">{o.label}</span>
                <span className="mt-1 text-xs text-taupe-ink tabular-nums">{o.sub}</span>
              </label>
            ))}
          </div>
          {isPair && (
            <p className="mt-2 text-xs text-taupe-ink">
              Çift alımda %{Math.round(PAIR_DISCOUNT * 100)} avantaj; iki alyansa da isim yazımı ücretsiz.
            </p>
          )}
        </fieldset>
      )}

      {engraving && (
        <div className="mb-6">
          <label htmlFor="engraving" className="caps text-taupe-ink">
            Yazılacak isimler
          </label>
          <input
            id="engraving"
            value={note}
            maxLength={30}
            placeholder="Örn. Ayşe, Can, Ela"
            aria-invalid={noteError}
            aria-describedby="engraving-hint"
            onChange={(e) => {
              setNote(e.target.value);
              setNoteError(false);
            }}
            className="field mt-1"
          />
          <p id="engraving-hint" className={`mt-2 text-xs ${noteError ? "text-[#9a3b2a]" : "text-taupe-ink"}`}>
            {noteError ? "Sepete eklemek için yazılacak ismi girin." : "Virgülle ayırarak en fazla 3 isim, toplam 30 karakter."}
          </p>
        </div>
      )}

      {sizes && (
        <div className="mb-6">
          <div className="flex gap-6">
            <SizeSelect
              id="size"
              label={isPair ? "Kadın ölçüsü" : "Yüzük ölçüsü"}
              sizes={sizes}
              value={size}
              onChange={(v) => {
                setSize(v);
                setError(false);
              }}
              invalid={error && !size}
            />
            {isPair && (
              <SizeSelect
                id="size2"
                label="Erkek ölçüsü"
                sizes={MEN_SIZES}
                value={size2}
                onChange={(v) => {
                  setSize2(v);
                  setError(false);
                }}
                invalid={error && !size2}
              />
            )}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm text-[#9a3b2a]">
              {isPair ? "Sepete eklemek için iki ölçüyü de seçin." : "Sepete eklemek için bir ölçü seçin."}
            </p>
          )}
          <p className="mt-2 text-xs text-taupe-ink">Ölçü değişimi ücretsizdir.</p>
        </div>
      )}

      <button type="button" onClick={onAdd} className="btn btn-primary w-full">
        {added ? (
          <>
            <Check size={16} strokeWidth={1.5} /> Sepete eklendi
          </>
        ) : isPair ? (
          `Çifti sepete ekle, ${formatPrice(pairPrice ?? price)}`
        ) : (
          "Sepete ekle"
        )}
      </button>
      <a href="tel:+902120000000" className="btn btn-outline mt-2 w-full">
        Mağazada deneyin
      </a>
      <div className="mt-6 flex justify-center">
        <FavoriteButton productId={productId} productName={productName} variant="inline" />
      </div>
    </div>
  );
}
