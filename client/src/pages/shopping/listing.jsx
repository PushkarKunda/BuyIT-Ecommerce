import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";

import CatalogView from "@/components/shopping/catalog-view";
import CategoryIcon from "@/components/shopping/category-icon";
import {
  CATEGORY_GROUPS,
  parseCatalogFilters,
} from "@/lib/catalog";

function readLegacyFilters() {
  try {
    const raw = sessionStorage.getItem("filters");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const allowed = ["category", "brand", "rating", "minPrice", "maxPrice", "availability"];
    return Object.fromEntries(
      Object.entries(parsed).filter(([key]) => allowed.includes(key))
    );
  } catch {
    return {};
  }
}

function DepartmentStrip() {
  return (
    <div className="mt-6 overflow-hidden rounded-[22px] border border-line bg-white p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
          Jump to a department
        </p>
        <Link
          to="/shop/listing"
          className="text-[10px] font-bold text-ember hover:underline"
        >
          Reset
        </Link>
      </div>
      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORY_GROUPS.map((group) => (
          <Link
            key={group.slug}
            to={`/shop/category/${group.slug}`}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl border border-line bg-cream/60 px-3 py-2 transition-colors hover:border-ink/15 hover:bg-cream"
          >
            <span
              className="grid size-7 place-items-center rounded-lg transition-transform group-hover:scale-105"
              style={{ background: group.accent, color: group.ink }}
            >
              <CategoryIcon slug={group.slug} size={14} />
            </span>
            <span className="text-[11px] font-bold text-ink">
              {group.shortLabel}
            </span>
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
  const legacyFilters = useMemo(() => readLegacyFilters(), []);
  const initialFilters = Object.keys(urlFilters).length
    ? urlFilters
    : legacyFilters;

  return (
    <CatalogView
      eyebrow="The whole store"
      title="Everything, thoughtfully edited."
      description="Ten departments, hundreds of considered pieces and one checkout. Filter by price, rating and availability to find exactly what you came for."
      breadcrumbs={[{ label: "Shop all" }]}
      initialFilters={initialFilters}
      defaultSort="popularity"
    >
      <DepartmentStrip />
    </CatalogView>
  );
}

export default ShoppingListing;
