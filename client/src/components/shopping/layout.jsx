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
      <ShoppingHeader />
      <main className="flex-1">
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
