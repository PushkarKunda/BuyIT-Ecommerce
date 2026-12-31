import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  brandLabel,
  categoryLabel,
  SIZE_GUIDE,
  variantTypeForCategory,
} from "@/lib/catalog";
import {
  compareAtPrice,
  deliveryWindow,
  discountPercent,
  effectivePrice,
  formatMoney,
  isOutOfStock,
  productBadges,
  productBreadcrumb,
  productGallery,
  productRating,
  productReviewCount,
  productSummary,
  stockMessage,
} from "@/lib/product";
import {
  fetchProductDetails,
  fetchRelatedProducts,
} from "@/store/shop/products-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { toggleWishlist } from "@/store/shop/wishlist-slice";
import { addRecentlyViewed } from "@/store/shop/browse-slice";
import ProductRail from "@/components/shopping/product-rail";
import ProductCard from "@/components/shopping/product-card";
import RatingStars from "@/components/shopping/rating-stars";
import Price from "@/components/shopping/price";
import EmptyState from "@/components/shopping/empty-state";

function formatReviewDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ProductSkeleton() {
  return (
    <div className="container-shell py-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="skeleton-shimmer aspect-square w-full rounded-lg" />
          <div className="mt-3 grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="skeleton-shimmer aspect-square rounded-xl"
              />
            ))}
          </div>
        </div>
        <div className="space-y-4 pt-2">
          <div className="skeleton-shimmer h-3 w-24 rounded-full" />
          <div className="skeleton-shimmer h-9 w-4/5 rounded-xl" />
          <div className="skeleton-shimmer h-4 w-40 rounded-full" />
          <div className="skeleton-shimmer h-10 w-36 rounded-xl" />
          <div className="skeleton-shimmer h-20 w-full rounded-xl" />
          <div className="skeleton-shimmer h-12 w-full rounded-xl" />
          <div className="skeleton-shimmer h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function BadgePill({ badge }) {
  const tones = {
    sale: "bg-ember text-ink",
    dark: "bg-ink text-white",
    warm: "bg-ember-soft text-ember-dark",
    muted: "bg-mist text-muted-foreground",
  };
  return (
    <span
      className={cn(
        "rounded-lg px-2.5 py-1 text-[14px] font-bold",
        tones[badge.tone] || tones.dark
      )}
    >
      {badge.label}
    </span>
  );
}

function ProductPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { productDetails, relatedProducts, isLoading, detailsLoadedId } =
    useSelector((state) => state.shopProducts);
  const wishlist = useSelector((state) => state.wishlist.items);
  const recentlyViewed = useSelector((state) => state.browse.recentlyViewed);

  const product = productDetails?._id === id ? productDetails : null;
  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    setSelectedImage(null);
    setQuantity(1);
    setSelectedSize("");
    dispatch(fetchProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!product) return;
    setSelectedImage(productGallery(product)[0] || null);
    dispatch(addRecentlyViewed(product));
    dispatch(
      fetchRelatedProducts({
        category: product.category,
        excludeId: product._id,
        limit: 10,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, product?._id]);

  const gallery = useMemo(
    () => (product ? productGallery(product) : []),
    [product]
  );

  if (!product) {
    if (isLoading || detailsLoadedId !== id) return <ProductSkeleton />;
    return (
      <div className="container-shell py-16">
        <EmptyState
          icon={Package}
          title="Product not found"
          description="It may have been removed from the shop."
          actionLabel="Browse the shop"
          actionTo="/shop/listing"
        />
      </div>
    );
  }

  const wishlisted = wishlist.some((item) => item._id === product._id);
  const outOfStock = isOutOfStock(product);
  const rating = productRating(product);
  const reviewCount = productReviewCount(product);
  const discount = discountPercent(product);
  const compare = compareAtPrice(product);
  const badges = productBadges(product);
  const variantType = variantTypeForCategory(product.category);
  const sizeOptions = variantType ? SIZE_GUIDE[variantType] : [];
  const highlights =
    Array.isArray(product.highlights) && product.highlights.length
      ? product.highlights
      : Array.isArray(product.tags)
      ? product.tags.slice(0, 5)
      : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const maxQuantity = Math.max(
    1,
    Math.min(10, Number(product.totalStock) || 1)
  );

  const specs = [
    ["SKU", product.sku],
    ["Brand", brandLabel(product.brand)],
    ["Category", categoryLabel(product.category)],
    ["Weight", product.weight ? `${product.weight} kg` : null],
    [
      "Dimensions",
      product.dimensions?.width
        ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`
        : null,
    ],
    ["Warranty", product.warrantyInformation],
    ["Shipping", product.shippingInformation],
    ["Returns", product.returnPolicy],
  ].filter(([, value]) => value);

  function handleAdd({ redirect = false } = {}) {
    if (outOfStock) {
      toast.error("This item is currently sold out");
      return;
    }
    if (variantType && sizeOptions.length && !selectedSize) {
      toast.error("Choose a size to continue");
      return;
    }

    const setLoading = redirect ? setBuying : setAdding;
    setLoading(true);

    dispatch(
      addToCart({
        userId: user?.id,
        productId: product._id,
        quantity,
      })
    )
      .then((data) => {
        if (data?.payload?.success) {
          dispatch(fetchCartItems(user?.id));
          if (redirect) {
            navigate("/shop/checkout");
            return;
          }
          toast.success("Added to your bag", {
            description: [product.title, selectedSize]
              .filter(Boolean)
              .join(" · "),
          });
        } else {
          toast.error("Could not add this item. Please try again.");
        }
      })
      .finally(() => setLoading(false));
  }

  function handleWishlist() {
    dispatch(toggleWishlist(product));
    toast[wishlisted ? "message" : "success"](
      wishlisted ? "Removed from wishlist" : "Saved to wishlist",
      { description: product.title }
    );
  }

  return (
    <div className="container-shell pb-24 pt-5 sm:pt-7 lg:pb-16">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        {productBreadcrumb(product).map((crumb, index) => (
          <span key={crumb.label} className="flex items-center gap-1.5">
            {index > 0 && (
              <ChevronRight size={11} className="text-muted-foreground/50" />
            )}
            {crumb.to ? (
              <Link to={crumb.to} className="hover:text-ink">
                {crumb.label}
              </Link>
            ) : (
              <span className="line-clamp-1 max-w-[260px] text-ink">
                {crumb.label}
              </span>
            )}
          </span>
        ))}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        {/* Gallery */}
        <div className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="group relative overflow-hidden rounded-lg bg-mist">
            <div className="aspect-square w-full overflow-hidden">
              <img
                src={selectedImage || product.image}
                alt={product.title}
                className="h-full w-full object-contain p-6 sm:p-10"
              />
            </div>
            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1.5">
              {badges.map((badge) => (
                <BadgePill key={badge.label} badge={badge} />
              ))}
            </div>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className={cn(
                "absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/70 bg-white/85 text-ink transition-all hover:scale-105",
                wishlisted && "border-ember/30 bg-ember text-ink hover:bg-ink hover:text-white"
              )}
            >
              <Heart size={17} className={wishlisted ? "fill-current" : ""} />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
              {gallery.slice(0, 5).map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={cn(
                    "overflow-hidden rounded-xl border-2 bg-mist transition-all",
                    (selectedImage || gallery[0]) === image
                      ? "border-ink"
                      : "border-transparent hover:border-line"
                  )}
                  aria-label={`View image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Buy box */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-bold text-ember-dark">
              {brandLabel(product.brand)}
            </span>
            <span className="size-1 rounded-full bg-line" />
            <span className="text-[14px] font-semibold text-muted-foreground">
              {categoryLabel(product.category)}
            </span>
          </div>

          <h1 className="mt-2 text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] font-extrabold leading-[1.02] text-ink">
            {product.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {rating ? (
              <RatingStars rating={rating} reviewCount={reviewCount} size={15} />
            ) : (
              <span className="text-[14px] font-semibold text-muted-foreground">
                Be the first to rate this
              </span>
            )}
            <a
              href="#reviews"
              className="text-[14px] font-semibold text-ink/60 hover:text-ember-dark"
            >
              Read reviews
            </a>
          </div>

          <div className="mt-5">
            <Price product={product} size="xl" />
            {compare && (
              <p className="mt-1.5 text-[14px] font-semibold text-success">
                You save {formatMoney(compare - effectivePrice(product))} (
                {discount}% off)
              </p>
            )}
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
            {productSummary(product, 260) || ""}
          </p>

          {highlights.length > 0 && (
            <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
              {highlights.slice(0, 4).map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2 text-[14px] font-medium text-ink/80"
                >
                  <Check size={13} className="mt-0.5 shrink-0 text-success" />
                  <span className="capitalize">{highlight}</span>
                </li>
              ))}
            </ul>
          )}

          {variantType && (
            <div className="mt-6 space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[14px] font-bold text-ink">
                    Size
                  </p>
                  <span className="text-[14px] font-semibold text-muted-foreground">
                    {selectedSize || "Select a size"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizeOptions.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "min-w-11 rounded-lg border px-3 py-2 text-[14px] font-semibold transition-colors",
                        selectedSize === size
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white text-ink hover:border-ink/30"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-bold text-ink">
                  {stockMessage(product)}
                </p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">
                  Arrives {deliveryWindow(product)}
                </p>
              </div>
              {!outOfStock && (
                <div className="flex items-center rounded-full border border-line bg-mist">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity <= 1}
                    className="grid size-9 place-items-center rounded-full text-ink hover:bg-mist disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="min-w-8 text-center text-[14px] font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((value) => Math.min(maxQuantity, value + 1))
                    }
                    disabled={quantity >= maxQuantity}
                    className="grid size-9 place-items-center rounded-full text-ink hover:bg-mist disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => handleAdd()}
                disabled={outOfStock || adding}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-bold text-white transition-colors hover:bg-ember hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                {adding ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Adding…
                  </>
                ) : outOfStock ? (
                  "Sold out"
                ) : (
                  <>
                    <ShoppingBag size={16} /> Add to bag
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleAdd({ redirect: true })}
                disabled={outOfStock || buying}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white text-[15px] font-bold text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {buying ? (
                  "Taking you to checkout…"
                ) : (
                  <>
                    <Zap size={15} className="text-ember-dark" /> Buy it now
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
              <ShieldCheck size={12} className="text-success" /> Cash on delivery
              available
            </p>
          </div>

          {/* Details */}
          <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
            <details open className="group px-4 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-ink">
                Product details
                <ChevronRight
                  size={14}
                  className="text-muted-foreground transition-transform group-open:rotate-90"
                />
              </summary>
              <div className="pt-3 text-[15px] leading-relaxed text-muted-foreground">
                {product.description ||
                  productSummary(product, 600) ||
                  "No description available for this product."}
              </div>
              {Array.isArray(product.tags) && product.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-mist px-2.5 py-1 text-[14px] font-semibold capitalize text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </details>

            <details className="group px-4 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-ink">
                Specifications
                <ChevronRight
                  size={14}
                  className="text-muted-foreground transition-transform group-open:rotate-90"
                />
              </summary>
              <dl className="mt-3 grid gap-2">
                {specs.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-line/60 pb-2 last:border-0 last:pb-0"
                  >
                    <dt className="text-[14px] font-semibold text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="max-w-[65%] text-right text-[14px] font-semibold text-ink">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>

            <details className="group px-4 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-ink">
                Delivery & returns
                <ChevronRight
                  size={14}
                  className="text-muted-foreground transition-transform group-open:rotate-90"
                />
              </summary>
              <div className="mt-3 space-y-2 text-[14px] leading-relaxed text-muted-foreground">
                <p className="flex items-start gap-2">
                  <Truck size={14} className="mt-0.5 shrink-0 text-ember-dark" />
                  Free delivery when you spend $50 or more. Estimated arrival{" "}
                  {deliveryWindow(product)}.
                </p>
                <p className="flex items-start gap-2">
                  <RotateCcw size={14} className="mt-0.5 shrink-0 text-ember-dark" />
                  {product.returnPolicy || "Ask us about returns before you order"}.
                </p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-14 scroll-mt-32">
        <div className="grid gap-6 rounded-lg border border-line bg-white p-5 sm:p-7 lg:grid-cols-[280px_1fr]">
          <div>
            <h2 className="mt-2 text-[26px] font-bold text-ink">
              Reviews
            </h2>
            <div className="mt-4 rounded-2xl bg-mist p-4">
              <div className="flex items-end gap-2">
                <span className="text-[40px] font-bold leading-none text-ink">
                  {rating ? Number(rating).toFixed(1) : "—"}
                </span>
                <span className="pb-1 text-[14px] font-semibold text-muted-foreground">
                  / 5
                </span>
              </div>
              <RatingStars
                rating={rating}
                reviewCount={reviewCount}
                size={15}
                showValue={false}
                className="mt-2"
              />
              <p className="mt-2 text-[14px] font-semibold text-muted-foreground">
                {reviewCount > 0
                  ? `${reviewCount} ratings`
                  : "No ratings yet"}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            {reviews.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {reviews.slice(0, 4).map((review, index) => (
                  <article
                    key={`${review.reviewerName}-${index}`}
                    className="rounded-2xl border border-line bg-mist p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid size-8 place-items-center rounded-full bg-ink text-[14px] font-bold text-white">
                          {(review.reviewerName || "B")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                        <div>
                          <p className="text-[14px] font-bold text-ink">
                            {review.reviewerName || "Buyer"}
                          </p>
                          <p className="text-[14px] text-muted-foreground">
                            {formatReviewDate(review.date) || ""}
                          </p>
                        </div>
                      </div>
                      <RatingStars
                        rating={Number(review.rating) || 5}
                        size={11}
                        showValue={false}
                        className="gap-0"
                      />
                    </div>
                    <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-mist p-6 text-center">
                <Star size={22} className="text-ink/25" />
                <p className="mt-3 text-[15px] font-bold text-ink">
                  No written reviews yet
                </p>
                <p className="mt-1 max-w-xs text-[14px] text-muted-foreground">
                  Reviews will show here once buyers leave them.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {relatedProducts?.length > 0 && (
        <section className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="mt-2 text-[28px] font-bold text-ink sm:text-[36px]">
                Similar products
              </h2>
            </div>
            <Link
              to={`/shop/listing?category=${product.category}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2.5 text-[14px] font-bold text-ink transition-colors hover:border-ink/20 hover:bg-mist"
            >
              More in {categoryLabel(product.category)} <ArrowRight size={13} />
            </Link>
          </div>
          <ProductRail products={relatedProducts.slice(0, 8)} />
        </section>
      )}

      {recentlyViewed.filter((item) => item._id !== product._id).length > 0 && (
        <section className="mt-14">
          <div className="mb-5 flex items-end justify-between gap-3">
            <h2 className="text-[22px] font-bold text-ink sm:text-[26px]">
              Recently viewed
            </h2>
            <Link
              to="/shop/listing"
              className="text-[14px] font-semibold text-muted-foreground hover:text-ember-dark"
            >
              Shop everything
            </Link>
          </div>
          <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {recentlyViewed
              .filter((item) => item._id !== product._id)
              .slice(0, 6)
              .map((item) => (
                <div key={item._id} className="w-[58vw] max-w-[220px] shrink-0 sm:w-[200px]">
                  <ProductCard product={item} />
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-ink">
              {product.title}
            </p>
            <p className="text-[15px] font-bold text-ink">
              {formatMoney(effectivePrice(product))}
              {compare && (
                <span className="ml-1.5 text-[14px] font-medium text-muted-foreground line-through">
                  {formatMoney(compare)}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAdd()}
            disabled={outOfStock || adding}
            className="ml-auto flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink disabled:opacity-50"
          >
            <ShoppingBag size={14} />
            {outOfStock ? "Sold out" : adding ? "Adding…" : "Add to bag"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
