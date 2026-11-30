import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, Check, Loader2, ShieldAlert } from "lucide-react";

import { capturePayment } from "@/store/shop/order-slice";
import { fetchCartItems } from "@/store/shop/cart-slice";

function PayPalReturn() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [status, setStatus] = useState("processing");
  const [message, setMessage] = useState("Confirming your payment…");

  useEffect(() => {
    const paymentId = searchParams.get("token") || searchParams.get("paymentId");
    const payerId = searchParams.get("PayerID") || searchParams.get("payerId");
    let orderId = null;
    try {
      const raw = sessionStorage.getItem("currentOrderId");
      orderId = raw ? JSON.parse(raw) : null;
    } catch {
      orderId = null;
    }

    if (!paymentId || !payerId || !orderId) {
      setStatus("error");
      setMessage(
        "We couldn’t find a payment reference for this return. If you were charged, contact support with your order number."
      );
      return;
    }

    dispatch(capturePayment({ paymentId, payerId, orderId }))
      .then((data) => {
        if (data?.payload?.success) {
          sessionStorage.removeItem("currentOrderId");
          dispatch(fetchCartItems(user?.id));
          setStatus("success");
          setMessage("Payment received. Your order is confirmed.");
        } else {
          setStatus("error");
          setMessage(data?.payload?.message || "Payment could not be captured.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("We couldn’t capture the payment. Please try again.");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container-shell py-14">
      <div className="mx-auto max-w-lg rounded-[26px] border border-line bg-white p-8 text-center shadow-soft">
        <span
          className={
            status === "success"
              ? "mx-auto grid size-16 place-items-center rounded-full bg-success text-white"
              : status === "error"
              ? "mx-auto grid size-16 place-items-center rounded-full bg-ember-soft text-ember-dark"
              : "mx-auto grid size-16 place-items-center rounded-full bg-sand text-ink"
          }
        >
          {status === "success" ? (
            <Check size={28} />
          ) : status === "error" ? (
            <ShieldAlert size={26} />
          ) : (
            <Loader2 size={26} className="animate-spin" />
          )}
        </span>
        <h1 className="mt-5 text-[24px] font-extrabold tracking-[-0.04em] text-ink">
          {status === "success"
            ? "Payment confirmed"
            : status === "error"
            ? "Something went wrong"
            : "Finishing up"}
        </h1>
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          {message}
        </p>

        {status === "success" ? (
          <button
            type="button"
            onClick={() => navigate("/shop/account?tab=orders")}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink text-[12px] font-extrabold text-cream transition-colors hover:bg-ember"
          >
            View my orders <ArrowRight size={14} />
          </button>
        ) : (
          <div className="mt-6 grid gap-2">
            <Link
              to="/shop/checkout"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink text-[12px] font-extrabold text-cream transition-colors hover:bg-ember"
            >
              Return to checkout <ArrowRight size={14} />
            </Link>
            <Link
              to="/shop/cart"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-line text-[11.5px] font-bold text-ink hover:bg-sand"
            >
              Back to bag
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default PayPalReturn;
