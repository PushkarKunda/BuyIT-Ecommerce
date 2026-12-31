import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchAllFilterProducts } from "@/store/shop/products-slice";
import { getFeatureImages } from "@/store/common-slice";
import { CATEGORY_GROUPS, brandLabel } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING } from "@/lib/coupons";
import {
  compareAtPrice,
  derivedSections,
  discountPercent,
  effectivePrice,
  formatMoney,
  isOutOfStock,
  productGallery,
} from "@/lib/product";
import { cn } from "@/lib/utils";
import Lineup from "@/components/shopping/lineup";
import ProductRail from "@/components/shopping/product-rail";
import SectionHeading from "@/components/shopping/section-heading";
import { ProductGridSkeleton } from "@/components/shopping/skeletons";

const BUDGETS = [10, 25, 50, 100, 250, 500, 1000, 5000, 50000];

const hideBroken = (event) => {
  event.currentTarget.style.visibility = "hidden";
};

function Photo({ product, large = false, className }) {
  return (
    <img
      src={large ? productGallery(product).at(1) || product.image : product.image}
      alt=""
      loading="lazy"
      decoding="async"
      onError={hideBroken}
      className={cn("object-contain", className)}
    />
  );
}

function Opening({ products }) {
  return (
    <section className="overflow-hidden bg-ember">
      <div className="container-shell pb-10 pt-12 sm:pt-16 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
        <h1 className="max-w-[13ch] text-[clamp(2.75rem,1.2rem+6.4vw,6.75rem)] font-extrabold leading-[0.95] text-ink [font-stretch:108%]">
          Nail polish, laptops and motorbikes.
        </h1>
        <div className="mt-7 lg:mb-2 lg:max-w-[17rem]">
          <p className="text-[18px] font-medium leading-snug text-ink">
            Small things and big things in one shop. Delivery is free over ${FREE_SHIPPING_THRESHOLD}.
          </p>
          <Link
            to="/shop/listing"
            className="mt-5 inline-flex h-13 items-center rounded-lg bg-ink px-7 text-[17px] font-bold text-white transition-colors hover:bg-white hover:text-ink"
          >
            Shop all products
          </Link>
        </div>
      </div>
      <Lineup products={products} />
    </section>
  );
}

