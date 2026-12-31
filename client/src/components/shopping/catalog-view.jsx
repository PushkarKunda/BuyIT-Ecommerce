import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  ChevronRight,
  PackageSearch,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { brandLabel, categoryLabel } from "@/lib/catalog";
import { sortOptions } from "@/config";
import { fetchAllFilterProducts } from "@/store/shop/products-slice";
import ProductCard from "./product-card";
import CatalogFilters from "./catalog-filters";
import EmptyState from "./empty-state";
import { ProductGridSkeleton } from "./skeletons";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";

function cleanFilters(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0;
      return value !== "" && value !== null && value !== undefined;
    })
  );
}

function CatalogView({
  title,
  description,
  breadcrumbs = [],
  initialFilters = {},
  searchQuery = "",
  defaultSort = "popularity",
  children,
}) {
  const dispatch = useDispatch();
  const { productList, isLoading } = useSelector((state) => state.shopProducts);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(initialFilters || {});
  const [sort, setSort] = useState(searchParams.get("sort") || defaultSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const urlSort = searchParams.get("sort");

  useEffect(() => {
    if (urlSort && urlSort !== sort) setSort(urlSort);
    // We intentionally only react to the URL changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlSort]);

  useEffect(() => {
    const cleaned = cleanFilters(filters);
    dispatch(
      fetchAllFilterProducts({
        filterParams: cleaned,
        sortParams: sort,
        extraParams: searchQuery ? { search: searchQuery } : {},
      })
    );
    try {
      sessionStorage.setItem("filters", JSON.stringify(cleaned));
    } catch {
      /* ignore */
    }
  }, [dispatch, filters, sort, searchQuery]);

  function handleFilterChange(section, value) {
    setFilters((current) => {
      const next = { ...current };

      if (value === null || value === undefined) {
        delete next[section];
        return next;
      }

      if (section === "rating") {
        next.rating = value;
        return next;
      }

      const list = Array.isArray(current[section]) ? [...current[section]] : [];
      const index = list.indexOf(value);
      if (index === -1) list.push(value);
      else list.splice(index, 1);

      if (list.length) next[section] = list;
      else delete next[section];
      return next;
    });
  }

  function handlePriceChange({ min, max }) {
    setFilters((current) => {
      const next = { ...current };
      if (min !== "" && min !== undefined) next.minPrice = min;
      else delete next.minPrice;
      if (max !== "" && max !== undefined) next.maxPrice = max;
      else delete next.maxPrice;
      return next;
    });
  }

  function handleAvailabilityChange(value) {
    setFilters((current) => {
      const next = { ...current };
      if (value) next.availability = "in-stock";
      else delete next.availability;
      return next;
    });
  }

  function clearAll() {
    setFilters({});
  }

  const chips = useMemo(() => {
    const list = [];
    (filters.category || []).forEach((value) =>
      list.push({
        key: `category-${value}`,
        label: categoryLabel(value),
        remove: () => handleFilterChange("category", value),
      })
    );
    (filters.brand || []).forEach((value) =>
      list.push({
        key: `brand-${value}`,
        label: brandLabel(value),
        remove: () => handleFilterChange("brand", value),
      })
    );
    if (filters.rating) {
      list.push({
        key: "rating",
        label: `${filters.rating}★ & up`,
        remove: () => handleFilterChange("rating", null),
      });
    }
    if (filters.availability) {
      list.push({
        key: "availability",
        label: "In stock",
        remove: () => handleAvailabilityChange(false),
      });
    }
    if (filters.minPrice || filters.maxPrice) {
      list.push({
        key: "price",
        label: `$${filters.minPrice || "0"} – $${filters.maxPrice || "∞"}`,
        remove: () => handlePriceChange({ min: "", max: "" }),
      });
    }
    return list;
  }, [filters]);

  const visibleProducts = productList || [];
  const showSkeleton = isLoading && visibleProducts.length === 0;
  const activeCount = chips.length;

  const filterProps = {
    filters,
    onChange: handleFilterChange,
    onPriceChange: handlePriceChange,
    onClear: clearAll,
    onAvailabilityChange: handleAvailabilityChange,
    resultCount: visibleProducts.length,
  };

  return (
    <div className="container-shell pb-16 pt-6 sm:pt-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        {breadcrumbs.map((crumb) => (
          <span key={crumb.label} className="flex items-center gap-1.5">
            <ChevronRight size={11} className="text-muted-foreground/60" />
            {crumb.to ? (
              <Link to={crumb.to} className="hover:text-ink">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-ink">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      <h1 className="text-[clamp(2.25rem,1.4rem+3.6vw,4.5rem)] font-extrabold leading-none text-ink">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}

      {children}

      <div className="mt-7 grid gap-8 lg:grid-cols-[250px_1fr] xl:grid-cols-[270px_1fr]">
        <div className="hidden lg:block">
          <div className="sticky top-[156px]">
            <CatalogFilters {...filterProps} className="shadow-soft" />
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[14px] font-semibold text-ink lg:hidden"
                >
                  <SlidersHorizontal size={13} /> Filters
                  {activeCount > 0 && (
                    <span className="grid size-4 place-items-center rounded-full bg-ember text-[13px] font-bold text-ink">
                      {activeCount}
                    </span>
                  )}
                </button>
                <SheetContent side="left" className="w-[92vw] gap-0 border-r line p-0 sm:max-w-sm">
                  <SheetHeader className="border-b border-line p-4 pr-12">
                    <SheetTitle className="text-[16px] font-bold">Refine your results</SheetTitle>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto">
                    <CatalogFilters {...filterProps} className="rounded-none border-0" />
                  </div>
                </SheetContent>
              </Sheet>

              <p className="text-[14px] font-semibold text-muted-foreground">
                <span className="font-bold text-ink">{visibleProducts.length}</span>{" "}
                products
              </p>
            </div>

            <label className="relative inline-flex items-center gap-2">
              <span className="hidden text-[14px] font-semibold text-muted-foreground sm:inline">
                Sort
              </span>
              <span className="relative">
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort products"
                  className="h-9 cursor-pointer appearance-none rounded-lg border border-line bg-white pl-3.5 pr-8 text-[14px] font-semibold text-ink outline-none transition-colors hover:border-ink/20"
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={12}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </span>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 py-3">
              <span className="text-[14px] font-bold text-muted-foreground">
                Active
              </span>
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.remove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[14px] font-semibold text-ink transition-colors hover:border-ember/30 hover:text-ember-dark"
                >
                  {chip.label} <X size={10} />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="ml-1 text-[14px] font-semibold text-muted-foreground underline-offset-2 hover:text-ember-dark hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          <div className="pt-4">
            {showSkeleton ? (
              <ProductGridSkeleton count={9} />
            ) : visibleProducts.length > 0 ? (
              <div
                className={cn(
                  "grid grid-cols-2 gap-x-4 gap-y-8 transition-opacity duration-300 sm:gap-x-5 md:grid-cols-3 2xl:grid-cols-4",
                  isLoading && "opacity-60"
                )}
              >
                {visibleProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={PackageSearch}
                title="No products match these filters"
                description="Remove a filter or search for something broader."
              >
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-3 text-[14px] font-semibold text-ember-dark hover:underline"
                >
                  Clear all filters
                </button>
              </EmptyState>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default CatalogView;
