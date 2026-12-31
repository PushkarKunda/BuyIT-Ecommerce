import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import Address from "@/components/shopping/address";
import CartLine from "@/components/shopping/cart-items";
import EmptyState from "@/components/shopping/empty-state";
import { cn } from "@/lib/utils";
import { createCodOrder, createNewOrder } from "@/store/shop/order-slice";
import { fetchCartItems } from "@/store/shop/cart-slice";
import {
  clearCoupon,
  setCoupon,
} from "@/store/shop/commerce-extras-slice";
import {
  cartCount,
  cartSubtotal,
  totalsFor,
  validateCoupon,
} from "@/lib/coupons";
import { formatMoney } from "@/lib/product";

function Step({ index, label, active, complete }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "grid size-7 place-items-center rounded-full text-[14px] font-bold",
          complete
            ? "bg-success text-white"
            : active
            ? "bg-ink text-white"
            : "border border-line bg-white text-muted-foreground"
        )}
      >
        {complete ? <Check size={12} /> : index}
      </span>
      <span
        className={cn(
          "text-[14px] font-bold",
          active || complete ? "text-ink" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </div>
  );
}

function SummaryLine({ item }) {
  const unit = item.salePrice > 0 ? item.salePrice : item.price;
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-12 shrink-0 rounded-lg bg-mist">
        <img
          src={item.image}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-ink text-[13px] font-bold text-white">
          {item.quantity}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-ink">{item.title}</p>
        <p className="text-[14px] text-muted-foreground">
          {formatMoney(unit)} each
        </p>
      </div>
      <span className="text-[14px] font-bold text-ink">
        {formatMoney(unit * Number(item.quantity || 1))}
      </span>
    </div>
  );
}