function Departments({ products }) {
  const departments = useMemo(
    () =>
      CATEGORY_GROUPS.map((group) => {
        const items = products.filter((product) =>
          group.categories.includes(product.category)
        );
        const [lead] = [...items].sort(
          (a, b) => Boolean(b.images?.length) - Boolean(a.images?.length) || b.price - a.price
        );
        return { ...group, items, lead };
      }).filter((group) => group.items.length > 0),
    [products]
  );
  const [slug, setSlug] = useState(null);
  const active = departments.find((group) => group.slug === slug) || departments[0];
  if (!active) return null;

  return (
    <section className="container-shell py-20 sm:py-28">
      <h2 className="text-[20px] font-bold text-ink">Departments</h2>
      <div className="mt-5 grid gap-12 lg:grid-cols-[1.15fr_1fr]">
        <ul>
          {departments.map((group) => (
            <li key={group.slug}>
              <Link
                to={`/shop/category/${group.slug}`}
                onMouseEnter={() => setSlug(group.slug)}
                onFocus={() => setSlug(group.slug)}
                className={cn(
                  "flex min-h-16 items-center gap-4 text-[clamp(1.6rem,1rem+2.7vw,3.4rem)] font-bold leading-[1.12] text-ink transition-colors",
                  group.slug !== active.slug && "lg:text-ink/45"
                )}
              >
                <Photo product={group.lead} className="size-14 shrink-0 rounded-lg bg-mist p-1 lg:hidden" />
                <span>{group.label}</span>
                <span className="ml-auto text-[16px] font-medium text-muted-foreground lg:ml-0 lg:self-start lg:pt-2">
                  {group.items.length}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden lg:block">
          <div className="sticky top-36 grid aspect-square place-items-center rounded-lg bg-mist p-10">
            <Photo
              key={active.slug}
              product={active.lead}
              large
              className="h-full max-h-[30rem] w-full animate-fade-in"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function BudgetFinder({ products }) {
  const [step, setStep] = useState(3);
  const budget = BUDGETS[step];
  const top = step === BUDGETS.length - 1;
  const matches = useMemo(
    () =>
      products
        .filter((product) => Number(product.price) <= budget)
        .sort((a, b) => Number(b.price) - Number(a.price)),
    [products, budget]
  );
  // Closest to the budget first, one per category so the range is visible
  const picks = useMemo(() => {
    const seen = new Set();
    return matches
      .filter((product) => {
        if (isOutOfStock(product) || !product.images?.length || seen.has(product.category)) return false;
        seen.add(product.category);
        return true;
      })
      .slice(0, 4);
  }, [matches]);

  return (
    <section className="bg-mist py-20 sm:py-28">
      <div className="container-shell">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
          <div>
            <label htmlFor="budget" className="text-[20px] font-bold text-ink">
              What do you want to spend?
            </label>
            <output
              htmlFor="budget"
              className="mt-2 block text-[clamp(3.5rem,2rem+7vw,8rem)] font-extrabold leading-none tabular-nums text-ink"
            >
              {top ? "Anything" : `$${budget.toLocaleString("en-US")}`}
            </output>
          </div>
          <div className="lg:pb-3">
            <input
              id="budget"
              type="range"
              min="0"
              max={BUDGETS.length - 1}
              value={step}
              onChange={(event) => setStep(Number(event.target.value))}
              aria-valuetext={top ? "Any price" : `Up to $${budget}`}
              className="budget-range w-full"
            />
            <Link
              to={top ? "/shop/listing" : `/shop/listing?maxPrice=${budget}`}
              className="text-link mt-3 inline-flex min-h-11 items-center text-[17px]"
            >
              {top
                ? `See all ${matches.length} products`
                : `See ${matches.length} products up to $${budget.toLocaleString("en-US")}`}
            </Link>
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {picks.map((product) => (
            <li key={product._id}>
              <Link to={`/shop/product/${product._id}`} className="group block">
                <span className="block aspect-square rounded-lg bg-white p-5">
                  <Photo product={product} className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
                </span>
                <span className="mt-3 line-clamp-2 block text-[16px] font-medium leading-snug text-ink">
                  {product.title}
                </span>
                <span className="mt-1 block text-[18px] font-bold text-ink">
                  {formatMoney(effectivePrice(product))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PriceCuts({ deals }) {
  const top = deals.filter((product) => product.images?.length).slice(0, 6);
  if (!top.length) return null;
  // Lead with the deal that saves the most money
  const lead = top.reduce((best, product) =>
    product.price - product.salePrice > best.price - best.salePrice ? product : best
  );
  const rest = top.filter((product) => product !== lead);
  return (
    <section className="container-shell py-20 sm:py-28">
      <SectionHeading
        title="Biggest price cuts"
        actionLabel="See everything on sale"
        actionTo="/shop/listing?sort=discount"
      />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Link to={`/shop/product/${lead._id}`} className="group block">
          <span className="flex aspect-square flex-col gap-4 overflow-hidden rounded-lg bg-mist p-5 sm:aspect-[4/3]">
            <span className="text-[clamp(2.75rem,2rem+3vw,5rem)] font-extrabold leading-none text-ember-dark">
              −{discountPercent(lead)}%
            </span>
            <Photo product={lead} large className="min-h-0 w-full flex-1 transition-transform duration-300 group-hover:scale-105" />
          </span>
          <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6">
            <span className="text-[22px] font-bold text-ink">{lead.title}</span>
            <span className="text-[22px] font-bold text-ink">
              {formatMoney(effectivePrice(lead))}{" "}
              <s className="text-[17px] font-medium text-muted-foreground">
                {formatMoney(compareAtPrice(lead))}
              </s>
            </span>
          </span>
        </Link>
        <ul className="grid content-between gap-2">
          {rest.map((product) => (
            <li key={product._id}>
              <Link to={`/shop/product/${product._id}`} className="group flex items-center gap-5">
                <span className="size-20 shrink-0 rounded-lg bg-mist p-2 sm:size-24">
                  <Photo product={product} className="h-full w-full" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[17px] font-medium leading-snug text-ink group-hover:underline">
                    {product.title}
                  </span>
                  <span className="mt-1 block text-[17px] font-bold text-ink">
                    {formatMoney(effectivePrice(product))}{" "}
                    <s className="text-[15px] font-medium text-muted-foreground">
                      {formatMoney(compareAtPrice(product))}
                    </s>
                  </span>
                </span>
                <span className="text-[24px] font-extrabold text-ember-dark">
                  −{discountPercent(product)}%
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WatchRow({ products }) {
  return (
    <ul className="hide-scrollbar mt-10 flex snap-x gap-3 overflow-x-auto px-4 sm:px-[max(2.5rem,calc((100vw-85rem)/2))]">
      {products.map((product) => (
        <li key={product._id} className="w-44 shrink-0 snap-center sm:w-60">
          <Link to={`/shop/product/${product._id}`} className="group block">
            <span className="block aspect-[4/5] overflow-hidden">
              <Photo product={product} large className="h-full w-full scale-[1.35] transition-transform duration-300 group-hover:scale-[1.42]" />
            </span>
            <span className="mt-3 block text-[16px] font-medium leading-snug">{product.title}</span>
            <span className="block text-[17px] font-bold">{formatMoney(effectivePrice(product))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Cars({ products }) {
  const cars = products
    .filter((product) => product.category === "vehicle" && !isOutOfStock(product))
    .sort((a, b) => effectivePrice(b) - effectivePrice(a))
    .slice(0, 5);
  if (cars.length < 3) return null;
  return (
    <section className="overflow-hidden bg-[#c9dcea] py-20 text-ink sm:py-28">
      <div className="container-shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-[14ch] text-[clamp(2.25rem,1.2rem+4.4vw,5rem)] font-extrabold leading-[0.98]">
            Yes, we also sell cars.
          </h2>
          <Link to="/shop/listing?category=vehicle,motorcycle" className="text-link inline-flex min-h-11 items-center text-[17px]">
            See cars and motorbikes
          </Link>
        </div>
        <ul className="hide-scrollbar -mx-4 mt-12 flex snap-x gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {cars.map((product) => (
            <li key={product._id} className="w-[58vw] max-w-64 shrink-0 snap-center lg:w-auto lg:max-w-none">
              <Link to={`/shop/product/${product._id}`} className="group block">
                {/* The car fills about a third of its square photo, so crop in */}
                <span className="block aspect-[5/4] overflow-hidden">
                  <Photo product={product} large className="h-full w-full scale-[2.3] transition-transform duration-300 group-hover:scale-[2.4]" />
                </span>
                <span className="mt-3 block text-[16px] font-medium">{product.title}</span>
                <span className="block text-[18px] font-bold">{formatMoney(effectivePrice(product))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Watches({ products }) {
  const watches = products
    .filter((product) => ["mens-watches", "womens-watches"].includes(product.category) && !isOutOfStock(product))
    .sort((a, b) => effectivePrice(a) - effectivePrice(b));
  if (watches.length < 3) return null;
  return (
    <section className="bg-ink py-20 text-white sm:py-28">
      <div className="container-shell flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-[20ch] text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] font-bold leading-[1.05]">
          Watches from {formatMoney(effectivePrice(watches[0]))} to{" "}
          {formatMoney(effectivePrice(watches.at(-1)))}
        </h2>
        <Link to="/shop/category/watches" className="text-link inline-flex min-h-11 items-center text-[17px]">
          See all watches
        </Link>
      </div>
      <WatchRow products={watches} />
    </section>
  );
}

function Brands({ products }) {
  const brands = useMemo(() => {
    const counts = new Map();
    products.forEach(({ brand }) => brand && counts.set(brand, (counts.get(brand) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [products]);
  if (!brands.length) return null;
  return (
    <section className="container-shell py-20 sm:py-28">
      <h2 className="text-[20px] font-bold text-ink">Shop by brand</h2>
      <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-1 sm:gap-x-10">
        {brands.map(([brand, count]) => (
          <li key={brand}>
            <Link
              to={`/shop/listing?brand=${encodeURIComponent(brand)}`}
              className="flex min-h-12 items-start gap-1.5 text-[clamp(1.5rem,1.1rem+1.9vw,2.75rem)] font-bold leading-tight text-ink hover:text-ember-dark"
            >
              {brandLabel(brand)}
              <span className="pt-1 text-[15px] font-medium text-muted-foreground">{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BeforeYouOrder() {
  return (
    <section className="container-shell pt-20 sm:pt-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] font-bold leading-[1.05] text-ink">
          Before you order
        </h2>
        <dl className="grid gap-7 text-[18px] leading-relaxed">
          {[
            ["Delivery", `$${STANDARD_SHIPPING} per order. Free when you spend $${FREE_SHIPPING_THRESHOLD} or more.`],
            ["Payment", "Pay in cash when your order arrives."],
            ["Returns", "Each product has its own returns period, and some can’t be returned. It’s shown on the product page."],
          ].map(([term, detail]) => (
            <div key={term} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
              <dt className="font-bold text-ink">{term}</dt>
              <dd className="max-w-xl text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Campaigns({ images }) {
  const [broken, setBroken] = useState([]);
  const visible = (images || []).filter((entry) => !broken.includes(entry._id)).slice(0, 2);
  if (!visible.length) return null;
  return (
    <section className="container-shell pt-20 sm:pt-28">
      <div className={cn("grid gap-4", visible.length > 1 && "md:grid-cols-2")}>
        {visible.map((entry) => (
          <Link key={entry._id} to="/shop/listing?sort=newest" aria-label="Shop new products">
            <img
              src={entry.image}
              alt=""
              loading="lazy"
              onError={() => setBroken((list) => [...list, entry._id])}
              className="max-h-[32rem] w-full rounded-lg object-cover"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

function ShoppingHome() {
  const dispatch = useDispatch();
  const { productList, isLoading } = useSelector((state) => state.shopProducts);
  const { featureImageList } = useSelector((state) => state.commonFeature);
  const recentlyViewed = useSelector((state) => state.browse.recentlyViewed);

  useEffect(() => {
    dispatch(fetchAllFilterProducts({ filterParams: {}, sortParams: "popularity" }));
    dispatch(getFeatureImages());
  }, [dispatch]);

  const products = useMemo(() => productList || [], [productList]);
  const sections = useMemo(() => derivedSections(products), [products]);

  return (
    <div>
      <Opening products={products} />
      {isLoading && products.length === 0 ? (
        <div className="container-shell py-20">
          <ProductGridSkeleton count={8} />
        </div>
      ) : (
        <>
          <Departments products={products} />
          <BudgetFinder products={products} />
          <PriceCuts deals={sections.deals} />
          <Cars products={products} />
          {sections.trending.length > 0 && (
            <section className="container-shell py-20 sm:py-28">
              <SectionHeading
                title="Highest rated"
                actionLabel="Sort all by rating"
                actionTo="/shop/listing?sort=popularity"
              />
              <ProductRail className="mt-6" products={sections.trending.slice(0, 12)} />
            </section>
          )}
          <Watches products={products} />
          <Brands products={products} />
          {recentlyViewed.length > 2 && (
            <section className="container-shell">
              <SectionHeading title="Recently viewed" />
              <ProductRail className="mt-6" products={recentlyViewed.slice(0, 8)} />
            </section>
          )}
          <Campaigns images={featureImageList} />
          <BeforeYouOrder />
        </>
      )}
    </div>
  );
}

export default ShoppingHome;
