import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";

import { FREE_SHIPPING_THRESHOLD } from "@/lib/coupons";
import { effectivePrice, formatMoney, isOutOfStock } from "@/lib/product";
import { cn } from "@/lib/utils";

/**
 * One entry per camera stop. `show` is the stretch of scroll where its words
 * are up, `rest` the point its price settles, `categories` what is on screen.
 */
const STOPS = [
  {
    id: "drop",
    show: [-1, 0.085],
    rest: 0,
    categories: ["beauty"],
    title: ["Nail polish,", "laptops and", "motorbikes."],
    text: ["Small things and big things", "in one shop."],
  },
  {
    id: "pour",
    show: [0.17, 0.295],
    rest: 0.23,
    categories: ["beauty"],
    title: ["Delivery is", "free over", `$${FREE_SHIPPING_THRESHOLD}.`],
  },
  {
    id: "perfume",
    show: [0.335, 0.425],
    rest: 0.38,
    categories: ["fragrances"],
    title: ["Beauty"],
    text: ["Make-up, perfume", "and skin care"],
    to: "/shop/category/beauty",
  },
  {
    id: "watch",
    show: [0.46, 0.55],
    rest: 0.505,
    categories: ["mens-watches", "womens-watches"],
    title: ["Watches"],
    text: ["Men’s and women’s watches"],
    to: "/shop/category/watches",
  },
  {
    id: "laptop",
    show: [0.585, 0.675],
    rest: 0.63,
    categories: ["laptops"],
    title: ["Electronics"],
    text: ["Laptops, phones", "and tablets"],
    to: "/shop/category/electronics",
  },
  {
    id: "motorbike",
    show: [0.745, 0.855],
    rest: 0.8,
    categories: ["motorcycle"],
    title: ["Sports", "& Auto"],
    text: ["Sports gear, motorbikes", "and cars"],
    to: "/shop/category/sports",
    night: true,
  },
  {
    id: "car",
    show: [0.93, 2],
    rest: 0.97,
    categories: ["vehicle"],
    title: ["Yes, we also", "sell cars."],
    link: { label: "See cars and motorbikes", to: "/shop/listing?category=vehicle,motorcycle" },
  },
];

// Still images for people who ask for less motion or less data. Adding ?3d to
// the address shows the live scene anyway.
const PREFERS_CALM =
  !new URLSearchParams(window.location.search).has("3d") &&
  (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(navigator.connection?.saveData));

// Once the scene has run, coming back to the homepage lays it out at full
// height straight away, so the browser can return to the same place.
let hasRun = false;

function canRender() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(gl);
}

/** Lowest price in stock at each stop, or null while unknown. */
function usePrices(products) {
  return useMemo(
    () =>
      STOPS.map(({ categories }) => {
        const prices = products
          // Same rule as the rest of the homepage: skip items without photos
          .filter((p) => categories.includes(p.category) && p.images?.length && !isOutOfStock(p))
          .map(effectivePrice)
          .filter((price) => price > 0);
        return prices.length ? Math.min(...prices) : null;
      }),
    [products]
  );
}

/** The price at a scroll position: exact at each stop, rolling between them. */
function priceAt(prices, progress) {
  let i = STOPS.findIndex((stop) => stop.rest > progress);
  if (i === -1) return prices.at(-1);
  if (i === 0) i = 1;
  const [a, b] = [prices[i - 1], prices[i]];
  if (a === null || b === null) return null;
  if (a === b) return a;
  const [from, to] = [STOPS[i - 1].rest, STOPS[i].rest];
  // Hold for the outer quarters so the number is still while you read it
  const t = Math.min(1, Math.max(0, ((progress - from) / (to - from) - 0.25) * 2));
  if (t === 0) return a;
  if (t === 1) return b;
  return Math.round(Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t));
}

function Still({ stop, className, eager }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={`/opening/${stop.id}-tall.webp`} />
      <img
        src={`/opening/${stop.id}-wide.webp`}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className={cn("absolute inset-0 h-full w-full object-cover", className)}
      />
    </picture>
  );
}

