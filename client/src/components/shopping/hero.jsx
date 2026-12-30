import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Sparkles, Star } from "lucide-react";
import {
  effectivePrice,
  formatMoney,
  productRating,
  productReviewCount,
} from "@/lib/product";
import { CATEGORY_GROUPS, groupForCategory } from "@/lib/catalog";
import CategoryIcon from "./category-icon";

function pickForGroup(products, slug) {
  return (
    products
      .filter((product) => groupForCategory(product.category)?.slug === slug)
      .sort(
        (a, b) =>
          (productRating(b) || 0) * 100 + productReviewCount(b) -
          ((productRating(a) || 0) * 100 + productReviewCount(a))
      )[0]
  );
}

function HeroProduct({ product, className, featured = false, wide = false }) {
  if (!product) return null;
  return (
    <Link
      to={`/shop/product/${product._id}`}
      className={`group relative flex ${wide ? "flex-row-reverse items-center" : "flex-col"} overflow-hidden rounded-[22px] border border-ink/5 bg-white shadow-soft transition-shadow duration-300 hover:shadow-lift ${className}`}
    >
      <div className={wide ? "h-full w-2/5 shrink-0 p-2" : "min-h-0 flex-1 p-3"}>
        <img
          src={product.image}
          alt=""
          className="h-full w-full object-contain transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
          loading="eager"
        />
      </div>
      <div className={`flex min-w-0 items-end justify-between gap-2 px-4 ${wide ? "flex-1" : "pb-3.5"}`}>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold text-ink">
            {product.title}
          </p>
          <p className="text-[14px] font-extrabold text-ink">
            {formatMoney(effectivePrice(product))}
          </p>
        </div>
        <span className="hidden size-7 shrink-0 place-items-center rounded-full bg-sand text-ink transition-colors group-hover:bg-ember group-hover:text-white sm:grid">
          <ArrowUpRight size={14} />
        </span>
      </div>
      {featured && (
        <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-cream">
          Editor’s pick
        </span>
      )}
    </Link>
  );
}

