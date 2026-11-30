import { cn } from "@/lib/utils";
import {
  compareAtPrice,
  discountPercent,
  effectivePrice,
  formatMoney,
} from "@/lib/product";

function Price({ product, size = "md", showDiscount = true, className }) {
  const current = effectivePrice(product);
  const compare = compareAtPrice(product);
  const discount = discountPercent(product);

  const sizes = {
    sm: "text-[15px]",
    md: "text-lg",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "font-extrabold tracking-[-0.035em] text-ink",
          sizes[size] || sizes.md
        )}
      >
        {formatMoney(current)}
      </span>
      {compare && (
        <span className="text-[12.5px] font-medium text-muted-foreground line-through">
          {formatMoney(compare)}
        </span>
      )}
      {showDiscount && discount > 0 && (
        <span className="rounded-full bg-ember-soft px-2 py-0.5 text-[10.5px] font-extrabold text-ember-dark">
          {discount}% off
        </span>
      )}
    </span>
  );
}

export default Price;