function ShoppingCheckout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, isLoading } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  const { addressList } = useSelector((state) => state.shopAddress);
  const { coupon } = useSelector((state) => state.commerceExtras);
  const { approvalURL, isLoading: placing } = useSelector((state) => state.shopOrder);

  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [couponInput, setCouponInput] = useState(coupon?.code || "");
  const [couponError, setCouponError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user?.id) dispatch(fetchCartItems(user.id));
  }, [dispatch, user?.id]);

  useEffect(() => {
    if (approvalURL) {
      window.location.href = approvalURL;
    }
  }, [approvalURL]);

  const items = cartItems?.items || [];
  const subtotal = cartSubtotal(items);
  const count = cartCount(items);

  const selectedStillExists = addressList.some(
    (address) => address._id === currentSelectedAddress?._id
  );
  const effectiveAddress = selectedStillExists
    ? currentSelectedAddress
    : addressList[0] || null;

  const couponCheck = coupon?.code
    ? validateCoupon(coupon.code, subtotal)
    : null;

  const activeCoupon = couponCheck?.ok ? couponCheck.coupon : null;
  const totals = totalsFor(items, activeCoupon);

  function applyCoupon(event) {
    event.preventDefault();
    const result = validateCoupon(couponInput, subtotal);
    if (!result.ok) {
      setCouponError(result.message);
      return;
    }
    dispatch(setCoupon(result.coupon));
    setCouponError("");
  }

  function removeCoupon() {
    dispatch(clearCoupon());
    setCouponInput("");
    setCouponError("");
  }

  function handlePlaceOrder() {
    if (!items.length) {
      toast.error("Your bag is empty");
      return;
    }
    if (!effectiveAddress) {
      toast.error("Please add or select a delivery address");
      return;
    }
    if (paymentMethod !== "cod" && paymentMethod !== "stripe") {
      toast.error("Please choose an available payment method");
      return;
    }

    const isStripe = paymentMethod === "stripe";
    const orderData = {
      userId: user?.id,
      cartId: cartItems?._id,
      cartItems: items.map((item) => ({
        productId: item.productId,
        title: item.title,
        image: item.image,
        price: item.salePrice > 0 ? item.salePrice : item.price,
        quantity: item.quantity,
      })),
      addressInfo: {
        addressId: effectiveAddress?._id,
        address: effectiveAddress?.address,
        city: effectiveAddress?.city,
        pincode: effectiveAddress?.pincode,
        phone: effectiveAddress?.phone,
        notes: effectiveAddress?.notes,
      },
      orderStatus: isStripe ? "pending" : "confirmed",
      paymentMethod,
      paymentStatus: "pending",
      totalAmount: totals.total,
      orderDate: new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    };

    if (isStripe) {
      dispatch(createNewOrder(orderData)).then((data) => {
        if (!data?.payload?.success) {
          toast.error(
            data?.payload?.message || "Could not start card checkout. Try again."
          );
        }
      });
      return;
    }

    dispatch(createCodOrder(orderData)).then((data) => {
      if (data?.payload?.success) {
        setPlacedOrder({
          orderId: data.payload.orderId,
          total: data.payload?.data?.totalAmount ?? totals.total,
          count,
        });
        dispatch(clearCoupon());
        dispatch(fetchCartItems(user?.id));
        toast.success("Order placed successfully", {
          description: "You can follow it from your account.",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.error(
          data?.payload?.message || "Could not place your order. Try again."
        );
      }
    });
  }

  if (placedOrder) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-line bg-white">
          <div className="relative overflow-hidden bg-ink px-6 py-10 text-center text-white">
            <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-success text-white">
              <Check size={30} strokeWidth={2.5} />
            </span>
            <h1 className="relative mt-5 text-[30px] font-bold sm:text-[38px]">
              Order confirmed
            </h1>
            <p className="relative mt-2 text-[15px] text-white/65">
              Thank you, {user?.userName || "friend"}. We’ve received
              your order.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Order total", value: formatMoney(placedOrder.total) },
                { label: "Items", value: placedOrder.count },
                { label: "Payment", value: "Cash on delivery" },
              ].map((entry) => (
                <div
                  key={entry.label}
                  className="rounded-xl border border-line bg-mist p-3 text-center"
                >
                  <p className="text-[14px] font-bold text-muted-foreground">
                    {entry.label}
                  </p>
                  <p className="mt-1 text-[15px] font-bold text-ink">
                    {entry.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-line bg-white p-3">
              <p className="text-[14px] font-bold text-muted-foreground">
                Order number
              </p>
              <p className="mt-1 break-all text-[14px] font-bold text-ink">
                {placedOrder.orderId}
              </p>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[14px] leading-relaxed text-muted-foreground">
              <Truck size={15} className="mt-0.5 shrink-0 text-ember-dark" />
              You can follow this order from your account.
            </p>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate("/shop/account?tab=orders")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-ink text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
              >
                <Package size={15} /> View my orders
              </button>
              <button
                type="button"
                onClick={() => navigate("/shop/listing")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white text-[14px] font-bold text-ink transition-colors hover:bg-mist"
              >
                Continue shopping <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoading && items.length === 0) {
    return (
      <div className="container-shell py-12 sm:py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Add a few pieces to your bag and come back. Free delivery unlocks at $50."
          actionLabel="Start shopping"
          actionTo="/shop/listing"
        />
      </div>
    );
  }

  return (
    <div className="container-shell pb-16 pt-6 sm:pt-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        <Link to="/shop/cart" className="inline-flex items-center gap-1 hover:text-ink">
          <ArrowLeft size={11} /> Back to bag
        </Link>
        <span>/</span>
        <span className="text-ink">Checkout</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-2 text-[32px] font-bold leading-[1.03] text-ink sm:text-[44px]">
            Checkout
          </h1>
          <p className="mt-1.5 text-[14px] font-semibold text-muted-foreground">
            {count} {count === 1 ? "item" : "items"} · {formatMoney(totals.total)}{" "}
            total
          </p>
        </div>
        <div className="flex items-center gap-5 rounded-lg border border-line bg-white px-4 py-2.5">
          <Step index={1} label="Bag" complete />
          <ChevronRight size={12} className="text-muted-foreground/50" />
          <Step index={2} label="Delivery" active />
          <ChevronRight size={12} className="text-muted-foreground/50" />
          <Step index={3} label="Payment" />
        </div>
      </div>

      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          {/* Delivery */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
                1
              </span>
              <h2 className="text-[17px] font-bold text-ink">
                Delivery address
              </h2>
            </div>
            <Address
              selectedId={effectiveAddress}
              setCurrentSelectedAddress={setCurrentSelectedAddress}
            />
          </section>

          {/* Payment */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
                2
              </span>
              <h2 className="text-[17px] font-bold text-ink">
                Payment method
              </h2>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors",
                  paymentMethod === "cod"
                    ? "border-ink"
                    : "border-line hover:border-ink/20"
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-success/10 text-success">
                  <Banknote size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-bold text-ink">
                    Cash on delivery
                    <span className="rounded-lg bg-success/10 px-2 py-0.5 text-[13px] font-bold text-success">
                      Recommended
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[14px] leading-relaxed text-muted-foreground">
                    Pay in cash when your parcel arrives. No card details needed.
                  </span>
                </span>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-2",
                    paymentMethod === "cod"
                      ? "border-ink bg-ink text-white"
                      : "border-line"
                  )}
                >
                  {paymentMethod === "cod" && <Check size={10} />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("stripe")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors",
                  paymentMethod === "stripe"
                    ? "border-ink"
                    : "border-line hover:border-ink/20"
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink/5 text-ink">
                  <CreditCard size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[15px] font-bold text-ink">
                    Card (Stripe)
                    <span className="rounded-lg bg-mist px-2 py-0.5 text-[13px] font-bold text-muted-foreground">
                      Instant
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[14px] leading-relaxed text-muted-foreground">
                    Pay securely with debit or credit card via Stripe Hosted Checkout.
                  </span>
                </span>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border-2",
                    paymentMethod === "stripe"
                      ? "border-ink bg-ink text-white"
                      : "border-line"
                  )}
                >
                  {paymentMethod === "stripe" && <Check size={10} />}
                </span>
              </button>
            </div>
          </section>

          {/* Review items */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
                3
              </span>
              <h2 className="text-[17px] font-bold text-ink">
                Review your items
              </h2>
              <Link
                to="/shop/cart"
                className="ml-auto text-[14px] font-semibold text-muted-foreground hover:text-ember-dark"
              >
                Edit bag
              </Link>
            </div>
            <div className="divide-y divide-line rounded-2xl border border-line bg-white px-4">
              {items.map((item) => (
                <CartLine key={item.productId} cartItem={item} compact />
              ))}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[160px] lg:self-start">
          <div className="rounded-lg border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-ink">
                Order summary
              </h2>
              {totals.freeShippingRemaining === 0 && subtotal > 0 && (
                <span className="rounded-lg bg-success/10 px-2 py-0.5 text-[13px] font-bold text-success">
                  Free delivery
                </span>
              )}
            </div>

            <div className="mt-4 max-h-[240px] space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <SummaryLine key={item.productId} item={item} />
              ))}
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(event) => {
                    setCouponInput(event.target.value.toUpperCase());
                    setCouponError("");
                  }}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-mist px-3 text-[14px] font-semibold uppercase tracking-wide text-ink outline-none placeholder:font-semibold placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground/70 focus:border-ink/25"
                />
                {activeCoupon ? (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-line px-3 text-[14px] font-semibold text-muted-foreground hover:text-ember-dark"
                  >
                    <X size={11} /> Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="h-9 shrink-0 rounded-lg bg-ink px-3.5 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
                  >
                    Apply
                  </button>
                )}
              </div>
              {couponError && (
                <p className="mt-1.5 text-[14px] font-semibold text-red-600">
                  {couponError}
                </p>
              )}
              {activeCoupon && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[14px] font-semibold text-success">
                  <BadgePercent size={11} /> {activeCoupon.code} —{" "}
                  {activeCoupon.label}
                </p>
              )}
              {couponCheck && !couponCheck.ok && !couponError && (
                <p className="mt-1.5 text-[14px] font-semibold text-ember-dark">
                  {couponCheck.message}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-[14px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Subtotal ({count} {count === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold text-ink">
                  {formatMoney(totals.subtotal)}
                </span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Coupon discount</span>
                  <span className="font-semibold">−{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-semibold text-ink">
                  {totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}
                </span>
              </div>
              {totals.freeShippingRemaining > 0 && (
                <p className="rounded-lg bg-mist px-2.5 py-1.5 text-[14px] font-semibold text-muted-foreground">
                  Add {formatMoney(totals.freeShippingRemaining)} more for free
                  delivery.
                </p>
              )}
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="text-[14px] font-semibold text-muted-foreground">
                  Total
                </p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">
                  {paymentMethod === "stripe" ? "Pay by card (Stripe)" : "Pay on delivery"}
                </p>
              </div>
              <span className="text-[26px] font-bold text-ink">
                {formatMoney(totals.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placing || items.length === 0}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ember text-[15px] font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {placing ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Placing order…
                </>
              ) : (
                <>
                  Place order · {formatMoney(totals.total)}
                  <ArrowRight size={15} />
                </>
              )}
            </button>

            {!effectiveAddress && (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[14px] font-semibold text-ember-dark">
                <MapPin size={11} /> Add a delivery address to continue
              </p>
            )}

          </div>

        </aside>
      </div>
    </div>
  );
}

export default ShoppingCheckout;
