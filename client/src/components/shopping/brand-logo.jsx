import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

function BrandLogo({ className, tone = "dark" }) {
  return (
    <Link
      to="/shop/home"
      aria-label="BuyIT, go to homepage"
      className={cn(
        "inline-flex items-center gap-2 text-[26px] font-extrabold leading-none tracking-[-0.03em] [font-stretch:112%]",
        tone === "light" ? "text-white" : "text-ink",
        className
      )}
    >
      <svg viewBox="7 5 18 23" className="h-7 w-auto" aria-hidden="true">
        <path d="M7.5 11.5h17l-1.7 14.2a2 2 0 0 1-2 1.8H11.2a2 2 0 0 1-2-1.8L7.5 11.5Z" className="fill-ember" />
        <path d="M11.7 12V9.6a4.3 4.3 0 0 1 8.6 0V12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      BuyIT
    </Link>
  );
}

export default BrandLogo;
