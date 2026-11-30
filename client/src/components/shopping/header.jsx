import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { CATEGORY_GROUPS } from "@/lib/catalog";
import { effectivePrice, formatMoney } from "@/lib/product";
import { brandLabel } from "@/lib/catalog";
import { addRecentSearch, removeRecentSearch } from "@/store/shop/browse-slice";
import { fetchCartItems } from "@/store/shop/cart-slice";
import { logoutUser } from "@/store/auth-slice";

import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";
import BrandLogo from "./brand-logo";
import CategoryIcon from "./category-icon";
import UserCartWrapper from "./cart-wrapper";

const API = "http://localhost:5000";

const ANNOUNCEMENTS = [
  "Season drop live — enjoy an extra 10% off with code BUYIT10",
  "Free delivery on orders over $50 · easy 30-day returns",
  "New arrivals every week across tech, style, home & more",
];

const NAV_GROUPS = CATEGORY_GROUPS.filter(
  (group) => !["accessories", "grocery"].includes(group.slug)
);

function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setIndex((current) => (current + 1) % ANNOUNCEMENTS.length),
      4600
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden bg-ink text-cream">
      <div className="container-shell flex h-9 items-center justify-between gap-4">
        <p className="flex min-w-0 items-center gap-2 text-[10.5px] font-semibold tracking-[0.01em]">
          <Sparkles size={12} className="shrink-0 text-gold" />
          <span key={index} className="animate-fade-in truncate">
            {ANNOUNCEMENTS[index]}
          </span>
        </p>
        <div className="hidden shrink-0 items-center gap-4 text-[10px] font-semibold text-cream/60 lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <Truck size={11} /> Free over $50
          </span>
          <span className="h-3 w-px bg-cream/15" />
          <span>30-day returns</span>
          <span className="h-3 w-px bg-cream/15" />
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={11} /> Ships worldwide
          </span>
        </div>
      </div>
    </div>
  );
}

