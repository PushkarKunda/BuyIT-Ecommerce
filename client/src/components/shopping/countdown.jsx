import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function pad(value) {
  return String(value).padStart(2, "0");
}

function Countdown({ hours = 10, className, tone = "light" }) {
  const [remaining, setRemaining] = useState(hours * 60 * 60 * 1000);

  useEffect(() => {
    const target = Date.now() + hours * 60 * 60 * 1000;
    const timer = setInterval(() => {
      setRemaining(Math.max(0, target - Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [hours]);

  const totalSeconds = Math.floor(remaining / 1000);
  const units = [
    { label: "Hrs", value: Math.floor(totalSeconds / 3600) },
    { label: "Min", value: Math.floor((totalSeconds % 3600) / 60) },
    { label: "Sec", value: totalSeconds % 60 },
  ];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {units.map((unit, index) => (
        <div key={unit.label} className="flex items-center gap-2">
          <div
            className={cn(
              "flex min-w-[46px] flex-col items-center rounded-lg px-2 py-1.5",
              tone === "dark"
                ? "bg-cream/10 text-cream"
                : "bg-ink text-cream"
            )}
          >
            <span className="text-base font-extrabold tabular-nums leading-none">
              {pad(unit.value)}
            </span>
            <span
              className={cn(
                "mt-1 text-[11px] font-bold uppercase tracking-[0.16em]",
                tone === "dark" ? "text-cream/75" : "text-cream/75"
              )}
            >
              {unit.label}
            </span>
          </div>
          {index < units.length - 1 && (
            <span
              className={cn(
                "text-sm font-bold",
                tone === "dark" ? "text-cream/75" : "text-ink/65"
              )}
            >
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default Countdown;
