import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

function BrandLogo({ className, compact = false, tone = "dark" }) {
  return (
    <Link
      to="/shop/home"
      aria-label="BuyIT — go to homepage"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span
        className={cn(
          "relative grid size-9 place-items-center rounded-[12px] text-cream shadow-sm transition-transform duration-300 group-hover:-rotate-3",
          tone === "light" ? "bg-cream/10 ring-1 ring-cream/20" : "bg-ink"
        )}
      >
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden="true">
          <path
            d="M7.5 11.5h17l-1.7 14.2a2 2 0 0 1-2 1.8H11.2a2 2 0 0 1-2-1.8L7.5 11.5Z"
            fill="#ff5a2a"
          />
          <path
            d="M11.7 12V9.6a4.3 4.3 0 0 1 8.6 0V12"
            fill="none"
            stroke="#faf8f4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-ember ring-2 ring-cream" />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block text-[21px] font-extrabold tracking-[-0.06em]",
            tone === "light" ? "text-cream" : "text-ink"
          )}
        >
          Buy<span className="text-ember">IT</span>
          <span className="text-ember">.</span>
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 hidden text-[11px] font-extrabold uppercase tracking-[0.18em] sm:block",
              tone === "light" ? "text-cream/75" : "text-muted-foreground"
            )}
          >
            The everything store
          </span>
        )}
      </span>
    </Link>
  );
}

export default BrandLogo;
