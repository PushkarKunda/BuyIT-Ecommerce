import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";

import CatalogView from "@/components/shopping/catalog-view";
import {
  CATEGORY_GROUPS,
  parseCatalogFilters,
} from "@/lib/catalog";

function DepartmentStrip() {
  return (
    <div className="mt-6">
      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORY_GROUPS.map((group) => (
          <Link
            key={group.slug}
            to={`/shop/category/${group.slug}`}
            className="inline-flex h-11 shrink-0 items-center rounded-lg bg-mist px-4 text-[16px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
          >
            {group.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function ShoppingListing() {
  const [searchParams] = useSearchParams();
  const urlFilters = useMemo(
    () => parseCatalogFilters(searchParams),
    [searchParams]
  );

  return (
    <CatalogView
      title="All products"
      breadcrumbs={[{ label: "Shop all" }]}
      initialFilters={urlFilters}
      defaultSort="popularity"
    >
      <DepartmentStrip />
    </CatalogView>
  );
}

export default ShoppingListing;
