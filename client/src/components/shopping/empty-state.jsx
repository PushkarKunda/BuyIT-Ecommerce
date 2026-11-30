import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[24px] border border-dashed border-line bg-white/60 px-6 py-16 text-center",
        className
      )}
    >
      {Icon && (
        <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-sand text-ink">
          <Icon size={24} strokeWidth={1.6} />
        </span>
      )}
      <h3 className="text-xl font-extrabold tracking-[-0.035em] text-ink">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[12.5px] font-extrabold text-cream transition-colors hover:bg-ember"
        >
          {actionLabel} <ArrowRight size={14} />
        </Link>
      )}
      {children}
    </div>
  );
}

export default EmptyState;
