import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  ShieldCheck,
  Twitter,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";

import { CATEGORY_GROUPS } from "@/lib/catalog";
import BrandLogo from "./brand-logo";

const HELP_LINKS = [
  { label: "Track your order", to: "/shop/account?tab=orders" },
  { label: "Shipping & delivery", to: "/shop/account?tab=orders" },
  { label: "Returns & exchanges", to: "/shop/account?tab=orders" },
  { label: "Payment options", to: "/shop/checkout" },
  { label: "Contact support", to: "/shop/account" },
];

const COMPANY_LINKS = [
  { label: "About BuyIT", to: "/shop/home" },
  { label: "Our sourcing promise", to: "/shop/home" },
  { label: "Careers", to: "/shop/home" },
  { label: "Press & partnerships", to: "/shop/home" },
  { label: "Sell on BuyIT", to: "/shop/home" },
];

function SiteFooter() {
  const [email, setEmail] = useState("");

  function subscribe(event) {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success("You’re on the list", {
      description: "Look out for our next edit — no noise, just good finds.",
    });
    setEmail("");
  }

  return (
    <footer className="mt-20 bg-ink text-cream">
      <div className="container-shell pb-10 pt-14 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_1.4fr]">
          <div>
            <BrandLogo tone="light" />
            <p className="mt-5 max-w-sm text-[12.5px] leading-relaxed text-cream/55">
              One considered place for electronics, style, beauty, home and the
              everyday essentials in between. Curated by people, delivered with care.
            </p>

            <div className="mt-7 max-w-md">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-cream/40">
                The Sunday edit
              </p>
              <p className="mt-2 text-[12px] text-cream/60">
                New drops, quiet markdowns and stories worth your inbox. Once a week.
              </p>
              <form onSubmit={subscribe} className="mt-3 flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 p-1 pl-4">
                <Mail size={15} className="text-cream/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for newsletter"
                  className="min-w-0 flex-1 bg-transparent py-2 text-[11.5px] text-cream outline-none placeholder:text-cream/35"
                />
                <button
                  type="submit"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-ember text-white transition-colors hover:bg-ember-dark"
                  aria-label="Subscribe to the newsletter"
                >
                  <ArrowRight size={14} />
                </button>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-cream/40">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5">
                {CATEGORY_GROUPS.slice(0, 7).map((group) => (
                  <li key={group.slug}>
                    <Link
                      to={`/shop/category/${group.slug}`}
                      className="link-underline text-[11.5px] font-medium text-cream/65 hover:text-cream"
                    >
                      {group.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/shop/listing"
                    className="link-underline text-[11.5px] font-medium text-cream/65 hover:text-cream"
                  >
                    All products
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-cream/40">
                Help
              </h3>
              <ul className="mt-4 space-y-2.5">
                {HELP_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="link-underline text-[11.5px] font-medium text-cream/65 hover:text-cream"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-cream/40">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5">
                {COMPANY_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="link-underline text-[11.5px] font-medium text-cream/65 hover:text-cream"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-cream/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-[10px] text-cream/40">
            <ShieldCheck size={14} className="text-success" />
            <span>Secure checkout · Buyer protection · Privacy first</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["VISA", "Mastercard", "PayPal", "AMEX", "Apple Pay"].map((method) => (
              <span
                key={method}
                className="rounded-md border border-cream/10 bg-cream/5 px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-cream/50"
              >
                {method}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {[Instagram, Facebook, Twitter, Youtube].map((Icon, index) => (
              <a
                key={index}
                href="#"
                onClick={(event) => event.preventDefault()}
                className="grid size-8 place-items-center rounded-full border border-cream/10 text-cream/50 transition-colors hover:border-cream/30 hover:text-cream"
                aria-label="Social media"
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-[9.5px] text-cream/30 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BuyIT Commerce. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/shop/home" className="hover:text-cream/60">Privacy</Link>
            <Link to="/shop/home" className="hover:text-cream/60">Terms</Link>
            <Link to="/shop/home" className="hover:text-cream/60">Cookies</Link>
            <Link to="/shop/home" className="hover:text-cream/60">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
