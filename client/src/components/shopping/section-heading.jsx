import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

function SectionHeading({ title, description, actionLabel, actionTo, className }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <div className="max-w-2xl">
        <h2 className="text-[clamp(1.75rem,1.2rem+2.2vw,3rem)] font-bold leading-[1.05] text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="text-link inline-flex min-h-11 items-center text-[16px]">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default SectionHeading;
