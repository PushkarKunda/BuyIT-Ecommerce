import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { deleteCartItem, updateCartQuantity } from "@/store/shop/cart-slice";
import { toast } from "sonner";
import { useState } from "react";

function UserCartItemsContent({ cartItem }) {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { productList } = useSelector((state) => state.shopProducts);
  const dispatch = useDispatch();

  const [isDeleting, setIsDeleting] = useState(false);
  const [quantityChanged, setQuantityChanged] = useState(null); // "up" | "down"

  function handleUpdateQuantity(getCartItem, typeOfAction) {
    if (typeOfAction === "plus") {
      let getCartItems = cartItems.items || [];
      if (getCartItems.length) {
        const indexOfCurrentCartItem = getCartItems.findIndex(
          (item) => item.productId === getCartItem?.productId
        );
        const getCurrentProductIndex = productList.findIndex(
          (product) => product._id === getCartItem?.productId
        );
        const getTotalStock = productList[getCurrentProductIndex].totalStock;
        if (indexOfCurrentCartItem > -1) {
          const getQuantity = getCartItems[indexOfCurrentCartItem].quantity;
          if (getQuantity + 1 > getTotalStock) {
            toast.error(`Only ${getQuantity} quantity can be added for this item`);
            return;
          }
        }
      }
    }

    setQuantityChanged(typeOfAction === "plus" ? "up" : "down");
    setTimeout(() => setQuantityChanged(null), 300);

    dispatch(
      updateCartQuantity({
        userId: user?.id,
        productId: getCartItem?.productId,
        quantity:
          typeOfAction === "plus"
            ? getCartItem?.quantity + 1
            : getCartItem?.quantity - 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        toast.success("Cart updated");
      }
    });
  }

  function handleCartItemDelete(getCartItem) {
    setIsDeleting(true);
    setTimeout(() => {
      dispatch(
        deleteCartItem({ userId: user?.id, productId: getCartItem?.productId })
      ).then((data) => {
        if (data?.payload?.success) {
          toast.success("Item removed");
        }
      });
    }, 300);
  }

  const itemPrice =
    (cartItem?.salePrice > 0 ? cartItem?.salePrice : cartItem?.price) *
    cartItem?.quantity;

  const unitPrice = cartItem?.salePrice > 0 ? cartItem?.salePrice : cartItem?.price;

  return (
    <div
      className="flex items-center gap-3 py-3.5"
      style={{
        borderBottom: "1px solid rgba(0,0,0,0.05)",
        transition: "all 0.3s ease",
        opacity: isDeleting ? 0 : 1,
        transform: isDeleting ? "translateX(40px)" : "translateX(0)",
      }}
    >
      {/* Product Image with hover zoom */}
      <div
        className="flex-shrink-0 overflow-hidden rounded-xl"
        style={{
          width: "72px",
          height: "72px",
          background: "#f3f4f6",
          border: "1px solid #ebebeb",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <img
          src={cartItem?.image}
          alt={cartItem?.title}
          style={{
            width: "72px",
            height: "72px",
            objectFit: "cover",
            transition: "transform 0.3s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3
          className="font-semibold text-sm leading-snug text-gray-900"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {cartItem?.title}
        </h3>

        <p className="text-xs text-gray-400 mt-0.5">${unitPrice.toFixed(2)} each</p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-1.5 mt-2">
          <button
            disabled={cartItem?.quantity === 1}
            onClick={() => handleUpdateQuantity(cartItem, "minus")}
            className="w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-150 disabled:opacity-30"
            style={{
              background: cartItem?.quantity === 1 ? "#f3f4f6" : "#1a1a2e",
              color: cartItem?.quantity === 1 ? "#9ca3af" : "white",
              border: "none",
              cursor: cartItem?.quantity === 1 ? "not-allowed" : "pointer",
            }}
            onMouseEnter={(e) => {
              if (cartItem?.quantity > 1) e.currentTarget.style.transform = "scale(1.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Minus className="w-3 h-3" />
          </button>

          <span
            className="text-sm font-bold text-center"
            style={{
              minWidth: "24px",
              animation: quantityChanged ? "quantityPop 0.25s ease" : "none",
            }}
          >
            {cartItem?.quantity}
          </span>

          <button
            onClick={() => handleUpdateQuantity(cartItem, "plus")}
            className="w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-150"
            style={{
              background: "#1a1a2e",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Price + Delete */}
      <div className="flex flex-col items-end gap-2 flex-shrink-0">
        <span
          className="text-sm font-extrabold"
          style={{
            background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          ${itemPrice.toFixed(2)}
        </span>

        <button
          onClick={() => handleCartItemDelete(cartItem)}
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200"
          style={{
            background: "#fff0f0",
            border: "1px solid #ffe4e4",
            color: "#ef4444",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#ef4444";
            e.currentTarget.style.color = "white";
            e.currentTarget.style.transform = "scale(1.1)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(239,68,68,0.35)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#fff0f0";
            e.currentTarget.style.color = "#ef4444";
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "none";
          }}
          aria-label="Remove item"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <style>{`
        @keyframes quantityPop {
          0%   { transform: scale(1); }
          50%  { transform: scale(1.4); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

export default UserCartItemsContent;