import { effectivePrice } from "./product";

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING = 4.99;

const COUPONS = {
  BUYIT10: {
    code: "BUYIT10",
    type: "percent",
    value: 10,
    maxDiscount: 25,
    label: "10% off your order",
  },
  WELCOME15: {
    code: "WELCOME15",
    type: "percent",
    value: 15,
    maxDiscount: 40,
    minSubtotal: 60,
    label: "15% off orders over $60",
  },
  FREESHIP: {
    code: "FREESHIP",
    type: "shipping",
    value: 0,
    label: "Free standard delivery",
  },
};

export function cartSubtotal(items = []) {
  return items.reduce(
    (sum, item) => sum + effectivePrice(item) * Number(item.quantity || 1),
    0
  );
}

export function cartCount(items = []) {
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

export function validateCoupon(input, subtotal) {
  const code = String(input || "").trim().toUpperCase();
  const coupon = COUPONS[code];
  if (!coupon) {
    return { ok: false, message: "That code isn’t valid. Try BUYIT10." };
  }
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      message: `Add $${(coupon.minSubtotal - subtotal).toFixed(
        2
      )} more to unlock ${code}.`,
    };
  }
  return { ok: true, coupon };
}

export function totalsFor(items = [], coupon = null) {
  const subtotal = cartSubtotal(items);
  let discount = 0;
  let shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING;

  if (coupon?.type === "percent") {
    discount = Math.min(
      (subtotal * coupon.value) / 100,
      coupon.maxDiscount || Infinity
    );
  }
  if (coupon?.type === "shipping") {
    shipping = 0;
  }

  const total = Math.max(0, subtotal - discount + shipping);
  return {
    subtotal,
    discount: Number(discount.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    total: Number(total.toFixed(2)),
    savings: Number((discount + (shipping === 0 && subtotal > 0 ? STANDARD_SHIPPING : 0)).toFixed(2)),
    freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
  };
}
