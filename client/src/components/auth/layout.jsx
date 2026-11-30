import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { BadgeCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";

import BrandLogo from "@/components/shopping/brand-logo";
import CategoryIcon from "@/components/shopping/category-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORY_GROUPS } from "@/lib/catalog";

const PERKS = [
  { icon: Truck, title: "Free delivery over $50", copy: "Tracked door to door" },
  { icon: RotateCcw, title: "30-day returns", copy: "No-fuss, no questions" },
  { icon: ShieldCheck, title: "Secure checkout", copy: "Protected payments" },
];

function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="relative hidden w-[46%] overflow-hidden bg-ink p-10 text-cream lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 size-[420px] rounded-full bg-ember/20 blur-[120px]" />
        <div className="absolute -bottom-32 -left-16 size-[360px] rounded-full bg-gold/10 blur-[110px]" />
        <div className="absolute inset-0 bg-grain opacity-[0.15]" />

        <div className="relative">
          <BrandLogo tone="light" />
        </div>

        <div className="relative my-auto max-w-md">
          <p className="eyebrow text-cream/45">
            <span className="h-px w-6 bg-cream/25" />
            The everything store
          </p>
          <h1 className="mt-4 font-display text-[52px] leading-[0.98] tracking-[-0.03em] text-cream xl:text-[60px]">
            Good things,
            <br />
            <span className="text-ember">carefully found.</span>
          </h1>
          <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-cream/55">
            Tech, style, home and more — one considered edit, one simple
            checkout, delivered with care.
          </p>

          <div className="mt-8 grid grid-cols-5 gap-2">
            {CATEGORY_GROUPS.map((group) => (
              <div
                key={group.slug}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-cream/[0.06] px-1 py-2.5 ring-1 ring-cream/10"
                title={group.label}
              >
                <span
                  className="grid size-7 place-items-center rounded-lg"
                  style={{ background: group.accent, color: group.ink }}
                >
                  <CategoryIcon slug={group.slug} size={13} />
                </span>
                <span className="text-[7.5px] font-bold uppercase tracking-wide text-cream/45">
                  {group.shortLabel}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-3">
            {PERKS.map((perk) => (
              <div key={perk.title} className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-lg bg-cream/[0.07] text-gold ring-1 ring-cream/10">
                  <perk.icon size={14} />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold text-cream">
                    {perk.title}
                  </p>
                  <p className="text-[9.5px] text-cream/40">{perk.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[9.5px] font-semibold text-cream/35">
          <BadgeCheck size={12} className="text-gold" />
          Trusted by thousands of shoppers · Rated 4.8/5
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <BrandLogo />
          </div>
          <div className="rounded-[26px] border border-line bg-white p-6 shadow-soft sm:p-8">
            <Suspense
              fallback={
                <div className="space-y-3">
                  <Skeleton className="h-4 w-24 rounded-full bg-sand" />
                  <Skeleton className="h-9 w-3/4 rounded-xl bg-sand" />
                  <Skeleton className="h-11 w-full rounded-xl bg-sand" />
                  <Skeleton className="h-11 w-full rounded-xl bg-sand" />
                  <Skeleton className="h-11 w-full rounded-xl bg-ink/20" />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
          <p className="mt-5 text-center text-[10px] leading-relaxed text-muted-foreground">
            By continuing you agree to BuyIT’s terms of service and privacy
            policy.
          </p>
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
