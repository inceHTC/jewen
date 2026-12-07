const tl = { format: (n: number) => `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n)} TL` };

const tl2 = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatPrice = (n: number) => tl.format(n);
export const formatDecimal = (n: number) => tl2.format(n);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(iso),
  );

/** 12 aya kadar taksit örneği */
export const installment = (n: number, months = 12) => formatPrice(Math.ceil(n / months));

export const FREE_SHIPPING_LIMIT = 5000;
