import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";
import UserCartItemsContent from "./cart-items";
import { ShoppingBag, ArrowRight, Package } from "lucide-react";

function UserCartWrapper({ cartItems, setOpenCartSheet }) {
  const navigate = useNavigate();

  const totalCartAmount =
    cartItems && cartItems.length > 0
      ? cartItems.reduce(
          (sum, currentItem) =>
            sum +
            (currentItem?.salePrice > 0
              ? currentItem?.salePrice
              : currentItem?.price) *
              currentItem?.quantity,
          0
        )
      : 0;

  const totalItems =
    cartItems && cartItems.length > 0
      ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
      : 0;

  return (
    <SheetContent className="sm:max-w-md flex flex-col p-0 overflow-hidden border-l-0 shadow-2xl"
      style={{ background: "linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)" }}
    >
      {/* Premium tall header */}
      <SheetHeader
        className="relative overflow-hidden flex-shrink-0"
        style={{
          background: "linear-gradient(145deg, #0f0c29 0%, #1a1a2e 40%, #24243e 70%, #302b63 100%)",
          minHeight: "160px",
          padding: "0",
        }}
      >
        {/* Animated orb 1 — top right */}
        <div style={{
          position: "absolute", top: "-30px", right: "-30px",
          width: "140px", height: "140px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(233,69,96,0.35) 0%, transparent 70%)",
          animation: "orbFloat1 6s ease-in-out infinite",
        }} />
        {/* Animated orb 2 — bottom left */}
        <div style={{
          position: "absolute", bottom: "10px", left: "-20px",
          width: "120px", height: "120px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(83,52,131,0.4) 0%, transparent 70%)",
          animation: "orbFloat2 8s ease-in-out infinite",
        }} />
        {/* Animated orb 3 — center */}
        <div style={{
          position: "absolute", top: "40%", left: "40%",
          width: "80px", height: "80px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(15,52,96,0.5) 0%, transparent 70%)",
          animation: "orbFloat1 5s ease-in-out infinite reverse",
        }} />

        {/* Shimmer sweep */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)",
          animation: "shimmerSweep 3s ease-in-out infinite",
        }} />

        {/* Grid dot texture overlay */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.04,
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }} />

        {/* Content */}
        <div className="relative flex flex-col px-6 pt-6 pb-8">
          {/* Top row: icon + close area */}
          <div className="flex items-start justify-between mb-4">
            {/* Glowing icon box */}
            <div style={{
              width: "52px", height: "52px", borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(233,69,96,0.3), rgba(83,52,131,0.3))",
              border: "1px solid rgba(255,255,255,0.15)",
              backdropFilter: "blur(12px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 20px rgba(233,69,96,0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
              animation: "iconGlow 3s ease-in-out infinite",
            }}>
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>

            {/* Items count pill */}
            {totalItems > 0 && (
              <div style={{
                background: "linear-gradient(135deg, #e94560, #c0392b)",
                borderRadius: "999px",
                padding: "4px 12px",
                boxShadow: "0 4px 14px rgba(233,69,96,0.5)",
                animation: "bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1)",
              }}>
                <span style={{ color: "white", fontSize: "12px", fontWeight: "700", letterSpacing: "0.03em" }}>
                  {totalItems} item{totalItems > 1 ? "s" : ""}
                </span>
              </div>
            )}
          </div>

          {/* Big title */}
          <SheetTitle asChild>
            <div>
              <h2 style={{
                fontSize: "26px", fontWeight: "800", color: "white",
                letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0,
              }}>
                Your Cart
              </h2>
              <p style={{
                fontSize: "13px", color: "rgba(255,255,255,0.5)",
                marginTop: "4px", fontWeight: "400",
              }}>
                {totalItems > 0
                  ? `${totalItems} item${totalItems > 1 ? "s" : ""} ready for checkout`
                  : "Start adding items to your cart"}
              </p>
            </div>
          </SheetTitle>
        </div>

        {/* Wave SVG bottom edge */}
        <div style={{ position: "absolute", bottom: -1, left: 0, right: 0, lineHeight: 0 }}>
          <svg viewBox="0 0 400 20" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"
            style={{ display: "block", width: "100%", height: "20px" }}>
            <path d="M0,10 C100,20 300,0 400,10 L400,20 L0,20 Z"
              fill="white" />
          </svg>
        </div>
      </SheetHeader>

      {/* Scrollable Items Area */}
      <div className="flex-1 overflow-y-auto px-5 py-3" style={{ scrollbarWidth: "thin" }}>
        {cartItems && cartItems.length > 0 ? (
          <div className="flex flex-col">
            {cartItems.map((item, index) => (
              <div
                key={item.productId}
                style={{
                  animation: `slideInRight 0.3s ease forwards`,
                  animationDelay: `${index * 60}ms`,
                  opacity: 0,
                }}
              >
                <UserCartItemsContent cartItem={item} />
              </div>
            ))}
          </div>
        ) : (
          /* Empty state */
          <div
            className="flex flex-col items-center justify-center h-full py-24 text-center"
            style={{ animation: "fadeInUp 0.5s ease forwards" }}
          >
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center mb-5"
              style={{
                background: "linear-gradient(135deg, #f3f4f6, #e5e7eb)",
                animation: "float 3s ease-in-out infinite",
              }}
            >
              <Package className="w-12 h-12 text-gray-300" />
            </div>
            <p className="text-base font-semibold text-gray-700">Your cart is empty</p>
            <p className="text-sm text-gray-400 mt-1">Discover products and add them here</p>
          </div>
        )}
      </div>

      {/* Footer */}
      {cartItems && cartItems.length > 0 && (
        <div
          className="px-5 py-5"
          style={{
            borderTop: "1px solid rgba(0,0,0,0.06)",
            background: "white",
            animation: "slideInUp 0.3s ease forwards",
          }}
        >
          {/* Order summary card */}
          <div
            className="rounded-2xl p-4 mb-4"
            style={{ background: "#f9fafb", border: "1px solid #f0f0f0" }}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">Subtotal</span>
              <span className="text-sm font-medium text-gray-700">${totalCartAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-gray-500">Shipping</span>
              <span className="text-sm font-semibold text-emerald-600">Free 🎉</span>
            </div>
            <div style={{ borderTop: "1px dashed #e5e7eb" }} className="pt-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span
                  className="text-xl font-extrabold"
                  style={{
                    background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  ${totalCartAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Checkout Button */}
          <Button
            onClick={() => {
              navigate("/shop/checkout");
              setOpenCartSheet(false);
            }}
            className="w-full h-13 text-base font-bold rounded-2xl flex items-center justify-center gap-2 transition-all duration-200"
            style={{
              height: "52px",
              background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)",
              boxShadow: "0 4px 20px rgba(15, 52, 96, 0.4)",
              border: "none",
              color: "white",
              letterSpacing: "0.02em",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 8px 28px rgba(15, 52, 96, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(15, 52, 96, 0.4)";
            }}
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </Button>

          <p className="text-center text-xs text-gray-400 mt-3">
            🔒 Secure checkout · Free returns
          </p>
        </div>
      )}

      {/* Keyframe animations injected via style tag */}
      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounceIn {
          0%   { transform: scale(0.5); opacity: 0; }
          70%  { transform: scale(1.15); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes orbFloat1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33%      { transform: translate(10px, -15px) scale(1.05); }
          66%      { transform: translate(-8px, 8px) scale(0.95); }
        }
        @keyframes orbFloat2 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          40%      { transform: translate(-12px, -10px) scale(1.08); }
          70%      { transform: translate(10px, 12px) scale(0.92); }
        }
        @keyframes shimmerSweep {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes iconGlow {
          0%, 100% { box-shadow: 0 4px 20px rgba(233,69,96,0.25), inset 0 1px 0 rgba(255,255,255,0.1); }
          50%       { box-shadow: 0 6px 28px rgba(233,69,96,0.5), inset 0 1px 0 rgba(255,255,255,0.15); }
        }
      `}</style>
    </SheetContent>
  );
}

export default UserCartWrapper;