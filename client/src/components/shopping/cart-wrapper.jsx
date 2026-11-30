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
    <SheetContent className="w-full gap-0 border-l border-line bg-cream p-0 sm:max-w-[430px]">
      <SheetHeader className="border-b border-line bg-white px-5 py-5 pr-12">
        <SheetTitle className="flex items-center gap-2 text-[17px] font-extrabold tracking-[-0.03em]">
          <ShoppingBag size={18} /> Your bag
          <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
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
            <div className="flex items-center justify-between text-[10.5px] font-semibold">
              <span className="flex items-center gap-1.5 text-ink">
                <Truck size={13} className="text-ember" />
                {totals.freeShippingRemaining > 0
                  ? `${formatMoney(totals.freeShippingRemaining)} away from free delivery`
                  : "Free delivery unlocked"}
              </span>
              <span className="text-muted-foreground">{formatMoney(FREE_SHIPPING_THRESHOLD)}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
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
              <span className="text-lg font-extrabold tracking-[-0.03em]">{formatMoney(totals.subtotal)}</span>
            </div>
            <p className="mt-1 text-[10.5px] text-muted-foreground">
              Delivery and savings calculated at checkout.
            </p>
            <div className="mt-4 grid gap-2">
              <Button
                onClick={() => go("/shop/checkout")}
                className="h-11 w-full rounded-xl bg-ember text-[12.5px] font-extrabold text-white shadow-glow hover:bg-ember-dark"
              >
                Checkout <ArrowRight size={15} />
              </Button>
              <Button
                variant="outline"
                onClick={() => go("/shop/cart")}
                className="h-10 w-full rounded-xl border-line text-[12px] font-bold"
              >
                View full bag
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-sand text-ink">
            <ShoppingBag size={26} strokeWidth={1.5} />
          </span>
          <h3 className="mt-5 text-lg font-extrabold tracking-[-0.03em]">Your bag is empty</h3>
          <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-muted-foreground">
            Discover something worth keeping. New arrivals land every week.
          </p>
          <Button
            onClick={() => go("/shop/listing")}
            className="mt-6 rounded-full bg-ink px-5 text-[12px] font-extrabold hover:bg-ember"
          >
            Start shopping <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </SheetContent>
  );
}

export default UserCartWrapper;
