export function OverviewSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="h-8 w-40 animate-pulse rounded bg-stone-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-stone-200 bg-white"
          />
        ))}
      </div>
      <div className="h-56 animate-pulse rounded-xl border border-stone-200 bg-white" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-48 animate-pulse rounded-xl border border-stone-200 bg-white" />
        <div className="h-48 animate-pulse rounded-xl border border-stone-200 bg-white" />
      </div>
    </div>
  );
}
