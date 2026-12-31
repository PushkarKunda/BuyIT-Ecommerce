import { useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Bookmark,
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Address from "@/components/shopping/address";
import ShoppingOrders from "@/components/shopping/orders";
import ProductCard from "@/components/shopping/product-card";
import EmptyState from "@/components/shopping/empty-state";
import { getAllOrdersByUserId } from "@/store/shop/order-slice";
import { fetchAllAddresses } from "@/store/shop/address-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { removeSavedItem } from "@/store/shop/commerce-extras-slice";
import { formatMoney } from "@/lib/product";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "saved", label: "Saved for later", icon: Bookmark },
];

function StatCard({ icon: Icon, label, value, hint, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left transition-all hover:border-ink/20"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-ink transition-colors group-hover:bg-ink group-hover:text-white">
        <Icon size={17} />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-bold text-muted-foreground">
          {label}
        </span>
        <span className="mt-0.5 block text-[17px] font-bold leading-none text-ink">
          {value}
        </span>
        {hint && (
          <span className="mt-0.5 block truncate text-[14px] text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
    </button>
  );
}

function SavedRow({ item }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  function addToBag() {
    dispatch(
      addToCart({ userId: user?.id, productId: item._id, quantity: 1 })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        dispatch(removeSavedItem(item._id));
        toast.success("Moved to your bag", { description: item.title });
      } else {
        toast.error("Could not add this item");
      }
    });
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <Link
        to={`/shop/product/${item._id}`}
        className="size-14 shrink-0 overflow-hidden rounded-xl bg-mist"
      >
        <img src={item.image} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to={`/shop/product/${item._id}`}
          className="line-clamp-2 text-[14px] font-semibold leading-snug text-ink hover:text-ember-dark"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 text-[14px] font-bold text-ink">
          {formatMoney(item.salePrice > 0 ? item.salePrice : item.price)}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={addToBag}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-ink px-2.5 text-[14px] font-bold text-white transition-colors hover:bg-ember hover:text-ink"
        >
          <ShoppingBag size={11} /> Add
        </button>
        <button
          type="button"
          onClick={() => dispatch(removeSavedItem(item._id))}
          className="inline-flex items-center gap-1 text-[14px] font-semibold text-muted-foreground hover:text-red-600"
        >
          <Trash2 size={10} /> Remove
        </button>
      </div>
    </div>
  );
}

