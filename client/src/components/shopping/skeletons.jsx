import { cn } from "@/lib/utils";

export function ProductCardSkeleton({ className }) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="skeleton-shimmer aspect-[4/5] w-full rounded-[18px]" />
      <div className="skeleton-shimmer mt-4 h-2.5 w-20 rounded-full" />
      <div className="skeleton-shimmer mt-3 h-3.5 w-full rounded-full" />
      <div className="skeleton-shimmer mt-2 h-3.5 w-2/3 rounded-full" />
      <div className="skeleton-shimmer mt-3 h-4 w-24 rounded-full" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, className }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function SectionSkeleton({ title = true }) {
  return (
    <div className="space-y-6">
      {title && <div className="skeleton-shimmer h-9 w-56 rounded-xl" />}
      <ProductGridSkeleton count={4} />
    </div>
  );
}
