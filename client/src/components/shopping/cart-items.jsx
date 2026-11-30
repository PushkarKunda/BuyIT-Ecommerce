import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

import { deleteCartItem, updateCartQuantity } from "@/store/shop/cart-slice";
import { saveForLater } from "@/store/shop/commerce-extras-slice";
import { brandLabel } from "@/lib/catalog";
import { effectivePrice, formatMoney } from "@/lib/product";

function UserCartItemsContent({ cartItem, compact = false }) {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { productList } = useSelector((state) => state.shopProducts);
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);

  function handleUpdateQuantity(getCartItem, typeOfAction) {
    if (typeOfAction === "plus") {
      const current = (cartItems?.items || []).find(
        (item) => item.productId === getCartItem?.productId
      );
      const product = (productList || []).find(
        (item) => item._id === getCartItem?.productId
      );
      if (
        current &&
        product &&
        Number(current.quantity) + 1 > Number(product.totalStock)
      ) {
        toast.error(
          product.totalStock > 0
            ? `Only ${product.totalStock} available for this item`
            : "This item is currently sold out"
        );
        return;
      }
    }

    setPending(true);
    dispatch(
      updateCartQuantity({
        userId: user?.id,
        productId: getCartItem?.productId,
        quantity:
          typeOfAction === "plus"
            ? getCartItem?.quantity + 1
            : getCartItem?.quantity - 1,
      })
    )
      .then((data) => {
        if (data?.payload?.success) {
          toast.success("Bag updated");
        }
      })
      .finally(() => setPending(false));
  }

  function handleCartItemDelete(getCartItem) {
    setPending(true);
    dispatch(
      deleteCartItem({ userId: user?.id, productId: getCartItem?.productId })
    )
      .then((data) => {
        if (data?.payload?.success) {
          toast.success("Removed from bag");
        }
      })
      .finally(() => setPending(false));
  }

  function handleSaveForLater(item) {
    dispatch(
      saveForLater({
        _id: item.productId,
        title: item.title,
        image: item.image,
        price: item.price,
        salePrice: item.salePrice,
      })
    );
    handleCartItemDelete(item);
  }

  const unitPrice = effectivePrice(cartItem);

  return (
    <div className="group flex gap-3.5 py-4">
      <Link
        to={`/shop/product/${cartItem?.productId}`}
        className="shrink-0 overflow-hidden rounded-xl bg-sand"
      >
        <img
          src={cartItem?.image}
          alt={cartItem?.title}
          loading="lazy"
          className="h-[86px] w-[72px] object-cover transition-transform duration-500 group-hover:scale-105 sm:h-[104px] sm:w-[88px]"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
              {brandLabel(cartItem?.brand)}
            </p>
            <Link
              to={`/shop/product/${cartItem?.productId}`}
              className="mt-0.5 line-clamp-2 text-[12.5px] font-bold leading-snug text-ink hover:text-ember-dark"
            >
              {cartItem?.title}
            </Link>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={() => handleCartItemDelete(cartItem)}
            className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            aria-label={`Remove ${cartItem?.title}`}
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex items-center rounded-full border border-line bg-white">
            <button
              type="button"
              disabled={cartItem?.quantity === 1 || pending}
              onClick={() => handleUpdateQuantity(cartItem, "minus")}
              className="grid size-7 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              <Minus size={12} />
            </button>
            <span className="min-w-7 text-center text-[11.5px] font-extrabold tabular-nums">
              {pending ? <Loader2 size={11} className="mx-auto animate-spin" /> : cartItem?.quantity}
            </span>
            <button
              type="button"
              disabled={pending}
              onClick={() => handleUpdateQuantity(cartItem, "plus")}
              className="grid size-7 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-30"
              aria-label="Increase quantity"
            >
              <Plus size={12} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-[13px] font-extrabold text-ink">
              {formatMoney(unitPrice * Number(cartItem?.quantity || 1))}
            </p>
            {unitPrice !== Number(cartItem?.price) && (
              <p className="text-[10.5px] text-muted-foreground line-through">
                {formatMoney(Number(cartItem?.price) * Number(cartItem?.quantity || 1))}
              </p>
            )}
          </div>
        </div>

        {!compact && (
          <button
            type="button"
            onClick={() => handleSaveForLater(cartItem)}
            className="mt-2 inline-flex w-fit items-center gap-1 text-[10.5px] font-semibold text-muted-foreground transition-colors hover:text-ember"
          >
            <Heart size={11} /> Save for later
          </button>
        )}
      </div>
    </div>
  );
}

export default UserCartItemsContent;
