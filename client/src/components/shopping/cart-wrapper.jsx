import { useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Truck } from "lucide-react";
import {
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "../ui/sheet";
import { Button } from "../ui/button";
import UserCartItemsContent from "./cart-items";
import { cartSubtotal, FREE_SHIPPING_THRESHOLD, totalsFor } from "@/lib/coupons";
import { formatMoney } from "@/lib/product";

function UserCartWrapper({ cartItems, setOpenCartSheet }) {
  const navigate = useNavigate();
  const totals = totalsFor(cartItems);
  const progress = Math.min(100, (cartSubtotal(cartItems) / FREE_SHIPPING_THRESHOLD) * 100);

  function go(path) {
    navigate(path);
    setOpenCartSheet(false);
  }

  return (
    <SheetContent className="w-full gap-0 border-l border-line bg-mist p-0 sm:max-w-[430px]">
      <SheetHeader className="border-b border-line bg-white px-5 py-5 pr-12">
        <SheetTitle className="flex items-center gap-2 text-[17px] font-bold">
          <ShoppingBag size={18} /> Your bag
          <span className="rounded-lg bg-mist px-2 py-0.5 text-[14px] font-semibold text-muted-foreground">
            {cartItems?.length || 0}
          </span>
        </SheetTitle>
        <SheetDescription className="text-xs">
          Carefully picked. Easily returned.
        </SheetDescription>
      </SheetHeader>

      {cartItems && cartItems.length > 0 ? (
        <>
          <div className="border-b border-line bg-white px-5 py-3">
            <div className="flex items-center justify-between text-[14px] font-semibold">
              <span className="flex items-center gap-1.5 text-ink">
                <Truck size={13} className="text-ember-dark" />
                {totals.freeShippingRemaining > 0
                  ? `${formatMoney(totals.freeShippingRemaining)} away from free delivery`
                  : "Free delivery unlocked"}
              </span>
              <span className="text-muted-foreground">{formatMoney(FREE_SHIPPING_THRESHOLD)}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
              <div
                className="h-full rounded-full bg-ember transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5">
            <div className="divide-y divide-line">
              {cartItems.map((item) => (
                <UserCartItemsContent key={item.productId} cartItem={item} compact />
              ))}
            </div>
          </div>

          <div className="border-t border-line bg-white p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold">{formatMoney(totals.subtotal)}</span>
            </div>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Delivery and savings calculated at checkout.
            </p>
            <div className="mt-4 grid gap-2">
              <Button
                onClick={() => go("/shop/checkout")}
                className="h-11 w-full rounded-xl bg-ember text-[15px] font-bold text-ink hover:bg-ink hover:text-white"
              >
                Checkout <ArrowRight size={15} />
              </Button>
              <Button
                variant="outline"
                onClick={() => go("/shop/cart")}
                className="h-10 w-full rounded-xl border-line text-[14px] font-semibold"
              >
                View full bag
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-mist text-ink">
            <ShoppingBag size={26} strokeWidth={1.5} />
          </span>
          <h3 className="mt-5 text-lg font-bold">Your bag is empty</h3>
          <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-muted-foreground">
            Discover something worth keeping. New arrivals land every week.
          </p>
          <Button
            onClick={() => go("/shop/listing")}
            className="mt-6 rounded-lg bg-ink px-5 text-[14px] font-bold hover:bg-ember hover:text-ink"
          >
            Start shopping <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </SheetContent>
  );
}

export default UserCartWrapper;
