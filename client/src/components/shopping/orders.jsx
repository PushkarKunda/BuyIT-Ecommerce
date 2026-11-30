import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Banknote,
  ChevronRight,
  CreditCard,
  Package,
  Truck,
} from "lucide-react";

import { Dialog } from "../ui/dialog";
import ShoppingOrderDetailsView from "./order-details";
import EmptyState from "./empty-state";
import { cn } from "@/lib/utils";
import {
  getAllOrdersByUserId,
  getOrderDetails,
  resetOrderDetails,
} from "@/store/shop/order-slice";
import { formatMoney } from "@/lib/product";

function statusTone(status = "") {
  const value = status.toLowerCase();
  if (value === "confirmed" || value === "delivered")
    return "bg-success/10 text-success";
  if (value === "rejected" || value === "cancelled")
    return "bg-red-50 text-red-600";
  return "bg-ember-soft text-ember-dark";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function OrderCard({ order, onView }) {
  const items = order?.cartItems || [];
  const itemCount = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-cream/40 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              Order
            </p>
            <p className="text-[11px] font-extrabold text-ink">
              #{String(order?._id || "").slice(-8).toUpperCase()}
            </p>
          </div>
          <div className="hidden h-7 w-px bg-line sm:block" />
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              Placed
            </p>
            <p className="text-[11px] font-bold text-ink">
              {formatDate(order?.orderDate)}
            </p>
          </div>
          <div className="hidden h-7 w-px bg-line sm:block" />
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              Payment
            </p>
            <p className="flex items-center gap-1 text-[11px] font-bold capitalize text-ink">
              {order?.paymentMethod === "cod" ? (
                <Banknote size={11} className="text-success" />
              ) : (
                <CreditCard size={11} className="text-muted-foreground" />
              )}
              {order?.paymentMethod === "cod" ? "Cash on delivery" : order?.paymentMethod}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] font-extrabold uppercase tracking-wide",
            statusTone(order?.orderStatus)
          )}
        >
          <Truck size={10} /> {order?.orderStatus || "pending"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-4 px-4 py-4">
        <div className="flex -space-x-2">
          {items.slice(0, 4).map((item, index) => (
            <div
              key={`${item.productId}-${index}`}
              className="size-12 overflow-hidden rounded-xl border-2 border-white bg-sand"
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ))}
          {items.length > 4 && (
            <div className="grid size-12 place-items-center rounded-xl border-2 border-white bg-sand text-[10px] font-extrabold text-muted-foreground">
              +{items.length - 4}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[11.5px] font-bold text-ink">
            {items[0]?.title || "Your order"}
            {items.length > 1 ? ` + ${items.length - 1} more` : ""}
          </p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
            {order?.addressInfo?.city || "Delivery address on file"}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              Total
            </p>
            <p className="text-[14px] font-extrabold tracking-[-0.03em] text-ink">
              {formatMoney(order?.totalAmount)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onView(order?._id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-[10.5px] font-extrabold text-cream transition-colors hover:bg-ember"
          >
            Details <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </article>
  );
}

function ShoppingOrders() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { orderList, orderDetails } = useSelector((state) => state.shopOrder);

  useEffect(() => {
    if (user?.id) dispatch(getAllOrdersByUserId(user.id));
  }, [dispatch, user?.id]);

  const orders = useMemo(
    () =>
      [...(orderList || [])].sort(
        (a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0)
      ),
    [orderList]
  );

  function handleView(id) {
    dispatch(getOrderDetails(id));
  }

  function handleOpenChange(value) {
    if (!value) dispatch(resetOrderDetails());
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you place your first order it will appear here, with live status and tracking."
        actionLabel="Find something you’ll love"
        actionTo="/shop/listing"
      />
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[12.5px] font-extrabold text-ink">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            Newest first · tap details to track an order
          </p>
        </div>
        <Link
          to="/shop/listing"
          className="inline-flex items-center gap-1 text-[10.5px] font-bold text-ember hover:underline"
        >
          Shop again <ArrowRight size={12} />
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {orders.map((order) => (
          <OrderCard key={order._id} order={order} onView={handleView} />
        ))}
      </div>

      <Dialog open={Boolean(orderDetails)} onOpenChange={handleOpenChange}>
        {orderDetails && <ShoppingOrderDetailsView orderDetails={orderDetails} />}
      </Dialog>
    </>
  );
}

export default ShoppingOrders;
