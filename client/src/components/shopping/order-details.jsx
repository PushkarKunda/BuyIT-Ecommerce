import { Banknote, Check, CreditCard, MapPin, Package, Truck } from "lucide-react";

import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/product";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function statusTone(status = "") {
  const value = status.toLowerCase();
  if (value === "confirmed" || value === "delivered")
    return "bg-success/10 text-success";
  if (value === "rejected" || value === "cancelled")
    return "bg-red-50 text-red-600";
  return "bg-ember-soft text-ember-dark";
}

function ShoppingOrderDetailsView({ orderDetails }) {
  const items = orderDetails?.cartItems || [];
  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const confirmed = ["confirmed", "delivered"].includes(
    String(orderDetails?.orderStatus || "").toLowerCase()
  );

  return (
    <DialogContent className="max-h-[90vh] gap-0 overflow-hidden rounded-2xl border-line p-0 sm:max-w-[640px]">
      <DialogHeader className="border-b border-line bg-cream/50 px-5 py-4 pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <DialogTitle className="text-[16px] font-extrabold tracking-[-0.03em] text-ink">
            Order details
          </DialogTitle>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide",
              statusTone(orderDetails?.orderStatus)
            )}
          >
            {orderDetails?.orderStatus || "pending"}
          </span>
        </div>
        <DialogDescription className="text-[10.5px] font-semibold text-muted-foreground">
          #{String(orderDetails?._id || "").slice(-10).toUpperCase()} ·{" "}
          {formatDate(orderDetails?.orderDate)}
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[calc(90vh-88px)] space-y-5 overflow-y-auto p-5">
        {/* Timeline */}
        <div className="flex items-center gap-1.5 rounded-xl border border-line bg-white p-3">
          {[
            { label: "Placed", done: true, icon: Package },
            { label: "Confirmed", done: confirmed, icon: Check },
            { label: "On its way", done: false, icon: Truck },
            { label: "Delivered", done: false, icon: MapPin },
          ].map((step, index) => (
            <div key={step.label} className="flex flex-1 items-center gap-1.5">
              <div className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full",
                    step.done
                      ? "bg-success text-white"
                      : "border border-line bg-cream text-muted-foreground"
                  )}
                >
                  <step.icon size={12} />
                </span>
                <span
                  className={cn(
                    "text-[8px] font-extrabold uppercase tracking-wide",
                    step.done ? "text-ink" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {index < 3 && (
                <span
                  className={cn(
                    "mb-3 h-px flex-1",
                    step.done ? "bg-success/40" : "bg-line"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Items */}
        <div>
          <p className="mb-2 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
            Items ({items.length})
          </p>
          <div className="divide-y divide-line rounded-xl border border-line bg-white px-3">
            {items.map((item, index) => (
              <div key={`${item.productId}-${index}`} className="flex items-center gap-3 py-3">
                <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-bold text-ink">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Qty {item.quantity} · {formatMoney(item.price)} each
                  </p>
                </div>
                <span className="text-[11.5px] font-extrabold text-ink">
                  {formatMoney(Number(item.price || 0) * Number(item.quantity || 1))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Address + payment */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              <MapPin size={11} className="text-ember" /> Delivery address
            </p>
            <p className="mt-2 text-[11.5px] font-bold leading-relaxed text-ink">
              {orderDetails?.addressInfo?.address}
            </p>
            <p className="text-[10.5px] text-muted-foreground">
              {[orderDetails?.addressInfo?.city, orderDetails?.addressInfo?.pincode]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {orderDetails?.addressInfo?.phone && (
              <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                {orderDetails.addressInfo.phone}
              </p>
            )}
            {orderDetails?.addressInfo?.notes && (
              <p className="mt-1 text-[9.5px] italic text-muted-foreground">
                “{orderDetails.addressInfo.notes}”
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              {orderDetails?.paymentMethod === "cod" ? (
                <Banknote size={11} className="text-success" />
              ) : (
                <CreditCard size={11} className="text-ember" />
              )}
              Payment
            </p>
            <p className="mt-2 text-[11.5px] font-bold capitalize text-ink">
              {orderDetails?.paymentMethod === "cod"
                ? "Cash on delivery"
                : orderDetails?.paymentMethod || "—"}
            </p>
            <p className="text-[10.5px] capitalize text-muted-foreground">
              Status: {orderDetails?.paymentStatus || "pending"}
            </p>
            {orderDetails?.paymentId && (
              <p className="mt-1 break-all text-[9px] text-muted-foreground">
                Ref: {orderDetails.paymentId}
              </p>
            )}
          </div>
        </div>

        {/* Totals */}
        <div className="rounded-xl border border-line bg-cream/50 p-3.5">
          <div className="flex justify-between text-[11px]">
            <span className="text-muted-foreground">Items subtotal</span>
            <span className="font-bold text-ink">{formatMoney(subtotal)}</span>
          </div>
          <div className="mt-1.5 flex justify-between text-[11px]">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-bold text-success">Included</span>
          </div>
          <div className="mt-2 flex items-end justify-between border-t border-line pt-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
              Order total
            </span>
            <span className="text-[18px] font-extrabold tracking-[-0.04em] text-ink">
              {formatMoney(orderDetails?.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}

export default ShoppingOrderDetailsView;