function ShoppingAccount() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);
  const { orderList } = useSelector((state) => state.shopOrder);
  const { addressList } = useSelector((state) => state.shopAddress);
  const wishlist = useSelector((state) => state.wishlist.items);
  const savedForLater = useSelector((state) => state.commerceExtras.savedForLater);

  const tabParam = searchParams.get("tab");
  const activeTab = TABS.some((tab) => tab.id === tabParam)
    ? tabParam
    : "overview";

  useEffect(() => {
    if (user?.id) {
      dispatch(getAllOrdersByUserId(user.id));
      dispatch(fetchAllAddresses(user.id));
    }
  }, [dispatch, user?.id]);

  const orders = useMemo(
    () =>
      [...(orderList || [])].sort(
        (a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0)
      ),
    [orderList]
  );

  const recentOrder = orders[0];
  const initials = (user?.userName || "BuyIT").slice(0, 2).toUpperCase();

  function changeTab(value) {
    setSearchParams(value === "overview" ? {} : { tab: value });
  }

  return (
    <div className="container-shell pb-16 pt-6 sm:pt-8">
      <nav className="mb-4 flex items-center gap-1.5 text-[14px] font-semibold text-muted-foreground">
        <Link to="/shop/home" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink">My account</span>
      </nav>

      {/* Profile banner */}
      <div className="relative overflow-hidden rounded-lg bg-ink px-5 py-6 text-white sm:px-8 sm:py-7">
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/10 text-[17px] font-bold text-white ring-1 ring-white/20">
              {initials}
            </span>
            <div>
              <h1 className="mt-1 text-[26px] font-bold leading-none text-white sm:text-[32px]">
                {user?.userName || "Welcome back"}
              </h1>
              <p className="mt-1.5 text-[14px] font-medium text-white/75">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => changeTab("orders")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-mist px-4 text-[14px] font-bold text-ink transition-colors hover:bg-ember hover:text-ink"
            >
              Track an order <ArrowRight size={12} />
            </button>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Orders", value: orders.length },
            { label: "Wishlist", value: wishlist.length },
            { label: "Addresses", value: addressList.length },
            { label: "Saved items", value: savedForLater.length },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white/[0.06] px-3 py-2 ring-1 ring-white/10"
            >
              <p className="text-[13px] font-bold text-white/75">
                {item.label}
              </p>
              <p className="mt-0.5 text-[18px] font-bold leading-none text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={changeTab} className="mt-6">
        <TabsList
          variant="line"
          className="hide-scrollbar h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b border-line pb-0"
        >
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="h-auto shrink-0 gap-1.5 rounded-none px-3 py-2.5 text-[14px] font-bold after:bottom-0"
            >
              <tab.icon size={13} />
              {tab.label}
              {tab.id === "wishlist" && wishlist.length > 0 && (
                <span className="rounded-lg bg-mist px-1.5 py-0.5 text-[13px] font-bold text-muted-foreground">
                  {wishlist.length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="pt-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              icon={Package}
              label="Orders"
              value={orders.length}
              hint="View history & tracking"
              onClick={() => changeTab("orders")}
            />
            <StatCard
              icon={Heart}
              label="Wishlist"
              value={wishlist.length}
              hint="Pieces you’re watching"
              onClick={() => changeTab("wishlist")}
            />
            <StatCard
              icon={MapPin}
              label="Addresses"
              value={addressList.length}
              hint="Manage delivery spots"
              onClick={() => changeTab("addresses")}
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center gap-2">
                <UserRound size={15} className="text-ember-dark" />
                <h2 className="text-[15px] font-bold text-ink">
                  Account details
                </h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-mist p-3">
                  <p className="text-[13px] font-bold text-muted-foreground">
                    Name
                  </p>
                  <p className="mt-1 text-[14px] font-semibold text-ink">
                    {user?.userName || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-mist p-3">
                  <p className="text-[13px] font-bold text-muted-foreground">
                    Email
                  </p>
                  <p className="mt-1 truncate text-[14px] font-semibold text-ink">
                    {user?.email || "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-mist p-3">
                  <p className="text-[13px] font-bold text-muted-foreground">
                    Account type
                  </p>
                  <p className="mt-1 text-[14px] font-semibold capitalize text-ink">
                    {user?.role || "Customer"}
                  </p>
                </div>
                <div className="rounded-xl bg-mist p-3">
                  <p className="text-[13px] font-bold text-muted-foreground">
                    Security
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[14px] font-semibold text-success">
                    <ShieldCheck size={12} /> Protected
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-bold text-ink">
                    Latest order
                  </h2>
                  {recentOrder && (
                    <button
                      type="button"
                      onClick={() => changeTab("orders")}
                      className="text-[14px] font-semibold text-ember-dark hover:underline"
                    >
                      View all
                    </button>
                  )}
                </div>
                {recentOrder ? (
                  <div className="mt-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex -space-x-2">
                        {(recentOrder.cartItems || []).slice(0, 3).map((item, index) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="size-9 overflow-hidden rounded-lg border-2 border-white bg-mist"
                          >
                            <img
                              src={item.image}
                              alt=""
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-ink">
                          #{String(recentOrder._id).slice(-8).toUpperCase()}
                        </p>
                        <p className="text-[14px] capitalize text-muted-foreground">
                          {recentOrder.orderStatus} ·{" "}
                          {formatMoney(recentOrder.totalAmount)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => changeTab("orders")}
                      className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line text-[14px] font-semibold text-ink hover:bg-mist"
                    >
                      Track this order <ArrowRight size={11} />
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-line bg-mist p-4 text-center">
                    <p className="text-[14px] font-semibold text-ink">No orders yet</p>
                    <p className="mt-1 text-[14px] text-muted-foreground">
                      Your first find is waiting.
                    </p>
                    <Link
                      to="/shop/listing"
                      className="mt-2 inline-flex items-center gap-1 text-[14px] font-bold text-ember-dark hover:underline"
                    >
                      Shop now <ArrowRight size={11} />
                    </Link>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-line bg-mist p-4">
                <p className="text-[14px] font-bold text-ink">
                  Need to change something?
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
                  Update your delivery address or add a new one before your next
                  order.
                </p>
                <button
                  type="button"
                  onClick={() => changeTab("addresses")}
                  className="mt-2 inline-flex items-center gap-1 text-[14px] font-bold text-ember-dark hover:underline"
                >
                  Manage addresses <ArrowRight size={11} />
                </button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="pt-5">
          <ShoppingOrders />
        </TabsContent>

        <TabsContent value="addresses" className="pt-5">
          <Address />
        </TabsContent>

        <TabsContent value="wishlist" className="pt-5">
          {wishlist.length > 0 ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-bold text-ink">
                  {wishlist.length} saved{" "}
                  {wishlist.length === 1 ? "piece" : "pieces"}
                </p>
                <Link
                  to="/shop/wishlist"
                  className="text-[14px] font-semibold text-ember-dark hover:underline"
                >
                  Open wishlist
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3">
                {wishlist.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart on any product to save it here for later."
              actionLabel="Browse the shop"
              actionTo="/shop/listing"
            />
          )}
        </TabsContent>

        <TabsContent value="saved" className="pt-5">
          {savedForLater.length > 0 ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {savedForLater.map((item) => (
                <SavedRow key={item._id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Bookmark}
              title="Nothing saved for later"
              description="Use “Save for later” in your bag to park items you’re not ready to buy."
              actionLabel="Open your bag"
              actionTo="/shop/cart"
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ShoppingAccount;
