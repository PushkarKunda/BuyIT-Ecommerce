import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";

function UnauthPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-[26px] border border-line bg-white p-8 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-ember-soft text-ember-dark">
          <ShieldAlert size={24} />
        </span>
        <h1 className="mt-5 text-[24px] font-extrabold tracking-[-0.04em] text-ink">
          You don’t have access
        </h1>
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          This area is reserved for store administrators. Head back to the shop
          to keep browsing.
        </p>
        <Link
          to="/shop/home"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-5 text-[11.5px] font-extrabold text-cream transition-colors hover:bg-ember"
        >
          <ArrowLeft size={13} /> Back to the shop
        </Link>
      </div>
    </div>
  );
}

export default UnauthPage;
