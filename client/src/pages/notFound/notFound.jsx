import { Link } from "react-router-dom";
import { ArrowRight, Compass, Home, Search } from "lucide-react";

import BrandLogo from "@/components/shopping/brand-logo";
import { CATEGORY_GROUPS } from "@/lib/catalog";

function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-mist">

      <header className="relative container-shell flex h-16 items-center justify-between">
        <BrandLogo />
        <Link
          to="/shop/home"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2 text-[14px] font-bold text-ink transition-colors hover:border-ink/20"
        >
          <Home size={12} /> Home
        </Link>
      </header>

      <main className="relative container-shell flex flex-1 flex-col items-center justify-center py-12 text-center">
        <p className="mt-4 text-[96px] leading-none text-ink sm:text-[140px]">
          4<span className="text-ember-dark">0</span>4
        </p>
        <h1 className="mt-2 max-w-xl text-[26px] font-bold leading-tight text-ink sm:text-[34px]">
          We can’t find that page.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          The link may be old. Try the homepage or search for a product.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/shop/home"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
          >
            <Home size={14} /> Back to home
          </Link>
          <Link
            to="/shop/listing"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-5 text-[14px] font-bold text-ink transition-colors hover:bg-mist"
          >
            <Compass size={14} /> Browse the shop
          </Link>
          <Link
            to="/shop/search"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-5 text-[14px] font-bold text-ink transition-colors hover:bg-mist"
          >
            <Search size={14} /> Search
          </Link>
        </div>

        <div className="mt-10 w-full max-w-3xl">
          <p className="mb-3 text-[14px] font-bold text-muted-foreground">
            Popular departments
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CATEGORY_GROUPS.slice(0, 5).map((group) => (
              <Link
                key={group.slug}
                to={`/shop/category/${group.slug}`}
                className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-left transition-colors hover:border-ink/20"
              >
                <span>
                  <span className="block text-[14px] font-bold text-ink">
                    {group.label}
                  </span>
                  <span className="block text-[13px] text-muted-foreground">
                    {group.tagline}
                  </span>
                </span>
                <ArrowRight
                  size={12}
                  className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default NotFound;
