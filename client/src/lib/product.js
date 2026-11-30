import { categoryLabel, groupForCategory } from "./catalog";

export function formatMoney(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function effectivePrice(product) {
  const sale = Number(product?.salePrice);
  const base = Number(product?.price);
  if (Number.isFinite(sale) && sale > 0 && sale < base) return sale;
  return Number.isFinite(base) ? base : 0;
}

export function compareAtPrice(product) {
  const base = Number(product?.price);
  const sale = Number(product?.salePrice);
  if (Number.isFinite(base) && Number.isFinite(sale) && sale > 0 && sale < base)
    return base;
  return null;
}

export function discountPercent(product) {
  const base = Number(product?.price);
  const sale = effectivePrice(product);
  if (!base || sale >= base) return 0;
  return Math.round(((base - sale) / base) * 100);
}

export function productRating(product) {
  const rating = Number(product?.rating);
  return Number.isFinite(rating) && rating > 0 ? rating : null;
}

export function productReviewCount(product) {
  const count = Number(product?.reviewCount);
  if (Number.isFinite(count) && count > 0) return count;
  if (Array.isArray(product?.reviews) && product.reviews.length)
    return product.reviews.length;
  return 0;
}

export function isOutOfStock(product) {
  return Number(product?.totalStock) <= 0;
}

export function isLowStock(product) {
  const stock = Number(product?.totalStock);
  return stock > 0 && stock <= 10;
}

export function productGallery(product) {
  if (!product) return [];
  const gallery = [
    product.image,
    ...(Array.isArray(product.images) ? product.images : []),
  ]
    .filter(Boolean)
    .filter((image, index, list) => list.indexOf(image) === index);
  return gallery.length ? gallery : [product.image].filter(Boolean);
}

export function productBreadcrumb(product) {
  const group = groupForCategory(product?.category);
  return [
    { label: "Home", to: "/shop/home" },
    { label: group?.label || categoryLabel(product?.category), to: group ? `/shop/category/${group.slug}` : "/shop/listing" },
    { label: product?.title || "Product", to: null },
  ];
}

export function deliveryDate(days = 3) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function deliveryWindow(product) {
  if (isOutOfStock(product)) return "Restocking soon";
  return `${deliveryDate(2)} – ${deliveryDate(5)}`;
}

export function stockMessage(product) {
  if (isOutOfStock(product)) return "Currently sold out";
  if (isLowStock(product)) return `Only ${product.totalStock} left — order soon`;
  return "In stock · ready to ship";
}

export function productBadges(product) {
  const badges = [];
  const discount = discountPercent(product);
  if (discount >= 15) badges.push({ label: `-${discount}%`, tone: "sale" });
  if (Number(product?.rating) >= 4.7) badges.push({ label: "Top rated", tone: "dark" });
  if (isLowStock(product)) badges.push({ label: "Low stock", tone: "warm" });
  if (isOutOfStock(product)) badges.push({ label: "Sold out", tone: "muted" });
  return badges;
}

export function productSummary(product, max = 150) {
  const text = String(product?.description || "").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export function categoryOf(product) {
  return product?.category || "general";
}

export function estimatedSavings(product) {
  const compare = compareAtPrice(product);
  if (!compare) return 0;
  return compare - effectivePrice(product);
}

export function buildDeliveryCopy() {
  return "Free delivery on orders over $50 · 30-day returns";
}

export function sortProductsForRail(products = []) {
  return [...products].sort((a, b) => {
    const scoreA = (productRating(a) || 0) * 10 + productReviewCount(a);
    const scoreB = (productRating(b) || 0) * 10 + productReviewCount(b);
    return scoreB - scoreA;
  });
}

export function uniqueBrands(products = []) {
  return [...new Set(products.map((product) => product.brand).filter(Boolean))];
}

export function derivedSections(products = []) {
  const inStock = products.filter((product) => !isOutOfStock(product));
  const trending = sortProductsForRail(
    inStock.filter((product) => productRating(product) >= 4)
  );
  const bestSellers = [...inStock].sort(
    (a, b) =>
      productReviewCount(b) * (productRating(b) || 1) -
      productReviewCount(a) * (productRating(a) || 1)
  );
  const newArrivals = [...inStock].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  const deals = [...inStock]
    .filter((product) => discountPercent(product) > 0)
    .sort((a, b) => discountPercent(b) - discountPercent(a));
  return { trending, bestSellers, newArrivals, deals };
}
