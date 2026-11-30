import { Link } from "react-router-dom";
import { ArrowLeft, CreditCard } from "lucide-react";

function PayPalCancel() {
  return (
    <div className="container-shell py-14">
      <div className="mx-auto max-w-lg rounded-[26px] border border-line bg-white p-8 text-center shadow-soft">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-sand text-ink">
          <CreditCard size={26} />
        </span>
        <h1 className="mt-5 text-[24px] font-extrabold tracking-[-0.04em] text-ink">
          Payment cancelled
        </h1>
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          No payment was taken and your bag is exactly as you left it. You can
          try checkout again or keep browsing.
        </p>
        <div className="mt-6 grid gap-2">
          <Link
            to="/shop/checkout"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink text-[12px] font-extrabold text-cream transition-colors hover:bg-ember"
          >
            Try checkout again
          </Link>
          <Link
            to="/shop/home"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line text-[11.5px] font-bold text-ink hover:bg-sand"
          >
            <ArrowLeft size={13} /> Back home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PayPalCancel;
