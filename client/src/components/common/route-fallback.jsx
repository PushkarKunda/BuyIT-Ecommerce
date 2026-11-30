import { Skeleton } from "@/components/ui/skeleton";

function RouteFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center bg-cream px-6 py-16">
      <div className="w-full max-w-3xl space-y-4">
        <Skeleton className="h-8 w-40 rounded-full bg-sand" />
        <Skeleton className="h-14 w-3/4 rounded-2xl bg-sand" />
        <Skeleton className="h-64 w-full rounded-[26px] bg-sand" />
      </div>
    </div>
  );
}

export default RouteFallback;
