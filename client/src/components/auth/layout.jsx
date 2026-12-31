import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import BrandLogo from "@/components/shopping/brand-logo";
import Lineup from "@/components/shopping/lineup";
import { Skeleton } from "@/components/ui/skeleton";

function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.15fr_1fr]">
      <aside className="hidden flex-col justify-between overflow-hidden bg-ember lg:flex">
        <div className="p-10">
          <BrandLogo className="[&_.fill-ember]:fill-white" />
          <p className="mt-20 max-w-[12ch] text-[clamp(2.5rem,1rem+3.6vw,4.75rem)] font-extrabold leading-[0.97] text-ink">
            Your bag, orders and addresses.
          </p>
        </div>
        <Lineup />
      </aside>
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <BrandLogo className="mb-10 lg:hidden" />
          <Suspense fallback={<Skeleton className="h-96 w-full bg-mist" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
