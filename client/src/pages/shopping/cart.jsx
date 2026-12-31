import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  BadgePercent,
  Heart,
  ShieldCheck,
  ShoppingBag,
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
        className="size-[74px] shrink-0 overflow-hidden rounded-xl bg-mist"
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
          className="line-clamp-2 text-[14px] font-semibold leading-snug text-ink hover:text-ember-dark"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 text-[14px] font-bold text-ink">
          {formatMoney(item.salePrice > 0 ? item.salePrice : item.price)}
        </p>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/shop/product/${item._id}`)}
            className="inline-flex items-center gap-1 text-[14px] font-semibold text-ember-dark hover:underline"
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
          title="Your bag is empty"
          description="Delivery is free when you spend $50 or more."
          actionLabel="Start shopping"
          actionTo="/shop/listing"
        />
        {recentlyViewed.length > 2 && (
          <div className="mt-14">
            <SectionHeading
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
      <nav className="mb-4 flex items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Your bag</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mt-2 text-[32px] font-bold leading-[1.03] text-ink sm:text-[44px]">
            Your bag
          </h1>
          <p className="mt-1.5 text-[14px] font-semibold text-muted-foreground">
            {count} {count === 1 ? "item" : "items"} · {formatMoney(subtotal)}
          </p>
        </div>
        <Link
          to="/shop/listing"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[14px] font-bold text-ink transition-colors hover:border-ink/20 hover:bg-mist"
        >
          Continue shopping <ArrowRight size={13} />
        </Link>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="rounded-lg border border-line bg-white">
            <div className="border-b border-line px-4 py-3.5">
              <div className="flex items-center justify-between text-[14px] font-semibold">
                <span className="flex items-center gap-1.5 text-ink">
                  <Truck size={13} className="text-ember-dark" />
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
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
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


          {savedForLater.length > 0 && (
            <section className="mt-10">
              <div className="mb-3 flex items-center gap-2">
                <Heart size={15} className="text-ember-dark" />
                <h2 className="text-[18px] font-bold text-ink">
                  Saved for later
                </h2>
                <span className="rounded-lg bg-mist px-2 py-0.5 text-[14px] font-semibold text-muted-foreground">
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
          <div className="rounded-lg border border-line bg-white p-5">
            <h2 className="text-[16px] font-bold text-ink">
              Order summary
            </h2>

            <div className="mt-4 space-y-2.5 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold text-ink">
                  {formatMoney(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-success">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <BadgePercent size={13} /> Coupon {activeCoupon?.code}
                  </span>
                  <span className="font-semibold">−{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-semibold text-ink">
                  {totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}
                </span>
              </div>
              {totals.shipping === 0 && subtotal > 0 && (
                <p className="text-right text-[14px] font-semibold text-success">
                  Standard delivery included
                </p>
              )}
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="text-[14px] font-semibold text-muted-foreground">
                  Total
                </p>
              </div>
              <span className="text-[26px] font-bold text-ink">
                {formatMoney(totals.total)}
              </span>
            </div>

            {totals.savings > 0 && (
              <p className="mt-2 rounded-lg bg-success/8 px-3 py-2 text-center text-[14px] font-semibold text-success">
                You’re saving {formatMoney(totals.savings)} on this order
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate("/shop/checkout")}
              disabled={items.length === 0}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ember text-[15px] font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Go to checkout <ArrowRight size={15} />
            </button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
              <ShieldCheck size={11} className="text-success" /> Pay cash on delivery
            </p>

            <div className="mt-5 border-t border-line pt-4">
              <div className="flex items-center gap-1.5">
                <Tag size={13} className="text-ember-dark" />
                <p className="text-[14px] font-bold text-ink">
                  Have a code?
                </p>
              </div>

              {activeCoupon ? (
                <div className="mt-2.5 flex items-center justify-between rounded-xl border border-success/20 bg-success/8 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <BadgePercent size={14} className="text-success" />
                    <div>
                      <p className="text-[14px] font-bold text-ink">
                        {activeCoupon.code}
                      </p>
                      <p className="text-[14px] font-semibold text-muted-foreground">
                        {activeCoupon.label}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-white hover:text-ember-dark"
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
                      className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-mist px-3 text-[14px] font-semibold uppercase tracking-wide text-ink outline-none placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:border-ink/25"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 rounded-lg bg-ink px-3.5 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="mt-1.5 text-[14px] font-semibold text-red-600">
                      {couponError}
                    </p>
                  )}
                  {couponCheck && !couponCheck.ok && !couponError && (
                    <p className="mt-1.5 text-[14px] font-semibold text-ember-dark">
                      {couponCheck.message}
                    </p>
                  )}
                  <p className="mt-2 text-[14px] text-muted-foreground">
                    Try <button type="button" onClick={() => setCouponInput("BUYIT10")} className="font-semibold text-ember-dark hover:underline">BUYIT10</button> for 10% off.
                  </p>
                </form>
              )}
            </div>
          </div>

        </aside>
      </div>

      {recentlyViewed.length > 2 && (
        <section className="mt-14">
          <SectionHeading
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
