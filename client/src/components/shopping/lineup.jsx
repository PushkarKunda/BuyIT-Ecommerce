import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Real products from the catalogue, cut out and standing on one floor.
 * Widths are a share of the stage, so the group keeps its shape as it scales.
 */
const ITEMS = [
  { file: "plant", title: "House Showpiece Plant", size: [330, 688], className: "hidden w-[11%] sm:block" },
  { file: "dress", title: "Dress Pea", size: [400, 655], className: "w-[26%] sm:-ml-[1%] sm:w-[14%]" },
  { file: "bag", title: "Prada Women Bag", size: [420, 453], className: "z-10 -ml-[9%] w-[22%] sm:-ml-[3%] sm:w-[12%]" },
  { file: "motorbike", title: "Kawasaki Z800", size: [742, 468], className: "-ml-[7%] w-[57%] sm:-ml-[3%] sm:w-[35%]" },
  { file: "headphones", title: "Apple AirPods Max Silver", size: [300, 339], className: "z-10 hidden w-[9%] sm:-ml-[3%] sm:block" },
  { file: "perfume", title: "Chanel Coco Noir Eau De", size: [220, 371], className: "z-10 -ml-[10%] w-[11%] sm:ml-[1%] sm:w-[6%]" },
  { file: "trainers", title: "Puma Future Rider Trainers", size: [440, 324], className: "z-10 hidden w-[13%] sm:ml-[1%] sm:block" },
  { file: "nail-polish", title: "Red Nail Polish", size: [200, 281], className: "z-10 ml-[1%] w-[9%] sm:w-[5%]" },
];

function Lineup({ products = [], className }) {
  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-x-0 bottom-0 h-[24%] bg-ember-floor" />
      <div className="relative mx-auto flex max-w-[1500px] items-end justify-center px-2 pb-[3.5%]">
        {ITEMS.map((item, index) => {
          const product = products.find((entry) => entry.title === item.title);
          return (
            <Link
              key={item.file}
              to={
                product
                  ? `/shop/product/${product._id}`
                  : `/shop/search?q=${encodeURIComponent(item.title)}`
              }
              aria-label={item.title}
              className={cn("group relative shrink-0 animate-fade-up", item.className)}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-[6%] -bottom-[2%] h-[5%] rounded-[50%] bg-ink/45 blur-[5px]"
              />
              <img
                src={`/lineup/${item.file}.webp`}
                width={item.size[0]}
                height={item.size[1]}
                alt=""
                className="relative h-auto w-full transition-transform duration-300 ease-out group-hover:-translate-y-2"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Lineup;
