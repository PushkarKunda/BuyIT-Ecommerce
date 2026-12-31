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
      <nav className="mb-4 flex items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">Wishlist</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-2 flex items-center gap-3 text-[32px] font-bold leading-[1.03] text-ink sm:text-[44px]">
            Your wishlist
            <span className="rounded-lg bg-mist px-3 py-1 text-[15px] font-bold text-muted-foreground">
              {wishlist.length}
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Products you’ve saved.
          </p>
        </div>

        {wishlist.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddAll}
              disabled={addingAll}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink disabled:opacity-60"
            >
              <ShoppingBag size={14} />
              {addingAll ? "Adding…" : "Add all to bag"}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[14px] font-semibold text-muted-foreground transition-colors hover:border-red-200 hover:text-red-600"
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

          <div className="mt-10 flex items-start gap-2.5 rounded-2xl border border-line bg-mist p-4">
            <Sparkles size={16} className="mt-0.5 shrink-0 text-ember-dark" />
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-ink">Good to know.</span> Saved
              items are stored on this device. Add them to your bag to reserve
              stock — checkout is where everything is confirmed.
            </p>
          </div>

          {recentlyViewed.length > 0 && (
            <section className="mt-14">
              <SectionHeading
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
