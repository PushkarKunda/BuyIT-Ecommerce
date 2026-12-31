import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import ProductCard from "./product-card";

function ProductRail({ products = [], className, cardClassName, priority = false }) {
  const trackRef = useRef(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() =>
      setOverflows(node.scrollWidth > node.clientWidth + 1)
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [products.length]);

  function scroll(direction) {
    const node = trackRef.current;
    if (!node) return;
    const amount = Math.max(280, node.clientWidth * 0.72);
    node.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  if (!products.length) return null;

  return (
    <div className={cn("relative", className)}>
      <div className={cn("mb-4 hidden justify-end gap-2", overflows && "sm:flex")}>
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll products left"
          className="grid size-11 place-items-center rounded-full bg-mist text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll products right"
          className="grid size-11 place-items-center rounded-full bg-mist text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div
        ref={trackRef}
        className="hide-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0"
      >
        {products.map((product) => (
          <div
            key={product._id}
            className={cn(
              "w-[62vw] max-w-[270px] shrink-0 snap-start sm:w-[240px] lg:w-[260px]",
              cardClassName
            )}
          >
            <ProductCard product={product} priority={priority} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductRail;
