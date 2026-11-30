import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

function RatingStars({
  rating,
  reviewCount,
  size = 14,
  showValue = true,
  className,
}) {
  if (rating === null || rating === undefined) {
    return (
      <span className={cn("text-xs font-semibold text-muted-foreground", className)}>
        New arrival
      </span>
    );
  }

  const rounded = Math.round(Number(rating) * 2) / 2;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = rounded >= index;
          const half = !filled && rounded >= index - 0.5;
          if (half) {
            return (
              <span key={index} className="relative inline-flex">
                <Star size={size} className="text-sand-dark" />
                <StarHalf
                  size={size}
                  className="absolute inset-0 fill-gold text-gold"
                />
              </span>
            );
          }
          return (
            <Star
              key={index}
              size={size}
              className={filled ? "fill-gold text-gold" : "text-sand-dark"}
            />
          );
        })}
      </span>
      {showValue && (
        <span className="text-[11.5px] font-bold text-ink">
          {Number(rating).toFixed(1)}
        </span>
      )}
      {reviewCount > 0 && (
        <span className="text-[11px] text-muted-foreground">
          ({reviewCount})
        </span>
      )}
      <span className="sr-only">
        Rated {Number(rating).toFixed(1)} out of 5
      </span>
    </span>
  );
}

export default RatingStars;
