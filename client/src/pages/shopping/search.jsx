import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import CatalogView from "@/components/shopping/catalog-view";
import { CATEGORY_GROUPS, parseCatalogFilters } from "@/lib/catalog";
import { addRecentSearch, clearRecentSearches } from "@/store/shop/browse-slice";

const POPULAR_SEARCHES = [
  "laptop",
  "sneakers",
  "watch",
  "perfume",
  "sofa",
  "sunglasses",
  "headphones",
  "dress",
];

function SearchLanding() {
  const dispatch = useDispatch();
  const recentSearches = useSelector((state) => state.browse.recentSearches);

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="max-w-3xl">
        <h1 className="mt-5 text-[34px] font-bold leading-[1.04] text-ink sm:text-[46px]">
          What are you looking for?
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Search across every department — tech, fashion, home, beauty and more.
          Use the bar above, or start with one of these.
        </p>
      </div>

      {recentSearches.length > 0 && (
        <div className="mt-8 max-w-3xl rounded-lg border border-line bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[14px] font-bold text-muted-foreground">
              Recent searches
            </p>
            <button
              type="button"
              onClick={() => dispatch(clearRecentSearches())}
              className="text-[14px] font-semibold text-muted-foreground hover:text-ember-dark"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((term) => (
              <Link
                key={term}
                to={`/shop/search?q=${encodeURIComponent(term)}`}
                onClick={() => dispatch(addRecentSearch(term))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-mist px-3 py-1.5 text-[14px] font-semibold text-ink transition-colors hover:border-ink/20"
              >
                {term}
                <ArrowRight size={11} className="text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 max-w-3xl">
        <p className="mb-3 text-[14px] font-bold text-muted-foreground">
          Popular searches
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_SEARCHES.map((term) => (
            <Link
              key={term}
              to={`/shop/search?q=${encodeURIComponent(term)}`}
              onClick={() => dispatch(addRecentSearch(term))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-mist px-4 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-12 max-w-5xl">
        <p className="mb-4 text-[14px] font-bold text-muted-foreground">
          Or browse a department
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {CATEGORY_GROUPS.map((group) => (
            <Link
              key={group.slug}
              to={`/shop/category/${group.slug}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-3 transition-colors hover:border-ink/15"
            >
              <span>
                <span className="block text-[14px] font-bold text-ink">
                  {group.label}
                </span>
                <span className="block text-[14px] text-muted-foreground">
                  {group.tagline}
                </span>
              </span>
              <ArrowRight size={13} className="text-muted-foreground" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShoppingSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const urlFilters = parseCatalogFilters(searchParams);

  if (!query) return <SearchLanding />;

  return (
    <CatalogView
      key={`search-${query}`}
      title={`Results for “${query}”`}
      description={""}
      breadcrumbs={[{ label: "Search" }, { label: query }]}
      initialFilters={urlFilters}
      searchQuery={query}
      defaultSort="popularity"
    >
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-bold text-muted-foreground">
          Try also
        </span>
        {POPULAR_SEARCHES.filter(
          (term) => term.toLowerCase() !== query.toLowerCase()
        )
          .slice(0, 5)
          .map((term) => (
            <Link
              key={term}
              to={`/shop/search?q=${encodeURIComponent(term)}`}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-[14px] font-semibold text-ink/75 transition-colors hover:border-ink/20 hover:text-ink"
            >
              {term}
            </Link>
          ))}
        {query && (
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-[14px] font-semibold text-muted-foreground transition-colors hover:text-ember-dark"
          >
            <X size={10} /> Clear search
          </button>
        )}
      </div>
    </CatalogView>
  );
}

export default ShoppingSearch;