function SearchBar({ mobile = false }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const recentSearches = useSelector((state) => state.browse.recentSearches);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const matchingGroups = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return CATEGORY_GROUPS.slice(0, 6);
    return CATEGORY_GROUPS.filter((group) =>
      `${group.label} ${group.tagline} ${group.categories.join(" ")}`
        .toLowerCase()
        .includes(term)
    ).slice(0, 4);
  }, [query]);

  useEffect(() => {
    function onPointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get(
          `${API}/api/shop/products/get?search=${encodeURIComponent(
            term
          )}&limit=5&sortBy=popularity`
        );
        if (active) setSuggestions(response?.data?.data || []);
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 260);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  function submitSearch(event) {
    event?.preventDefault();
    const term = query.trim();
    if (!term) return;
    dispatch(addRecentSearch(term));
    navigate(`/shop/search?q=${encodeURIComponent(term)}`);
    setOpen(false);
  }

  function openResult(path) {
    navigate(path);
    setOpen(false);
    setQuery("");
  }

  function chooseRecent(term) {
    setQuery(term);
    dispatch(addRecentSearch(term));
    navigate(`/shop/search?q=${encodeURIComponent(term)}`);
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={submitSearch}
        className={cn(
          "group flex w-full items-center gap-2 rounded-full border bg-white pl-4 pr-1.5 transition-all duration-300",
          open
            ? "border-ink/20 shadow-[0_8px_30px_-12px_rgba(11,13,15,0.25)]"
            : "border-line hover:border-ink/15",
          mobile ? "h-11" : "h-11"
        )}
        role="search"
      >
        <Search size={17} className="shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search products, brands, categories…"
          aria-label="Search products"
          className="min-w-0 flex-1 bg-transparent text-[12.5px] font-medium text-ink outline-none placeholder:text-muted-foreground/70"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-sand hover:text-ink"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        ) : (
          <span className="hidden shrink-0 items-center gap-1 rounded-md border border-line bg-sand/60 px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground sm:flex">
            ⌘ K
          </span>
        )}
        <button
          type="submit"
          className="grid h-8 shrink-0 place-items-center rounded-full bg-ink px-4 text-[10.5px] font-extrabold text-cream transition-colors hover:bg-ember"
        >
          Search
        </button>
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+10px)] z-[70] overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_30px_80px_-30px_rgba(11,13,15,0.4)] animate-scale-in">
          {query.trim().length < 2 ? (
            <div className="p-4">
              {recentSearches.length > 0 && (
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                      Recent searches
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <span
                        key={term}
                        className="group/chip inline-flex items-center gap-1 rounded-full border border-line bg-cream px-2.5 py-1.5 text-[11px] font-semibold text-ink"
                      >
                        <button type="button" onClick={() => chooseRecent(term)}>
                          {term}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${term}`}
                          onClick={() => dispatch(removeRecentSearch(term))}
                          className="text-muted-foreground hover:text-ember"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mb-2 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                Browse departments
              </p>
              <div className="grid grid-cols-2 gap-1">
                {CATEGORY_GROUPS.slice(0, 6).map((group) => (
                  <button
                    key={group.slug}
                    type="button"
                    onClick={() => openResult(`/shop/category/${group.slug}`)}
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-cream"
                  >
                    <span
                      className="grid size-8 place-items-center rounded-lg"
                      style={{ background: group.accent, color: group.ink }}
                    >
                      <CategoryIcon slug={group.slug} size={15} />
                    </span>
                    <span>
                      <span className="block text-[11.5px] font-bold text-ink">
                        {group.label}
                      </span>
                      <span className="block text-[9.5px] text-muted-foreground">
                        {group.tagline}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-h-[440px] overflow-y-auto">
              {matchingGroups.length > 0 && (
                <div className="border-b border-line px-3 py-2">
                  <p className="px-2 pb-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                    Departments
                  </p>
                  {matchingGroups.map((group) => (
                    <button
                      key={group.slug}
                      type="button"
                      onClick={() => openResult(`/shop/category/${group.slug}`)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-cream"
                    >
                      <span
                        className="grid size-7 place-items-center rounded-md"
                        style={{ background: group.accent, color: group.ink }}
                      >
                        <CategoryIcon slug={group.slug} size={13} />
                      </span>
                      <span className="text-[12px] font-bold text-ink">{group.label}</span>
                      <ArrowRight size={12} className="ml-auto text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}

              <div className="px-3 py-2">
                <p className="px-2 pb-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
                  Products
                </p>
                {loading ? (
                  <div className="space-y-1.5 p-1">
                    {[0, 1, 2].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <div className="skeleton-shimmer size-10 rounded-lg" />
                        <div className="flex-1">
                          <div className="skeleton-shimmer h-2.5 w-3/4 rounded-full" />
                          <div className="skeleton-shimmer mt-1.5 h-2 w-1/3 rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((product) => (
                    <button
                      key={product._id}
                      type="button"
                      onClick={() => openResult(`/shop/product/${product._id}`)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-cream"
                    >
                      <img
                        src={product.image}
                        alt=""
                        className="size-10 rounded-lg bg-sand object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-bold text-ink">
                          {product.title}
                        </span>
                        <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">
                          {brandLabel(product.brand)}
                        </span>
                      </span>
                      <span className="text-[11px] font-extrabold text-ink">
                        {formatMoney(effectivePrice(product))}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-2 py-6 text-center text-[11px] text-muted-foreground">
                    No products matched “{query.trim()}”. Try a broader term.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={submitSearch}
                className="flex w-full items-center justify-between border-t border-line bg-cream px-5 py-3 text-[11px] font-extrabold text-ink hover:bg-sand"
              >
                See all results for “{query.trim()}”
                <ArrowRight size={13} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MegaMenu() {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function scheduleClose() {
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  }
  function cancelClose() {
    clearTimeout(closeTimer.current);
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-extrabold transition-colors",
          open ? "bg-ink text-cream" : "text-ink hover:bg-sand"
        )}
      >
        <LayoutGrid size={13} /> All categories
        <ChevronDown size={12} className={cn("transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+10px)] z-[60] w-[min(92vw,980px)] overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_40px_100px_-35px_rgba(11,13,15,0.45)] animate-scale-in">
          <div className="grid lg:grid-cols-[1fr_300px]">
            <div className="grid grid-cols-2 gap-1 p-4">
              {CATEGORY_GROUPS.map((group) => (
                <Link
                  key={group.slug}
                  to={`/shop/category/${group.slug}`}
                  className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-cream"
                  onClick={() => setOpen(false)}
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-105"
                    style={{ background: group.accent, color: group.ink }}
                  >
                    <CategoryIcon slug={group.slug} size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-[12px] font-extrabold text-ink">
                      {group.label}
                      <ArrowRight size={10} className="opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                    <span className="block truncate text-[10px] text-muted-foreground">
                      {group.tagline}
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="relative hidden overflow-hidden bg-ink p-6 text-cream lg:block">
              <div className="absolute -right-10 -top-10 size-40 rounded-full bg-ember/25 blur-2xl" />
              <div className="absolute -bottom-12 -left-4 size-44 rounded-full bg-gold/15 blur-2xl" />
              <p className="relative eyebrow text-cream/50">The weekly edit</p>
              <h3 className="relative mt-3 font-display text-[32px] leading-[1] text-cream">
                Big savings.
                <br />
                Zero compromise.
              </h3>
              <p className="relative mt-3 text-[11.5px] leading-relaxed text-cream/60">
                Hand-picked markdowns across every department, refreshed every Friday.
              </p>
              <Link
                to="/shop/listing?sort=discount"
                onClick={() => setOpen(false)}
                className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-ember px-4 py-2.5 text-[11px] font-extrabold text-white transition-colors hover:bg-ember-dark"
              >
                Shop the sale <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AccountMenu() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const initials = (user?.userName || "BuyIT").slice(0, 2).toUpperCase();

  function handleLogout() {
    dispatch(logoutUser());
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full p-0.5 pr-1 transition-colors hover:bg-sand"
          aria-label="Open account menu"
        >
          <Avatar className="size-8 border border-line">
            <AvatarFallback className="bg-ink text-[10px] font-extrabold text-cream">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-left xl:block">
            <span className="block max-w-24 truncate text-[10.5px] font-extrabold leading-tight text-ink">
              {user?.userName}
            </span>
            <span className="block text-[9px] text-muted-foreground">My account</span>
          </span>
          <ChevronDown size={12} className="hidden text-muted-foreground xl:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl border-line p-2 shadow-lift">
        <DropdownMenuLabel className="px-2 py-2">
          <span className="block text-[11px] font-extrabold text-ink">
            {user?.userName}
          </span>
          <span className="mt-0.5 block truncate text-[10px] font-normal text-muted-foreground">
            {user?.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/shop/account")} className="gap-2.5 rounded-lg py-2 text-[11.5px] font-semibold">
          <UserCog size={15} /> Account overview
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/shop/account?tab=orders")} className="gap-2.5 rounded-lg py-2 text-[11.5px] font-semibold">
          <Package size={15} /> My orders
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/shop/wishlist")} className="gap-2.5 rounded-lg py-2 text-[11.5px] font-semibold">
          <Heart size={15} /> Wishlist
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/shop/account?tab=addresses")} className="gap-2.5 rounded-lg py-2 text-[11.5px] font-semibold">
          <MapPin size={15} /> Saved addresses
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="gap-2.5 rounded-lg py-2 text-[11.5px] font-semibold text-red-600 focus:text-red-600">
          <LogOut size={15} /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileMenu({ open, setOpen }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function go(path) {
    setOpen(false);
    navigate(path);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-[88vw] max-w-sm gap-0 border-r border-line bg-cream p-0">
        <SheetHeader className="border-b border-line bg-white px-5 py-4 pr-12">
          <SheetTitle className="sr-only">BuyIT navigation</SheetTitle>
          <BrandLogo />
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <button
            type="button"
            onClick={() => go("/shop/listing")}
            className="mb-3 flex w-full items-center gap-3 rounded-xl bg-ink px-4 py-3 text-left text-cream"
          >
            <LayoutGrid size={17} className="text-gold" />
            <span className="text-[12px] font-extrabold">Shop everything</span>
            <ArrowRight size={14} className="ml-auto" />
          </button>

          <p className="mb-2 px-2 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
            Departments
          </p>
          <div className="grid grid-cols-2 gap-1">
            {CATEGORY_GROUPS.map((group) => (
              <button
                key={group.slug}
                type="button"
                onClick={() => go(`/shop/category/${group.slug}`)}
                className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-white"
              >
                <span
                  className="grid size-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: group.accent, color: group.ink }}
                >
                  <CategoryIcon slug={group.slug} size={15} />
                </span>
                <span className="text-[11px] font-bold leading-tight text-ink">
                  {group.shortLabel}
                </span>
              </button>
            ))}
          </div>

          <div className="my-4 h-px bg-line" />
          <p className="mb-2 px-2 text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-muted-foreground">
            Your account
          </p>
          <div className="space-y-1">
            {[
              { label: "Account overview", icon: UserCog, path: "/shop/account" },
              { label: "My orders", icon: Package, path: "/shop/account?tab=orders" },
              { label: "Wishlist", icon: Heart, path: "/shop/wishlist" },
              { label: "Saved addresses", icon: MapPin, path: "/shop/account?tab=addresses" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.path)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white"
              >
                <item.icon size={16} className="text-muted-foreground" />
                <span className="text-[12px] font-semibold text-ink">{item.label}</span>
                <ChevronDown size={13} className="-rotate-90 text-muted-foreground ml-auto" />
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-line bg-white p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <Avatar className="size-9">
              <AvatarFallback className="bg-ink text-[10px] font-extrabold text-cream">
                {(user?.userName || "B").slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-extrabold text-ink">{user?.userName}</p>
              <p className="truncate text-[9.5px] text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              dispatch(logoutUser());
              toast("You have been logged out");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-[11px] font-bold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function HeaderRightContent() {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const wishlist = useSelector((state) => state.wishlist.items);
  const [openCartSheet, setOpenCartSheet] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user?.id) dispatch(fetchCartItems(user.id));
  }, [dispatch, user?.id]);

  const cartCount = (cartItems?.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <div className="flex items-center gap-0.5 sm:gap-1.5">
      <Link
        to="/shop/wishlist"
        aria-label={`Wishlist, ${wishlist.length} items`}
        className="relative grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
      >
        <Heart size={18} strokeWidth={1.8} />
        {wishlist.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-[16px] place-items-center rounded-full bg-ember px-1 text-[8.5px] font-extrabold leading-4 text-white">
            {wishlist.length > 99 ? "99+" : wishlist.length}
          </span>
        )}
      </Link>

      <Sheet open={openCartSheet} onOpenChange={setOpenCartSheet}>
        <button
          type="button"
          onClick={() => setOpenCartSheet(true)}
          aria-label={`Shopping bag, ${cartCount} items`}
          className="relative grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
        >
          <ShoppingBag size={18} strokeWidth={1.8} />
          {cartCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-[16px] place-items-center rounded-full bg-ink px-1 text-[8.5px] font-extrabold leading-4 text-cream">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </button>
        <UserCartWrapper
          setOpenCartSheet={setOpenCartSheet}
          cartItems={cartItems?.items?.length ? cartItems.items : []}
        />
      </Sheet>

      <span className="mx-1 hidden h-5 w-px bg-line sm:block" />

      <AccountMenu />
    </div>
  );
}

function MenuItems() {
  const location = useLocation();

  return (
    <div className="flex items-center gap-0.5">
      <MegaMenu key={location.pathname} />
      {NAV_GROUPS.slice(1).map((group) => {
        const active = location.pathname === `/shop/category/${group.slug}`;
        return (
          <Link
            key={group.slug}
            to={`/shop/category/${group.slug}`}
            className={cn(
              "relative rounded-full px-2.5 py-2 text-[11.5px] font-bold transition-colors",
              active ? "text-ember-dark" : "text-ink/70 hover:text-ink"
            )}
          >
            {group.shortLabel === "Pantry" ? "Grocery" : group.label}
            {active && (
              <span className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-ember" />
            )}
          </Link>
        );
      })}
      <Link
        to="/shop/listing?sort=discount"
        className="ml-1 inline-flex items-center gap-1 rounded-full bg-ember-soft px-2.5 py-1.5 text-[11px] font-extrabold text-ember-dark transition-colors hover:bg-ember hover:text-white"
      >
        <Sparkles size={11} /> Deals
      </Link>
      <Link
        to="/shop/listing?sort=newest"
        className="rounded-full px-2.5 py-1.5 text-[11px] font-bold text-ink/70 transition-colors hover:text-ink"
      >
        New in
      </Link>
    </div>
  );
}

function ShoppingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <AnnouncementBar />

      <div
        className={cn(
          "border-b border-line/80 bg-cream/95 backdrop-blur-xl transition-shadow duration-300",
          scrolled && "shadow-[0_8px_30px_-24px_rgba(11,13,15,0.4)]"
        )}
      >
        <div className="container-shell">
          <div className="flex h-[64px] items-center gap-3 lg:gap-7">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 shrink-0 rounded-full lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </Button>

            <BrandLogo className="shrink-0" />

            <div className="mx-auto hidden w-full max-w-xl flex-1 lg:block">
              <SearchBar />
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <HeaderRightContent />
            </div>
          </div>

          <div className="pb-3 lg:hidden">
            <SearchBar mobile />
          </div>
        </div>
      </div>

      <div className="hidden border-b border-line/70 bg-white/85 backdrop-blur-xl lg:block">
        <div className="container-shell flex h-10 items-center">
          <MenuItems />
          <div className="ml-auto flex items-center gap-3 text-[10px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Truck size={12} className="text-success" /> Free delivery over $50
            </span>
            <span className="h-3 w-px bg-line" />
            <button
              type="button"
              onClick={() => navigate("/shop/account?tab=orders")}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
            >
              <Package size={12} /> Track order
            </button>
          </div>
        </div>
      </div>

      <MobileMenu open={mobileOpen} setOpen={setMobileOpen} />
    </header>
  );
}

export default ShoppingHeader;