function Lines({ lines, first = 0 }) {
  return lines.map((line, i) => (
    <span key={line} className="opening-line">
      <span style={{ "--i": first + i }}>{line} </span>
    </span>
  ));
}

function Words({ stop, index, price, state = "on", onFocus }) {
  const Title = index === 0 ? "h1" : "h2";
  const title = <Lines lines={stop.title} />;
  return (
    <div
      className={cn("opening-words container-shell", stop.night ? "text-white" : "text-ink")}
      data-state={state}
      onFocus={onFocus}
    >
      <Title className="opening-title">
        {stop.to ? (
          <Link to={stop.to} className="underline-offset-[0.12em] hover:underline [text-decoration-thickness:0.06em]">
            {title}
          </Link>
        ) : (
          title
        )}
      </Title>
      {stop.text && (
        <p className="opening-text">
          <Lines lines={stop.text} first={stop.title.length} />
        </p>
      )}
      {stop.link && (
        <p className="opening-text">
          <span className="opening-line">
            <span style={{ "--i": stop.title.length }}>
              <Link to={stop.link.to} className="text-link inline-flex min-h-11 items-center hover:no-underline">
                {stop.link.label}
              </Link>
            </span>
          </span>
        </p>
      )}
      {price !== null && index > 1 && <span className="sr-only">From {formatMoney(price)}</span>}
    </div>
  );
}

const BUTTON =
  "opening-button inline-flex h-13 shrink-0 items-center rounded-lg px-4 text-[16px] font-bold sm:px-7 sm:text-[17px]";

function Skip({ className }) {
  return (
    <a
      href="#after-opening"
      aria-label="Skip to the shop"
      className={cn(
        "inline-flex h-11 items-center px-2 text-[16px] font-bold underline-offset-4 hover:underline",
        className
      )}
    >
      Skip
    </a>
  );
}

const CORNER = "absolute right-2 top-2 flex items-center sm:right-5 lg:right-7 lg:top-4";

function CalmOpening({ prices }) {
  return STOPS.map((stop, i) => (
    <section key={stop.id} className="opening-stage relative overflow-hidden bg-ember">
      <Still stop={stop} eager={i === 0} />
      <Words stop={stop} index={i} price={prices[i]} />
      {i === 0 && (
        <div className={CORNER}>
          <Skip className="text-ink" />
        </div>
      )}
      {(i === 0 || i === STOPS.length - 1) && (
        <div className="container-shell absolute inset-x-0 bottom-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link to="/shop/listing" className={cn(BUTTON, "bg-ink text-white")}>
            Shop all products
          </Link>
        </div>
      )}
    </section>
  ));
}

