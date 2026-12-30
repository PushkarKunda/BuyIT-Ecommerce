import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Disc3,
  Headphones,
  Heart,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";

import { fetchAllFilterProducts } from "@/store/shop/products-slice";
import { getFeatureImages } from "@/store/common-slice";
import {
  CATEGORY_GROUPS,
  brandLabel,
  groupForCategory,
  groupForSlug,
} from "@/lib/catalog";
import {
  compareAtPrice,
  derivedSections,
  discountPercent,
  effectivePrice,
  formatMoney,
  productRating,
  productReviewCount,
  uniqueBrands,
} from "@/lib/product";
import Hero from "@/components/shopping/hero";
import ProductCard from "@/components/shopping/product-card";
import ProductRail from "@/components/shopping/product-rail";
import SectionHeading from "@/components/shopping/section-heading";
import Countdown from "@/components/shopping/countdown";
import RatingStars from "@/components/shopping/rating-stars";
import Reveal from "@/components/shopping/reveal";
import CategoryIcon from "@/components/shopping/category-icon";
import { ProductGridSkeleton } from "@/components/shopping/skeletons";

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: "Free delivery over $50",
    copy: "Tracked, insured and on its way.",
  },
  {
    icon: RotateCcw,
    title: "30-day easy returns",
    copy: "Changed your mind? No hard feelings.",
  },
  {
    icon: ShieldCheck,
    title: "Buyer protection",
    copy: "Secure payments on every order.",
  },
  {
    icon: Headphones,
    title: "Real people, real help",
    copy: "Support seven days a week.",
  },
];

