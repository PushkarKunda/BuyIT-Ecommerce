import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Check,
  Heart,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { brandLabel, categoryLabel } from "@/lib/catalog";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { toggleWishlist } from "@/store/shop/wishlist-slice";
import {
  discountPercent,
  isOutOfStock,
  productBreadcrumb,
  productRating,
  productReviewCount,
} from "@/lib/product";
import Price from "./price";
import RatingStars from "./rating-stars";

function ProductCard({ product, className, priority = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const wishlist = useSelector((state) => state.wishlist.items);
  const [adding, setAdding] = useState(false);
  const timer = useRef(null);

  const wishlisted = wishlist.some((item) => item._id === product?._id);
  const outOfStock = isOutOfStock(product);
  const discount = discountPercent(product);
  const rating = productRating(product);
  const reviewCount = productReviewCount(product);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!product?._id || outOfStock || adding) return;

    setAdding(true);
    dispatch(
      addToCart({
        userId: user?.id,
        productId: product._id,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast.success("Added to your bag", {
          description: product.title,
        });
        timer.current = setTimeout(() => setAdding(false), 1400);
      } else {
        setAdding(false);
        toast.error("Could not add this item. Please try again.");
      }
    });
  }

  function handleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    dispatch(toggleWishlist(product));
    toast[wishlisted ? "message" : "success"](
      wishlisted ? "Removed from wishlist" : "Saved to wishlist",
      { description: product.title }
    );
  }

  return (
    <article
      className={cn(
        "group relative flex min-w-0 flex-col transition-transform duration-300",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-[18px] bg-sand">
        <Link
          to={`/shop/product/${product?._id}`}
          aria-label={`View ${product?.title}`}
          className="block"
        >
          <div className="aspect-[4/5] w-full overflow-hidden">
            <img
              src={product?.image}
              alt={product?.title}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className={cn(
                "h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]",
                "group-hover:scale-[1.06]",
                outOfStock && "opacity-55 grayscale"
              )}
            />
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount > 0 && !outOfStock && (
            <span className="rounded-full bg-ember px-2.5 py-1 text-[12px] font-extrabold tracking-wide text-white shadow-sm">
              −{discount}%
            </span>
          )}
          {rating >= 4.7 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink/90 px-2.5 py-1 text-[12px] font-bold text-cream backdrop-blur">
              <Sparkles size={10} className="text-gold" />
              Top rated
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-bold text-ink backdrop-blur">
              Sold out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-3 top-3 grid size-11 place-items-center rounded-full border border-white/70 bg-white/80 text-ink backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-white",
            wishlisted && "border-ember/30 bg-ember text-white hover:bg-ember-dark"
          )}
        >
          <Heart size={16} className={wishlisted ? "fill-current" : ""} />
        </button>

        {!outOfStock && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-100 transition-all duration-300 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-extrabold shadow-lg transition-colors",
                adding
                  ? "bg-success text-white"
                  : "bg-ink/95 text-white hover:bg-ember"
              )}
            >
              {adding ? (
                <>
                  <Check size={15} /> Added
                </>
              ) : (
                <>
                  <Plus size={15} /> Quick add
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
            {brandLabel(product?.brand)}
          </span>
          <span className="shrink-0 text-[12px] text-muted-foreground/80">
            {categoryLabel(product?.category)}
          </span>
        </div>

        <Link
          to={`/shop/product/${product?._id}`}
          className="mt-1.5 line-clamp-2 min-h-[2.55rem] text-[14.5px] font-bold leading-snug tracking-[-0.02em] text-ink transition-colors hover:text-ember-dark"
        >
          {product?.title}
        </Link>

        <div className="mt-1.5 flex min-h-[18px] items-center">
          <RatingStars rating={rating} reviewCount={reviewCount} size={13} />
        </div>

        <div className="mt-2 flex items-end justify-between gap-2">
          <Price product={product} size="sm" showDiscount={false} />
          {outOfStock ? (
            <span className="text-[12px] font-semibold text-muted-foreground">
              Notify me
            </span>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                navigate(`/shop/product/${product?._id}`);
              }}
              className="hidden items-center gap-1 text-[12px] font-bold text-ink/60 transition-colors hover:text-ember sm:inline-flex"
            >
              <ShoppingBag size={12} /> View
            </button>
          )}
        </div>
      </div>
      <span className="sr-only">
        {productBreadcrumb(product)
          .map((item) => item.label)
          .join(" / ")}
      </span>
    </article>
  );
}

export default ProductCard;