function LiveOpening({ products }) {
  const prices = usePrices(products);
  const pricesRef = useRef(prices);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const numberRef = useRef(null);
  const fillRef = useRef(null);
  const sceneRef = useRef(null);
  const soundRef = useRef(null);
  const progressRef = useRef(0);
  const shownRef = useRef(undefined);
  const [calm, setCalm] = useState(PREFERS_CALM);
  const [live, setLive] = useState(hasRun && !PREFERS_CALM);
  const [active, setActive] = useState(0);
  const [sound, setSound] = useState(false);

  function showPrice() {
    const list = pricesRef.current;
    const price = priceAt(list, progressRef.current);
    if (!numberRef.current || price === shownRef.current) return;
    shownRef.current = price;
    numberRef.current.textContent = price === null ? "" : `From ${formatMoney(price)}`;
    const [low, high] = [list[0], list.at(-1)];
    const share = price && low && high > low ? Math.log(price / low) / Math.log(high / low) : 0;
    fillRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, share))})`;
  }

  useEffect(() => {
    pricesRef.current = prices;
    showPrice();
  }, [prices, calm]);

  useEffect(() => {
    if (calm) return undefined;
    const abort = new AbortController();
    const { signal } = abort;

    // Making the section tall moves everything below it, so only do that
    // while the visitor is still at the top.
    const whenReady = () =>
      new Promise((resolve) => {
        const check = () => {
          if (!signal.aborted && !hasRun && window.scrollY > stageRef.current.clientHeight / 2) return;
          window.removeEventListener("scroll", check);
          if (!signal.aborted) flushSync(() => setLive(true));
          resolve();
        };
        window.addEventListener("scroll", check, { passive: true });
        signal.addEventListener("abort", check);
        check();
      });

    const onProgress = (progress) => {
      const before = progressRef.current;
      progressRef.current = progress;
      showPrice();
      const on = STOPS.findIndex(({ show }) => progress >= show[0] && progress <= show[1]);
      // Between stops, x.5 means "after x"
      setActive(on >= 0 ? on : STOPS.findLastIndex(({ show }) => progress > show[1]) + 0.5);
      if (before < 0.105 && progress >= 0.105) soundRef.current?.drop();
      if (before < 0.345 && progress >= 0.345) soundRef.current?.clink();
    };

    const start = async () => {
      if (signal.aborted) return;
      try {
        if (!canRender()) throw new Error("No WebGL");
        const { createOpening } = await import("./scene");
        if (signal.aborted) return;
        const scene = await createOpening({
          section: sectionRef.current,
          stage: stageRef.current,
          headerHeight: () => parseFloat(getComputedStyle(stageRef.current).top) || 0,
          grey: import.meta.env.DEV && location.search.includes("grey"),
          onProgress,
          whenReady,
          signal,
        });
        if (!scene) return;
        if (signal.aborted) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        hasRun = true;
        scene.canvas.addEventListener("webglcontextlost", () => !signal.aborted && setCalm(true));
        if (import.meta.env.DEV) window.__opening = scene;
      } catch (error) {
        if (!signal.aborted) {
          hasRun = false;
          console.warn("Showing the still opening:", error.message);
          setLive(false);
          setCalm(true);
        }
      }
    };
    // Let the headline, picture and products load first
    const idle = window.requestIdleCallback || ((run) => setTimeout(run, 300));
    const wait = () => idle(start, { timeout: 2000 });
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true, signal });

    return () => {
      abort.abort();
      sceneRef.current?.dispose();
      sceneRef.current = null;
      soundRef.current?.stop();
      soundRef.current = null;
    };
  }, [calm]);

  if (calm) return <CalmOpening prices={prices} />;

  const toggleSound = async () => {
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current = null;
      setSound(false);
      return;
    }
    const { createSound } = await import("./sound");
    soundRef.current = createSound();
    setSound(true);
  };

  const night = active >= 4.5 && active <= 5.5;

  return (
    <section ref={sectionRef} className={cn("opening relative bg-ember", live && "opening-live")}>
      <div ref={stageRef} className="opening-stage overflow-hidden" data-night={night || undefined}>
        <Still stop={STOPS[0]} eager />
        {STOPS.map((stop, i) =>
          i > 0 && !live ? null : (
            <Words
              key={stop.id}
              stop={stop}
              index={i}
              price={prices[i]}
              state={i === active ? "on" : i < active ? "after" : "before"}
              onFocus={() => i !== active && sceneRef.current?.scrollTo(stop.rest)}
            />
          )
        )}
        <div className={cn(CORNER, "transition-colors", night ? "text-white" : "text-ink")}>
          <Skip />
          {live && (
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label="Sound"
              className="grid size-11 place-items-center rounded-lg"
            >
              {sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
            </button>
          )}
        </div>
        <div className="opening-bar">
          <div className="container-shell flex items-center gap-3 sm:gap-6">
            <Link to="/shop/listing" className={BUTTON}>
              Shop all products
            </Link>
            <span
              ref={numberRef}
              aria-hidden="true"
              className="ml-auto whitespace-nowrap text-[clamp(1rem,0.8rem+1vw,1.6rem)] font-extrabold tabular-nums"
            />
          </div>
          {/* Gone at the last stop, where the floor runs on into the cars */}
          <div
            className={cn("opening-track transition-opacity duration-500", active >= STOPS.length - 1 && "opacity-0")}
            aria-hidden="true"
          >
            <div ref={fillRef} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Opening({ products }) {
  return (
    <>
      <a
        href="#after-opening"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <LiveOpening products={products} />
      <div id="after-opening" tabIndex={-1} className="scroll-mt-[121px] outline-none lg:scroll-mt-[106px]" />
    </>
  );
}

export default Opening;