function TrustStrip() {
  return (
    <section className="border-b border-line bg-white/70">
      <div className="container-shell grid grid-cols-2 gap-x-4 gap-y-5 py-6 lg:grid-cols-4">
        {TRUST_ITEMS.map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand text-ink">
              <item.icon size={16} strokeWidth={1.7} />
            </span>
            <div>
              <p className="text-[12px] font-extrabold leading-tight text-ink">
                {item.title}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                {item.copy}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function categoryImage(products, group) {
  if (!group?.categories?.length) return null;
  return (
    products
      .filter((product) => group.categories.includes(product.category))
      .sort(
        (a, b) =>
          (productRating(b) || 0) * 100 + productReviewCount(b) -
          ((productRating(a) || 0) * 100 + productReviewCount(a))
      )[0]
  );
}

function CategoryBento({ products }) {
  const counts = useMemo(() => {
    const map = {};
    CATEGORY_GROUPS.forEach((group) => {
      map[group.slug] = products.filter((product) =>
        group.categories.includes(product.category)
      ).length;
    });
    return map;
  }, [products]);

  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Shop by department"
          title="One store. Every part of your life."
          description="Ten curated departments, each with its own point of view — all held to the same standard."
          actionLabel="Browse everything"
          actionTo="/shop/listing"
        />
      </Reveal>

      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
        {CATEGORY_GROUPS.map((group, index) => {
          const featured = index < 2;
          const product = categoryImage(products, group);
          return (
            <Reveal
              key={group.slug}
              delay={index * 35}
              className={
                featured
                  ? "col-span-2 lg:row-span-2"
                  : "col-span-1"
              }
            >
              <Link
                to={`/shop/category/${group.slug}`}
                className={`group relative flex h-full w-full overflow-hidden rounded-[20px] border border-line/80 ${
                  featured
                    ? "min-h-[210px] lg:min-h-[440px]"
                    : "aspect-square min-h-[150px]"
                }`}
                style={{ background: group.accent }}
              >
                {product?.image ? (
                  <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 via-35% to-transparent to-65%" />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
                  <span
                    className="grid size-9 place-items-center rounded-xl bg-white/85 backdrop-blur transition-transform duration-300 group-hover:-rotate-6"
                    style={{ color: group.ink }}
                  >
                    <CategoryIcon slug={group.slug} size={17} />
                  </span>
                  <span className="rounded-full bg-white/80 px-2 py-1 text-[11px] font-extrabold text-ink backdrop-blur">
                    {counts[group.slug]} items
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/75">
                    {group.tagline}
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <h3 className="text-[16px] font-extrabold leading-tight tracking-[-0.04em] text-cream sm:text-[19px]">
                      {group.label}
                    </h3>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 text-cream backdrop-blur transition-colors group-hover:bg-ember">
                      <ArrowUpRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function DealCard({ product }) {
  const compare = compareAtPrice(product);
  const discount = discountPercent(product);
  return (
    <Link
      to={`/shop/product/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white p-2.5 transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-ember px-2 py-0.5 text-[11px] font-extrabold text-white">
            −{discount}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-2.5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
          {brandLabel(product.brand)}
        </p>
        <p className="mt-1 line-clamp-2 min-h-[2.2rem] text-[13px] font-bold leading-snug text-ink">
          {product.title}
        </p>
        <div className="mt-auto flex items-baseline gap-1.5 pt-2">
          <span className="text-[14px] font-extrabold tracking-[-0.03em] text-ink">
            {formatMoney(effectivePrice(product))}
          </span>
          {compare && (
            <span className="text-[12px] text-muted-foreground line-through">
              {formatMoney(compare)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function DealsBand({ deals }) {
  const dealItems = deals.slice(0, 4);
  if (!dealItems.length) return null;

  return (
    <section className="container-shell">
      <Reveal className="relative overflow-hidden rounded-[28px] bg-ink px-5 py-8 text-cream sm:px-8 sm:py-10 lg:px-10">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-ember/20 blur-[80px]" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-gold/10 blur-[70px]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-4 select-none font-display text-[140px] leading-none text-cream/[0.04]"
        >
          SALE
        </div>

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Limited-time deals"
            title="The markdown edit."
            description="Exceptional pieces, quietly reduced. When they’re gone, they’re gone."
            tone="dark"
            className="max-w-xl"
          />
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/75">
              Ends in
            </p>
            <Countdown hours={9} tone="dark" />
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {dealItems.map((product) => (
            <DealCard key={product._id} product={product} />
          ))}
        </div>

        <div className="relative mt-5 flex items-center justify-between">
          <p className="text-[12px] text-cream/75">
            Up to 40% off selected lines. While stocks last.
          </p>
          <Link
            to="/shop/listing?sort=discount"
            className="group inline-flex items-center gap-2 text-[12px] font-extrabold text-cream hover:text-ember"
          >
            Shop all deals
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

function BestSellerFeature({ product }) {
  if (!product) return null;
  return (
    <Link
      to={`/shop/product/${product._id}`}
      className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[24px] bg-ink p-6 text-cream sm:min-h-[420px]"
    >
      <img
        src={product.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-[1100ms] group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      <span className="absolute left-5 top-5 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink backdrop-blur">
        #1 best seller
      </span>
      <div className="relative">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/75">
          {brandLabel(product.brand)}
        </p>
        <h3 className="mt-2 max-w-md font-display text-[30px] leading-[1.03] tracking-[-0.02em] sm:text-[36px]">
          {product.title}
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <RatingStars
            rating={productRating(product)}
            reviewCount={productReviewCount(product)}
          />
          <span className="h-3 w-px bg-cream/20" />
          <span className="text-[14px] font-extrabold">
            {formatMoney(effectivePrice(product))}
          </span>
        </div>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-[12px] font-extrabold text-ink transition-colors group-hover:bg-ember group-hover:text-white">
          Shop this piece <ArrowUpRight size={13} />
        </span>
      </div>
    </Link>
  );
}

function RankedProduct({ product, rank }) {
  return (
    <Link
      to={`/shop/product/${product._id}`}
      className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
    >
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sand text-[12px] font-extrabold text-ink">
        {rank}
      </span>
      <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
        <img
          src={product.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
          {brandLabel(product.brand)}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[13px] font-bold leading-snug text-ink">
          {product.title}
        </p>
        <div className="mt-1 flex items-center gap-2">
          <RatingStars
            rating={productRating(product)}
            reviewCount={productReviewCount(product)}
            size={11}
            showValue={false}
          />
          <span className="text-[13px] font-extrabold text-ink">
            {formatMoney(effectivePrice(product))}
          </span>
        </div>
      </div>
      <ArrowUpRight
        size={14}
        className="shrink-0 text-muted-foreground transition-colors group-hover:text-ember"
      />
    </Link>
  );
}

function BestSellers({ bestSellers }) {
  if (!bestSellers.length) return null;
  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Best sellers"
          title="The pieces everyone keeps coming back to."
          description="Ranked by real orders, ratings and re-orders across the store."
          actionLabel="See the full ranking"
          actionTo="/shop/listing?sort=popularity"
        />
      </Reveal>
      <div className="mt-8 grid gap-4 lg:grid-cols-[1.04fr_1fr] lg:gap-6">
        <Reveal>
          <BestSellerFeature product={bestSellers[0]} />
        </Reveal>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {bestSellers.slice(1, 5).map((product, index) => (
            <Reveal key={product._id} delay={index * 60}>
              <RankedProduct product={product} rank={index + 2} />
            </Reveal>
          ))}
          <Reveal className="sm:col-span-2">
            <Link
              to="/shop/listing?sort=popularity"
              className="group flex items-center justify-between rounded-2xl bg-sand/70 px-5 py-4 transition-colors hover:bg-sand"
            >
              <div>
                <p className="text-[12px] font-extrabold text-ink">
                  The people’s shortlist
                </p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  Explore the 50 most-loved products this month.
                </p>
              </div>
              <span className="grid size-8 place-items-center rounded-full bg-ink text-cream transition-transform group-hover:rotate-45">
                <ArrowUpRight size={14} />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function NewArrivals({ newArrivals }) {
  const items = newArrivals.slice(0, 5);
  if (!items.length) return null;
  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Just landed"
          title="New in, worth a closer look."
          description="Fresh arrivals across every department — added this week."
          actionLabel="Shop new arrivals"
          actionTo="/shop/listing?sort=newest"
        />
      </Reveal>
      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        <Reveal className="relative">
          <BestSellerFeature product={items[0]} />
          <span className="absolute right-4 top-4 rounded-full bg-ember px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white">
            New this week
          </span>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-5">
          {items.slice(1, 5).map((product, index) => (
            <Reveal key={product._id} delay={index * 50}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandTicker({ brands }) {
  const visible = brands.slice(0, 12);
  if (!visible.length) return null;
  const doubled = [...visible, ...visible];

  return (
    <section className="overflow-hidden border-y border-line bg-white py-8">
      <div className="container-shell">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">
              <span className="h-px w-6 bg-ink/25" /> Top brands
            </p>
            <h2 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.05em] text-ink sm:text-[30px]">
              The names you trust, in one place.
            </h2>
          </div>
          <Link
            to="/shop/listing"
            className="text-[12px] font-extrabold text-ink/60 hover:text-ember"
          >
            Explore 60+ brands →
          </Link>
        </div>
      </div>

      <div className="relative mt-6 overflow-hidden">
        <div className="flex w-max animate-marquee-slow items-center gap-2.5">
          {doubled.map((brand, index) => (
            <Link
              key={`${brand}-${index}`}
              to={`/shop/search?q=${encodeURIComponent(brandLabel(brand))}`}
              className="group flex h-12 min-w-[140px] items-center justify-center rounded-xl border border-line bg-cream px-5 text-[14px] font-extrabold tracking-[-0.02em] text-ink/65 transition-colors hover:border-ink/20 hover:text-ink"
            >
              {brandLabel(brand)}
            </Link>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent" />
      </div>
    </section>
  );
}

function SeasonalCollections({ products }) {
  const home = groupForCategory("home-decoration");
  const tech = groupForSlug("electronics");
  const homeProduct = categoryImage(products, home);
  const techProduct = categoryImage(products, tech);

  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Seasonal collections"
          title="Two edits for right now."
          description="Considered updates for the rooms you live in and the tech you live with."
        />
      </Reveal>
      <div className="mt-7 grid gap-3.5 md:grid-cols-2">
        {[
          {
            group: home,
            product: homeProduct,
            title: "The softer home",
            copy: "Warm neutrals, sculptural pieces and small upgrades that change a room.",
            to: "/shop/category/furniture",
            cta: "Shop home & furniture",
          },
          {
            group: tech,
            product: techProduct,
            title: "Tech, quietly upgraded",
            copy: "The gadgets that earn their place on your desk — and in your day.",
            to: "/shop/category/electronics",
            cta: "Shop electronics",
          },
        ].map((collection) => (
          <Link
            key={collection.title}
            to={collection.to}
            className="group relative flex min-h-[300px] items-end overflow-hidden rounded-[24px] bg-ink p-6 text-cream sm:min-h-[380px]"
          >
            {collection.product?.image && (
              <img
                src={collection.product.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" />
            <div className="relative max-w-sm">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-cream/75">
                {collection.group?.tagline || "The collection"}
              </p>
              <h3 className="mt-2 font-display text-[34px] leading-[1.02] tracking-[-0.02em] sm:text-[42px]">
                {collection.title}
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-cream/75">
                {collection.copy}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-[12px] font-extrabold text-ink transition-colors group-hover:bg-ember group-hover:text-white">
                {collection.cta} <ArrowRight size={12} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PickedForYou({ products, trending, recentlyViewed, wishlist }) {
  const picks = useMemo(() => {
    const affinity = new Set();
    [...recentlyViewed, ...wishlist].forEach((product) => {
      if (product?.category) affinity.add(product.category);
    });

    let matched = [];
    if (affinity.size) {
      matched = products.filter(
        (product) =>
          affinity.has(product.category) &&
          !recentlyViewed.some((item) => item._id === product._id)
      );
    }

    const pool = [...matched, ...trending].filter(
      (product, index, list) =>
        list.findIndex((item) => item._id === product._id) === index
    );
    return pool.slice(0, 10);
  }, [products, trending, recentlyViewed, wishlist]);

  if (!picks.length) return null;

  const hasAffinity = recentlyViewed.length > 0 || wishlist.length > 0;

  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Recommended for you"
          title={hasAffinity ? "Picked from your taste." : "Start with the good stuff."}
          description={
            hasAffinity
              ? "A shortlist shaped by the pieces you viewed and saved."
              : "The most-loved products across the store, chosen to get you started."
          }
          actionLabel="Your wishlist"
          actionTo="/shop/wishlist"
        />
      </Reveal>
      <div className="mt-7">
        <ProductRail products={picks} />
      </div>
    </section>
  );
}

function Campaigns({ featureImages }) {
  if (!featureImages?.length) return null;
  const items = featureImages.slice(0, 3);

  return (
    <section className="container-shell py-14 sm:py-16">
      <Reveal>
        <SectionHeading
          eyebrow="Campaigns"
          title="Stories worth shopping."
          description="Seasonal edits and collabs, curated by the BuyIT team."
        />
      </Reveal>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((feature, index) => (
          <Link
            key={feature._id || index}
            to="/shop/listing?sort=newest"
            className="group relative flex min-h-[220px] items-end overflow-hidden rounded-[22px] bg-sand p-5"
          >
            <img
              src={feature.image}
              alt=""
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
            <div className="relative">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-cream/75">
                Featured campaign
              </p>
              <p className="mt-1 text-[15px] font-extrabold text-cream">
                Explore the edit
              </p>
            </div>
            <span className="absolute right-4 top-4 grid size-8 place-items-center rounded-full bg-cream/90 text-ink transition-transform group-hover:rotate-45">
              <ArrowUpRight size={14} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function MembershipBand() {
  return (
    <section className="container-shell pb-4 pt-6">
      <Reveal className="relative overflow-hidden rounded-[28px] bg-[#f1e9dc] px-6 py-10 sm:px-10 sm:py-12">
        <div className="absolute -right-16 -top-20 size-72 rounded-full bg-ember/15 blur-[60px]" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">
              <span className="h-px w-6 bg-ink/25" /> BuyIT insider
            </p>
            <h2 className="mt-2 max-w-xl font-display text-[36px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[48px]">
              Better finds. Earlier access. <span className="italic text-ember">Always.</span>
            </h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink/65">
              Members get first look at new drops, members-only pricing and
              free delivery on every order over $50.
            </p>
            <Link
              to="/shop/account"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[13px] font-extrabold text-cream transition-colors hover:bg-ember"
            >
              Explore your account <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { icon: Sparkles, title: "First access", copy: "New drops before they sell out." },
              { icon: BadgeCheck, title: "Member pricing", copy: "Quiet discounts, all year." },
              { icon: Truck, title: "Free delivery", copy: "On every order over $50." },
              { icon: Heart, title: "Saved for later", copy: "Keep your shortlist close." },
            ].map((perk) => (
              <div
                key={perk.title}
                className="rounded-2xl border border-ink/8 bg-white/60 p-4 backdrop-blur"
              >
                <perk.icon size={17} className="text-ember" />
                <p className="mt-2.5 text-[13px] font-extrabold text-ink">{perk.title}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-ink/65">{perk.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function HomeLoading() {
  return (
    <div className="container-shell py-16">
      <div className="skeleton-shimmer mb-4 h-10 w-64 rounded-xl" />
      <div className="skeleton-shimmer mb-10 h-4 w-96 max-w-full rounded-full" />
      <ProductGridSkeleton count={8} />
    </div>
  );
}

function ShoppingHome() {
  const dispatch = useDispatch();
  const { productList, isLoading } = useSelector((state) => state.shopProducts);
  const { featureImageList } = useSelector((state) => state.commonFeature);
  const recentlyViewed = useSelector((state) => state.browse.recentlyViewed);
  const wishlist = useSelector((state) => state.wishlist.items);

  useEffect(() => {
    dispatch(
      fetchAllFilterProducts({
        filterParams: {},
        sortParams: "popularity",
      })
    );
    dispatch(getFeatureImages());
  }, [dispatch]);

  const products = useMemo(() => productList || [], [productList]);
  const sections = useMemo(() => derivedSections(products), [products]);
  const topRated = useMemo(
    () =>
      [...products]
        .filter((product) => Number(product.totalStock) > 0)
        .sort((a, b) => (productRating(b) || 0) - (productRating(a) || 0)),
    [products]
  );
  const brands = useMemo(() => uniqueBrands(products), [products]);

  if (isLoading && products.length === 0) return <HomeLoading />;

  return (
    <div>
      <Hero products={products} topRated={topRated} />
      <TrustStrip />
      <CategoryBento products={products} />

      <section className="container-shell pb-14 sm:pb-16">
        <Reveal>
          <SectionHeading
            eyebrow="Trending now"
            title="What everyone’s adding to bag."
            description="The most-viewed, most-saved and most-talked-about pieces this week."
            actionLabel="See all trending"
            actionTo="/shop/listing?sort=popularity"
          />
        </Reveal>
        <div className="mt-7">
          <ProductRail products={sections.trending.slice(0, 12)} />
        </div>
      </section>

      <DealsBand deals={sections.deals} />

      <BestSellers bestSellers={sections.bestSellers} />

      <NewArrivals newArrivals={sections.newArrivals} />

      <BrandTicker brands={brands} />

      <SeasonalCollections products={products} />

      <PickedForYou
        products={products}
        trending={sections.trending}
        recentlyViewed={recentlyViewed}
        wishlist={wishlist}
      />

      <Campaigns featureImages={featureImageList} />

      {recentlyViewed.length > 0 && (
        <section className="container-shell pb-14 sm:pb-16">
          <Reveal>
            <SectionHeading
              eyebrow="Welcome back"
              title="Recently viewed."
              description="Pick up where you left off."
              actionLabel="Clear history"
              actionTo="/shop/account"
            />
          </Reveal>
          <div className="mt-7">
            <ProductRail products={recentlyViewed.slice(0, 8)} />
          </div>
        </section>
      )}

      <MembershipBand />
    </div>
  );
}

export default ShoppingHome;