function Hero({ products = [], topRated = [] }) {
  const tech = pickForGroup(products, "electronics") || topRated[0];
  const fashion = pickForGroup(products, "fashion") || topRated[1];
  const home = pickForGroup(products, "home-kitchen") || topRated[2];
  const beauty = pickForGroup(products, "beauty") || topRated[3];

  return (
    <section className="relative overflow-hidden border-b border-line bg-[#f4efe7]">
      <div className="absolute inset-0 bg-grain opacity-50" />
      <div className="absolute -right-24 -top-32 size-[520px] rounded-full bg-[#ffe0d2]/60 blur-[90px]" />
      <div className="absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[#e8dfcd]/80 blur-[80px]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-0 select-none font-display text-[26vw] leading-none text-ink/[0.035]"
      >
        buyit
      </div>

      <div className="container-shell relative py-9 sm:py-12 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[0.98fr_1.02fr] lg:gap-14">
          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-3 py-1.5 backdrop-blur">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-ember" />
              </span>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink/70">
                New season · The 2026 edit
              </span>
            </div>

            <h1 className="mt-5 font-display text-[clamp(3.25rem,2rem+5vw,6rem)] font-medium leading-[0.92] tracking-[-0.04em] text-ink">
              <span className="block animate-fade-up">Everything</span>
              <span className="block animate-fade-up [animation-delay:90ms]">
                you love.
              </span>
              <span className="block animate-fade-up italic text-ember [animation-delay:180ms]">
                One place.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-[14px] leading-relaxed text-ink/60 sm:text-[14.5px]">
              Ten departments, hundreds of considered finds. From the tech you
              rely on to the pieces that make a house feel like yours.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link
                to="/shop/listing?sort=newest"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-extrabold text-cream shadow-[0_14px_30px_-14px_rgba(11,13,15,0.7)] transition-all hover:bg-ember"
              >
                Shop new arrivals
                <span className="grid size-5 place-items-center rounded-full bg-cream/15 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight size={12} />
                </span>
              </Link>
              <Link
                to="/shop/category/electronics"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 bg-white/50 px-5 text-[13px] font-extrabold text-ink backdrop-blur transition-colors hover:bg-white"
              >
                Explore departments
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-3.5 gap-y-3 sm:gap-x-6">
              <div>
                <p className="text-[18px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                  10
                </p>
                <p className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.04em] text-ink/65">
                  Departments
                </p>
              </div>
              <span className="h-7 w-px bg-ink/10" />
              <div>
                <p className="text-[18px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                  60+
                </p>
                <p className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.04em] text-ink/65">
                  Trusted brands
                </p>
              </div>
              <span className="h-7 w-px bg-ink/10" />
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-gold/15">
                  <Star size={14} className="fill-gold text-gold" />
                </span>
                <div>
                  <p className="text-[18px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                    4.8
                  </p>
                  <p className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.04em] text-ink/65">
                    Shopper rating
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[520px] lg:max-w-none">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <HeroProduct
                product={tech}
                featured
                className="col-span-1 row-span-2 h-[300px] sm:h-[380px] lg:h-[430px]"
              />
              <HeroProduct product={fashion} className="h-[145px] sm:h-[184px] lg:h-[208px]" />
              <HeroProduct product={home} className="h-[145px] sm:h-[184px] lg:h-[208px]" />
            </div>

            <div className="mt-2.5 grid grid-cols-[1.2fr_1fr] gap-2.5 sm:gap-3">
              <HeroProduct
                product={beauty}
                wide
                className="h-[92px] sm:h-[110px]"
              />
              <Link
                to="/shop/listing?sort=discount"
                className="group relative flex h-[92px] flex-col justify-between overflow-hidden rounded-[22px] bg-ink p-4 text-cream sm:h-[110px]"
              >
                <div className="absolute -right-6 -top-8 size-24 rounded-full bg-ember/40 blur-2xl transition-transform duration-500 group-hover:scale-125" />
                <Sparkles size={16} className="relative text-gold" />
                <div className="relative">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cream/75">
                    Season sale
                  </p>
                  <p className="mt-0.5 text-[18px] font-extrabold leading-none tracking-[-0.04em]">
                    Up to 40% off
                  </p>
                </div>
              </Link>
            </div>

            <div className="absolute -left-3 top-1/2 hidden -translate-y-1/2 -rotate-6 rounded-full bg-ember px-3.5 py-3 text-center text-white shadow-[0_18px_40px_-18px_rgba(255,90,42,0.8)] sm:block lg:-left-5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                Curated
              </p>
              <p className="text-[12px] font-extrabold leading-tight">
                For
                <br />
                every
                <br />
                room
              </p>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-3 py-2 backdrop-blur sm:w-fit">
              <span className="flex -space-x-1.5">
                {[
                  "bg-[#dfd2bd]",
                  "bg-[#c7d4c0]",
                  "bg-[#e8b7a5]",
                  "bg-[#b8c8de]",
                ].map((color, index) => (
                  <span
                    key={index}
                    className={`size-5 rounded-full border-2 border-white ${color}`}
                  />
                ))}
              </span>
              <p className="text-[12px] font-semibold text-ink/60">
                Joined by <span className="font-extrabold text-ink">120k+</span>{" "}
                shoppers this month
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5 sm:mt-10">
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/65">
            Trending searches
          </span>
          {CATEGORY_GROUPS.slice(0, 6).map((group) => (
            <Link
              key={group.slug}
              to={`/shop/category/${group.slug}`}
              className="group inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/55 px-3 py-1.5 text-[12px] font-bold text-ink/65 backdrop-blur transition-colors hover:border-ink/20 hover:bg-white hover:text-ink"
            >
              <CategoryIcon
                slug={group.slug}
                size={11}
                className="text-ink/65 group-hover:text-ember"
              />
              {group.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
