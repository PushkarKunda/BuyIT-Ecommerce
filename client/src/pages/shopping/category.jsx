import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import CatalogView from "@/components/shopping/catalog-view";
import CategoryIcon from "@/components/shopping/category-icon";
import EmptyState from "@/components/shopping/empty-state";
import {
  categoryLabel,
  groupForSlug,
  parseCatalogFilters,
} from "@/lib/catalog";

function CategoryChildren({ group, scopedLeaf }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {[null, ...group.categories].map((category) => {
        const active = scopedLeaf === category;
        return (
          <Link
            key={category || "all"}
            to={`/shop/category/${group.slug}${category ? `?leaf=${category}` : ""}`}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "inline-flex h-11 items-center rounded-lg bg-ink px-4 text-[16px] font-semibold text-white"
                : "inline-flex h-11 items-center rounded-lg bg-mist px-4 text-[16px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
            }
          >
            {category ? categoryLabel(category) : `All ${group.label.toLowerCase()}`}
          </Link>
        );
      })}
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
      title={scopedLeaf ? categoryLabel(scopedLeaf) : group.label}
      description={group.description}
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
