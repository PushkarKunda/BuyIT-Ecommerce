import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  BadgePercent,
  Heart,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import CartLine from "@/components/shopping/cart-items";
import EmptyState from "@/components/shopping/empty-state";
import SectionHeading from "@/components/shopping/section-heading";
import ProductRail from "@/components/shopping/product-rail";
import { fetchCartItems } from "@/store/shop/cart-slice";
import {
  removeSavedItem,
  clearCoupon,
  setCoupon,
} from "@/store/shop/commerce-extras-slice";
import {
  FREE_SHIPPING_THRESHOLD,
  cartCount,
  cartSubtotal,
  totalsFor,
  validateCoupon,
} from "@/lib/coupons";
import { formatMoney } from "@/lib/product";

function SavedItem({ item }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <div className="group flex gap-3 rounded-2xl border border-line bg-white p-3">
      <Link
        to={`/shop/product/${item._id}`}
        className="size-[74px] shrink-0 overflow-hidden rounded-xl bg-sand"
      >
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          to={`/shop/product/${item._id}`}
          className="line-clamp-2 text-[12px] font-bold leading-snug text-ink hover:text-ember-dark"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 text-[11px] font-extrabold text-ink">
          {formatMoney(item.salePrice > 0 ? item.salePrice : item.price)}
        </p>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/shop/product/${item._id}`)}
            className="inline-flex items-center gap-1 text-[10.5px] font-bold text-ember hover:underline"
          >
            <ShoppingBag size={11} /> View item
          </button>
          <button
            type="button"
            onClick={() => dispatch(removeSavedItem(item._id))}
            className="ml-auto grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-red-50 hover:text-red-600"
            aria-label={`Remove ${item.title} from saved`}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ShoppingCart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { cartItems, isLoading } = useSelector((state) => state.shopCart);
  const { savedForLater, coupon } = useSelector(
    (state) => state.commerceExtras
  );
  const recentlyViewed = useSelector((state) => state.browse.recentlyViewed);

  const [couponInput, setCouponInput] = useState(coupon?.code || "");
  const [couponError, setCouponError] = useState("");

  useEffect(() => {
    if (user?.id) dispatch(fetchCartItems(user.id));
  }, [dispatch, user?.id]);

  const items = cartItems?.items || [];
  const subtotal = cartSubtotal(items);
  const count = cartCount(items);

  const couponCheck = coupon?.code
    ? validateCoupon(coupon.code, subtotal)
    : null;

  const activeCoupon = couponCheck?.ok ? couponCheck.coupon : null;
  const totals = totalsFor(items, activeCoupon);
  const progress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  function applyCoupon(event) {
    event.preventDefault();
    const result = validateCoupon(couponInput, subtotal);
    if (!result.ok) {
      setCouponError(result.message);
      return;
    }
    dispatch(setCoupon(result.coupon));
    setCouponError("");
    toast.success(`${result.coupon.code} applied`, {
      description: result.coupon.label,
    });
  }

  function removeCoupon() {
    dispatch(clearCoupon());
    setCouponInput("");
    setCouponError("");
  }

  if (!isLoading && items.length === 0 && savedForLater.length === 0) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is waiting"
          description="Nothing here yet. Explore the edit across tech, style, home and more — free delivery unlocks at $50."
          actionLabel="Start shopping"
          actionTo="/shop/listing"
        />
        {recentlyViewed.length > 0 && (
          <div className="mt-14">
            <SectionHeading
              eyebrow="Pick up where you left off"
              title="Recently viewed"
              actionLabel="Shop all"
              actionTo="/shop/listing"
            />
            <div className="mt-6">
              <ProductRail products={recentlyViewed.slice(0, 8)} />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container-shell pb-16 pt-6 sm:pt-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Your bag</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">
            <span className="h-px w-6 bg-ink/25" />
            Shopping bag
          </p>
          <h1 className="mt-2 text-[32px] font-extrabold leading-[1.03] tracking-[-0.055em] text-ink sm:text-[44px]">
            Your bag
          </h1>
          <p className="mt-1.5 text-[12px] font-semibold text-muted-foreground">
            {count} {count === 1 ? "item" : "items"} · {formatMoney(subtotal)}
          </p>
        </div>
        <Link
          to="/shop/listing"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-[11px] font-extrabold text-ink transition-colors hover:border-ink/20 hover:bg-sand"
        >
          Continue shopping <ArrowRight size={13} />
        </Link>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="rounded-[22px] border border-line bg-white">
            <div className="border-b border-line px-4 py-3.5">
              <div className="flex items-center justify-between text-[10.5px] font-semibold">
                <span className="flex items-center gap-1.5 text-ink">
                  <Truck size={13} className="text-ember" />
                  {totals.freeShippingRemaining > 0
                    ? `${formatMoney(
                        totals.freeShippingRemaining
                      )} away from free delivery`
                    : "Free delivery unlocked"}
                </span>
                <span className="text-muted-foreground">
                  {formatMoney(FREE_SHIPPING_THRESHOLD)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-ember transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-line px-4">
              {items.map((item) => (
                <CartLine key={item.productId} cartItem={item} />
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {[
              { icon: Truck, label: "Free delivery over $50" },
              { icon: ShieldCheck, label: "Secure checkout" },
              { icon: Package, label: "30-day easy returns" },
            ].map((perk) => (
              <div
                key={perk.label}
                className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-[10.5px] font-semibold text-muted-foreground"
              >
                <perk.icon size={14} className="text-ember" /> {perk.label}
              </div>
            ))}
          </div>

          {savedForLater.length > 0 && (
            <section className="mt-10">
              <div className="mb-3 flex items-center gap-2">
                <Heart size={15} className="text-ember" />
                <h2 className="text-[18px] font-extrabold tracking-[-0.03em] text-ink">
                  Saved for later
                </h2>
                <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {savedForLater.length}
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {savedForLater.map((item) => (
                  <SavedItem key={item._id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[160px] lg:self-start">
          <div className="rounded-[22px] border border-line bg-white p-5">
            <h2 className="text-[15px] font-extrabold tracking-[-0.03em] text-ink">
              Order summary
            </h2>

            <div className="mt-4 space-y-2.5 text-[11.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </span>
                <span className="font-bold text-ink">
                  {formatMoney(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-success">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <BadgePercent size={13} /> Coupon {activeCoupon?.code}
                  </span>
                  <span className="font-bold">−{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-bold text-ink">
                  {totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}
                </span>
              </div>
              {totals.shipping === 0 && subtotal > 0 && (
                <p className="text-right text-[10px] font-semibold text-success">
                  Standard delivery included
                </p>
              )}
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  Total
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  Taxes included
                </p>
              </div>
              <span className="text-[26px] font-extrabold tracking-[-0.05em] text-ink">
                {formatMoney(totals.total)}
              </span>
            </div>

            {totals.savings > 0 && (
              <p className="mt-2 rounded-lg bg-success/8 px-3 py-2 text-center text-[10.5px] font-bold text-success">
                You’re saving {formatMoney(totals.savings)} on this order
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate("/shop/checkout")}
              disabled={items.length === 0}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ember text-[13px] font-extrabold text-white shadow-glow transition-colors hover:bg-ember-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Secure checkout <ArrowRight size={15} />
            </button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[9.5px] font-semibold text-muted-foreground">
              <ShieldCheck size={11} className="text-success" /> Encrypted
              payment · Cash on delivery
            </p>

            <div className="mt-5 border-t border-line pt-4">
              <div className="flex items-center gap-1.5">
                <Tag size={13} className="text-ember" />
                <p className="text-[11px] font-extrabold text-ink">
                  Have a code?
                </p>
              </div>

              {activeCoupon ? (
                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-success/20 bg-success/8 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <BadgePercent size={14} className="text-success" />
                    <div>
                      <p className="text-[11px] font-extrabold text-ink">
                        {activeCoupon.code}
                      </p>
                      <p className="text-[9.5px] font-semibold text-muted-foreground">
                        {activeCoupon.label}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-white hover:text-ember"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <form onSubmit={applyCoupon} className="mt-2.5">
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(event) => {
                        setCouponInput(event.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      placeholder="e.g. BUYIT10"
                      aria-label="Coupon code"
                      className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-cream px-3 text-[11px] font-bold uppercase tracking-wide text-ink outline-none placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:border-ink/25"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 rounded-lg bg-ink px-3.5 text-[10.5px] font-extrabold text-cream transition-colors hover:bg-ember"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="mt-1.5 text-[10px] font-semibold text-red-600">
                      {couponError}
                    </p>
                  )}
                  {couponCheck && !couponCheck.ok && !couponError && (
                    <p className="mt-1.5 text-[10px] font-semibold text-ember-dark">
                      {couponCheck.message}
                    </p>
                  )}
                  <p className="mt-2 text-[9.5px] text-muted-foreground">
                    Try <button type="button" onClick={() => setCouponInput("BUYIT10")} className="font-bold text-ember hover:underline">BUYIT10</button> for 10% off.
                  </p>
                </form>
              )}
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-line bg-cream/60 p-3.5">
            <Sparkles size={15} className="mt-0.5 shrink-0 text-ember" />
            <p className="text-[10.5px] leading-relaxed text-muted-foreground">
              <span className="font-bold text-ink">BuyIT promise.</span> Every
              order is quality-checked, packed with care and covered by our
              30-day returns policy.
            </p>
          </div>
        </aside>
      </div>

      {recentlyViewed.length > 0 && (
        <section className="mt-14">
          <SectionHeading
            eyebrow="Still deciding?"
            title="Recently viewed"
            actionLabel="Shop all"
            actionTo="/shop/listing"
          />
          <div className="mt-6">
            <ProductRail products={recentlyViewed.slice(0, 8)} />
          </div>
        </section>
      )}
    </div>
  );
}

export default ShoppingCart;
