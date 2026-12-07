export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8" aria-busy="true" aria-label="Yükleniyor">
      <div className="h-12 w-56 animate-pulse bg-champagne/40" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="h-72 animate-pulse border border-line" />
        <div className="h-56 animate-pulse border border-line" />
      </div>
    </div>
  );
}
