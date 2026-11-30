import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import CatalogView from "@/components/shopping/catalog-view";
import CategoryIcon from "@/components/shopping/category-icon";
import EmptyState from "@/components/shopping/empty-state";
import {
  categoryLabel,
  categorySearchCopy,
  groupForSlug,
  parseCatalogFilters,
} from "@/lib/catalog";

function CategoryChildren({ group, scopedLeaf }) {
  return (
    <div className="mt-6 rounded-[22px] border border-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="grid size-8 place-items-center rounded-xl"
            style={{ background: group.accent, color: group.ink }}
          >
            <CategoryIcon slug={group.slug} size={16} />
          </span>
          <div>
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
              In this department
            </p>
            <p className="text-[12px] font-extrabold text-ink">
              {categoryLabel(scopedLeaf) || group.label}
            </p>
          </div>
        </div>
        <Link
          to={`/shop/category/${group.slug}`}
          className="inline-flex items-center gap-1 text-[10.5px] font-bold text-muted-foreground transition-colors hover:text-ink"
        >
          <ArrowLeft size={11} /> All {group.label}
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {group.categories.map((category) => {
          const active = scopedLeaf === category;
          return (
            <Link
              key={category}
              to={
                active
                  ? `/shop/category/${group.slug}`
                  : `/shop/category/${group.slug}?leaf=${category}`
              }
              className={
                active
                  ? "inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[10.5px] font-bold text-cream"
                  : "inline-flex items-center gap-1 rounded-full border border-line bg-cream px-3 py-1.5 text-[10.5px] font-bold text-ink/75 transition-colors hover:border-ink/20 hover:text-ink"
              }
            >
              {categoryLabel(category)}
              {active && <ArrowUpRight size={10} />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ShoppingCategory() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const group = groupForSlug(slug);

  const leafParam = searchParams.get("leaf");
  const scopedLeaf =
    leafParam && group?.categories.includes(leafParam) ? leafParam : null;

  const urlFilters = useMemo(
    () => parseCatalogFilters(searchParams),
    [searchParams]
  );

  const initialFilters = useMemo(() => {
    if (Object.keys(urlFilters).length) return urlFilters;
    return { category: scopedLeaf ? [scopedLeaf] : group?.categories || [] };
  }, [group, scopedLeaf, urlFilters]);

  if (!group) {
    return (
      <div className="container-shell py-16">
        <EmptyState
          icon={CategoryIcon}
          title="We couldn’t find that department"
          description="The link may be old, or the department may have moved. Browse the full catalogue to find what you need."
          actionLabel="Shop everything"
          actionTo="/shop/listing"
        />
      </div>
    );
  }

  return (
    <CatalogView
      key={`${group.slug}-${scopedLeaf || "all"}`}
      eyebrow="Department"
      title={scopedLeaf ? categoryLabel(scopedLeaf) : group.label}
      description={categorySearchCopy(group)}
      breadcrumbs={[
        { label: "Shop all", to: "/shop/listing" },
        { label: scopedLeaf ? categoryLabel(scopedLeaf) : group.label },
      ]}
      initialFilters={initialFilters}
      defaultSort="popularity"
    >
      <CategoryChildren group={group} scopedLeaf={scopedLeaf} />
    </CatalogView>
  );
}

export default ShoppingCategory;
