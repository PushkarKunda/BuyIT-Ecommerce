import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = "left",
  tone = "light",
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p
            className={cn(
              "eyebrow mb-2.5",
              tone === "dark" && "text-cream/55"
            )}
          >
            <span
              className={cn(
                "h-px w-6",
                tone === "dark" ? "bg-cream/30" : "bg-ink/25"
              )}
            />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "text-[28px] font-extrabold leading-[1.06] tracking-[-0.055em] sm:text-[36px] lg:text-[42px]",
            tone === "dark" ? "text-cream" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-3 max-w-xl text-[13.5px] leading-relaxed sm:text-sm",
              tone === "dark" ? "text-cream/60" : "text-muted-foreground"
            )}
          >
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-4 py-2.5 text-[12px] font-extrabold transition-all sm:self-auto",
            tone === "dark"
              ? "border-cream/20 text-cream hover:border-cream/40 hover:bg-cream/10"
              : "border-line bg-white text-ink hover:border-ink/20 hover:bg-sand"
          )}
        >
          {actionLabel}
          <span className="grid size-5 place-items-center rounded-full bg-ink text-cream transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={12} />
          </span>
        </Link>
      )}
    </div>
  );
}

export default SectionHeading;
