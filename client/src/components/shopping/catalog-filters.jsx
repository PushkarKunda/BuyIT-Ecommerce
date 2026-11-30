import { useState } from "react";
import { ChevronDown, SlidersHorizontal, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_GROUPS, categoryLabel } from "@/lib/catalog";
import { filterOptions } from "@/config";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

function Section({ title, children, defaultOpen = true }) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-4 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
        <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-ink">
          {title}
        </span>
        <ChevronDown
          size={13}
          className="text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}

function CatalogFilters({
  filters = {},
  onChange,
  onPriceChange,
  onClear,
  onAvailabilityChange,
  resultCount,
  className,
}) {
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [priceDraft, setPriceDraft] = useState({
    min: filters.minPrice || "",
    max: filters.maxPrice || "",
  });

  const activeCount =
    (filters.category?.length || 0) +
    (filters.brand?.length || 0) +
    (filters.rating ? 1 : 0) +
    (filters.availability ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0);

  const brands = showAllBrands
    ? filterOptions.brand
    : filterOptions.brand.slice(0, 10);

  return (
    <aside
      className={cn(
        "overflow-hidden rounded-[20px] border border-line bg-white",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-ember" />
          <h2 className="text-[12px] font-extrabold tracking-[-0.02em] text-ink">
            Refine
          </h2>
          {activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-ink text-[9px] font-extrabold text-cream">
              {activeCount}
            </span>
          )}
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] font-bold text-muted-foreground underline-offset-2 hover:text-ember hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="max-h-[calc(100vh-220px)] overflow-y-auto px-4 pb-4">
        <Section title="Department">
          <div className="space-y-3">
            {CATEGORY_GROUPS.map((group) => (
              <div key={group.slug}>
                <p className="mb-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-muted-foreground">
                  {group.label}
                </p>
                <div className="grid gap-1.5">
                  {group.categories.map((category) => (
                    <label
                      key={category}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-0.5 text-[11px] font-medium text-ink/75 hover:text-ink"
                    >
                      <Checkbox
                        checked={Boolean(filters.category?.includes(category))}
                        onCheckedChange={() => onChange("category", category)}
                      />
                      {categoryLabel(category)}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Price">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
                Min $
              </label>
              <Input
                type="number"
                min="0"
                value={priceDraft.min}
                onChange={(event) =>
                  setPriceDraft((current) => ({ ...current, min: event.target.value }))
                }
                placeholder="0"
                className="h-9 rounded-lg bg-cream text-[11px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
                Max $
              </label>
              <Input
                type="number"
                min="0"
                value={priceDraft.max}
                onChange={(event) =>
                  setPriceDraft((current) => ({ ...current, max: event.target.value }))
                }
                placeholder="Any"
                className="h-9 rounded-lg bg-cream text-[11px]"
              />
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onPriceChange({
                min: priceDraft.min,
                max: priceDraft.max,
              })
            }
            className="mt-2 h-8 w-full rounded-lg text-[10.5px] font-bold"
          >
            Apply price
          </Button>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "Under $25", min: "", max: "25" },
              { label: "$25–$100", min: "25", max: "100" },
              { label: "$100–$500", min: "100", max: "500" },
              { label: "$500+", min: "500", max: "" },
            ].map((range) => (
              <button
                key={range.label}
                type="button"
                onClick={() => {
                  setPriceDraft({ min: range.min, max: range.max });
                  onPriceChange(range);
                }}
                className="rounded-full border border-line bg-cream px-2.5 py-1 text-[9.5px] font-semibold text-ink/70 transition-colors hover:border-ink/20 hover:text-ink"
              >
                {range.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Rating">
          <div className="flex flex-wrap gap-1.5">
            {[4, 3, 2].map((value) => {
              const active = Number(filters.rating) === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => onChange("rating", active ? null : value)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[10.5px] font-bold transition-colors",
                    active
                      ? "border-ink bg-ink text-cream"
                      : "border-line bg-cream text-ink/70 hover:border-ink/20"
                  )}
                >
                  {value}
                  <Star size={10} className="fill-gold text-gold" /> & up
                </button>
              );
            })}
          </div>
        </Section>

        <Section title="Availability">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-[11px] font-medium text-ink/75">
              In stock only
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(filters.availability)}
              onClick={() => onAvailabilityChange(!filters.availability)}
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors",
                filters.availability ? "bg-ember" : "bg-sand-dark"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform",
                  filters.availability ? "translate-x-[18px]" : "translate-x-0.5"
                )}
              />
            </button>
          </label>
        </Section>

        <Section title="Brand" defaultOpen={false}>
          <div className="grid gap-1.5">
            {brands.map((brand) => (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-0.5 text-[11px] font-medium text-ink/75 hover:text-ink"
              >
                <Checkbox
                  checked={Boolean(filters.brand?.includes(brand.id))}
                  onCheckedChange={() => onChange("brand", brand.id)}
                />
                <span className="truncate">{brand.label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAllBrands((value) => !value)}
            className="mt-2 text-[10px] font-bold text-ember hover:underline"
          >
            {showAllBrands
              ? "Show fewer"
              : `Show all ${filterOptions.brand.length} brands`}
          </button>
        </Section>
      </div>

      <div className="border-t border-line bg-cream/60 px-4 py-3">
        <p className="text-center text-[10px] font-semibold text-muted-foreground">
          {resultCount ?? 0} products match
        </p>
      </div>
    </aside>
  );
}

export default CatalogFilters;
