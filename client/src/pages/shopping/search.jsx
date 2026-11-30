import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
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
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-ink text-cream">
          <Search size={24} strokeWidth={1.6} />
        </span>
        <h1 className="mt-5 text-[34px] font-extrabold leading-[1.04] tracking-[-0.055em] text-ink sm:text-[46px]">
          What are you looking for?
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
          Search across every department — tech, fashion, home, beauty and more.
          Use the bar above, or start with one of these.
        </p>
      </div>

      {recentSearches.length > 0 && (
        <div className="mx-auto mt-8 max-w-3xl rounded-[22px] border border-line bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
              Recent searches
            </p>
            <button
              type="button"
              onClick={() => dispatch(clearRecentSearches())}
              className="text-[10px] font-bold text-muted-foreground hover:text-ember"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink/20"
              >
                {term}
                <ArrowRight size={11} className="text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto mt-8 max-w-3xl">
        <p className="mb-3 text-center text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
          Trending right now
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_SEARCHES.map((term) => (
            <Link
              key={term}
              to={`/shop/search?q=${encodeURIComponent(term)}`}
              onClick={() => dispatch(addRecentSearch(term))}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[11.5px] font-bold text-ink shadow-soft transition-colors hover:bg-ink hover:text-cream"
            >
              <Sparkles size={11} className="text-ember" />
              {term}
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-4xl">
        <p className="mb-4 text-center text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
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
                <span className="block text-[11.5px] font-extrabold text-ink">
                  {group.label}
                </span>
                <span className="block text-[9.5px] text-muted-foreground">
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
      eyebrow="Search"
      title={`Results for “${query}”`}
      description={`Everything matching “${query}” across the BuyIT catalogue. Narrow the edit with filters or try a related term.`}
      breadcrumbs={[{ label: "Search" }, { label: query }]}
      initialFilters={urlFilters}
      searchQuery={query}
      defaultSort="popularity"
    >
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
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
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] font-semibold text-ink/75 transition-colors hover:border-ink/20 hover:text-ink"
            >
              {term}
            </Link>
          ))}
        {query && (
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] font-semibold text-muted-foreground transition-colors hover:text-ember"
          >
            <X size={10} /> Clear search
          </button>
        )}
      </div>
    </CatalogView>
  );
}

export default ShoppingSearch;
