import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ShoppingHeader from "./header";
import SiteFooter from "./site-footer";
import RouteFallback from "@/components/common/route-fallback";

function ShoppingLayout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.search]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <ShoppingHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default ShoppingLayout;
