import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import ProductCard from "@/components/shopping/product-card";
import EmptyState from "@/components/shopping/empty-state";
import ProductRail from "@/components/shopping/product-rail";
import SectionHeading from "@/components/shopping/section-heading";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { clearWishlist } from "@/store/shop/wishlist-slice";
import { isOutOfStock } from "@/lib/product";

function ShoppingWishlist() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const wishlist = useSelector((state) => state.wishlist.items);
  const recentlyViewed = useSelector((state) => state.browse.recentlyViewed);
  const [addingAll, setAddingAll] = useState(false);

  async function handleAddAll() {
    const available = wishlist.filter((item) => !isOutOfStock(item));
    if (!available.length) {
      toast.error("Nothing here is in stock right now");
      return;
    }
    setAddingAll(true);
    let added = 0;
    for (const item of available) {
      // Sequential so the server cart merges quantities predictably.
      // eslint-disable-next-line no-await-in-loop
      const result = await dispatch(
        addToCart({ userId: user?.id, productId: item._id, quantity: 1 })
      );
      if (result?.payload?.success) added += 1;
    }
    await dispatch(fetchCartItems(user?.id));
    setAddingAll(false);
    toast.success(`${added} ${added === 1 ? "item" : "items"} added to your bag`);
  }

  function handleClear() {
    dispatch(clearWishlist());
    toast("Wishlist cleared");
  }

  return (
    <div className="container-shell pb-16 pt-6 sm:pt-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Wishlist</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <span className="h-px w-6 bg-ink/25" />
            Saved for later
          </p>
          <h1 className="mt-2 flex items-center gap-3 text-[32px] font-extrabold leading-[1.03] tracking-[-0.055em] text-ink sm:text-[44px]">
            Your wishlist
            <span className="rounded-full bg-sand px-3 py-1 text-[13px] font-extrabold tracking-normal text-muted-foreground">
              {wishlist.length}
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted-foreground">
            Pieces you’re keeping an eye on. Prices and availability update live,
            so save the good ones before they go.
          </p>
        </div>

        {wishlist.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddAll}
              disabled={addingAll}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[11.5px] font-extrabold text-cream transition-colors hover:bg-ember disabled:opacity-60"
            >
              <ShoppingBag size={14} />
              {addingAll ? "Adding…" : "Add all to bag"}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[11.5px] font-bold text-muted-foreground transition-colors hover:border-red-200 hover:text-red-600"
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        )}
      </div>

      {wishlist.length === 0 ? (
        <>
          <div className="mt-8">
            <EmptyState
              icon={Heart}
              title="Nothing saved yet"
              description="Tap the heart on any product to keep it here. Your wishlist stays with you across visits."
              actionLabel="Discover something"
              actionTo="/shop/listing"
            />
          </div>
          {recentlyViewed.length > 0 && (
            <section className="mt-14">
              <SectionHeading
                eyebrow="Fresh inspiration"
                title="Recently viewed"
                actionLabel="Shop all"
                actionTo="/shop/listing"
              />
              <div className="mt-6">
                <ProductRail products={recentlyViewed.slice(0, 8)} />
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
            {wishlist.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          <div className="mt-10 flex items-start gap-2.5 rounded-2xl border border-line bg-cream/60 p-4">
            <Sparkles size={16} className="mt-0.5 shrink-0 text-ember" />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-bold text-ink">Good to know.</span> Saved
              items are stored on this device. Add them to your bag to reserve
              stock — checkout is where everything is confirmed.
            </p>
          </div>

          {recentlyViewed.length > 0 && (
            <section className="mt-14">
              <SectionHeading
                eyebrow="Keep browsing"
                title="Recently viewed"
                actionLabel="Shop all"
                actionTo="/shop/listing"
              />
              <div className="mt-6">
                <ProductRail products={recentlyViewed.slice(0, 8)} />
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default ShoppingWishlist;
