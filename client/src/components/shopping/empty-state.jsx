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
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-white/60 px-6 py-16 text-center",
        className
      )}
    >
      {Icon && (
        <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-mist text-ink">
          <Icon size={24} strokeWidth={1.6} />
        </span>
      )}
      <h3 className="text-xl font-bold text-ink">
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
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 text-[15px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
        >
          {actionLabel} <ArrowRight size={14} />
        </Link>
      )}
      {children}
    </div>
  );
}

export default EmptyState;
