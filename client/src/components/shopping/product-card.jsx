import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Check,
  Heart,
  Plus,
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
      <div className="relative overflow-hidden rounded-lg bg-mist">
        <Link
          to={`/shop/product/${product?._id}`}
          aria-label={`View ${product?.title}`}
          className="block"
        >
          <div className="aspect-square w-full overflow-hidden p-4 sm:p-6">
            <img
              src={product?.image}
              alt={product?.title}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className={cn(
                "h-full w-full object-contain transition-transform duration-300",
                "group-hover:scale-105",
                outOfStock && "opacity-55 grayscale"
              )}
            />
          </div>
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount > 0 && !outOfStock && (
            <span className="rounded-lg bg-ember px-2 py-1 text-[14px] font-bold text-ink">
              −{discount}%
            </span>
          )}
          {outOfStock && (
            <span className="rounded-lg bg-white px-2 py-1 text-[14px] font-bold text-ink">
              Sold out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-ink hover:text-white",
            wishlisted && "bg-ink text-white"
          )}
        >
          <Heart size={16} className={wishlisted ? "fill-current" : ""} />
        </button>

        {!outOfStock && (
          <div className="absolute bottom-2 right-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              aria-label={`Add ${product.title} to bag`}
              className={cn(
                "flex h-11 items-center justify-center gap-1.5 rounded-lg px-3.5 text-[15px] font-bold transition-colors",
                adding
                  ? "bg-success text-white"
                  : "bg-ink text-white hover:bg-ember hover:text-ink"
              )}
            >
              {adding ? (
                <>
                  <Check size={15} /> Added
                </>
              ) : (
                <>
                  <Plus size={15} /> Add
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <span className="truncate text-[14px] text-muted-foreground">
          {brandLabel(product?.brand) || categoryLabel(product?.category)}
        </span>

        <Link
          to={`/shop/product/${product?._id}`}
          className="mt-0.5 line-clamp-2 text-[17px] font-medium leading-snug text-ink hover:underline"
        >
          {product?.title}
        </Link>

        <div className="mt-1.5 flex min-h-[18px] items-center">
          <RatingStars rating={rating} reviewCount={reviewCount} size={13} />
        </div>

        <div className="mt-1.5">
          <Price product={product} size="sm" showDiscount={false} />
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
