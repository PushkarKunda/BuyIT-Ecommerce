import { Link } from "react-router-dom";

import { CATEGORY_GROUPS } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING } from "@/lib/coupons";
import BrandLogo from "./brand-logo";

const ACCOUNT_LINKS = [
  { label: "Your account", to: "/shop/account" },
  { label: "Orders", to: "/shop/account?tab=orders" },
  { label: "Addresses", to: "/shop/account?tab=addresses" },
  { label: "Wishlist", to: "/shop/wishlist" },
  { label: "Bag", to: "/shop/cart" },
];

function FooterLink({ to, children }) {
  return (
    <li>
      <Link
        to={to}
        className="inline-flex min-h-9 items-center text-[16px] text-white/80 underline-offset-4 hover:text-white hover:underline"
      >
        {children}
      </Link>
    </li>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-shell grid gap-12 py-16 md:grid-cols-[1.2fr_1.4fr_0.7fr]">
        <div>
          <BrandLogo tone="light" />
          <p className="mt-5 max-w-xs text-[16px] leading-relaxed text-white/80">
            Delivery is ${STANDARD_SHIPPING}, or free when you spend $
            {FREE_SHIPPING_THRESHOLD} or more.
          </p>
        </div>
        <nav aria-label="Departments">
          <h2 className="text-[16px] font-bold">Departments</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {CATEGORY_GROUPS.map((group) => (
              <FooterLink key={group.slug} to={`/shop/category/${group.slug}`}>
                {group.label}
              </FooterLink>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2 className="text-[16px] font-bold">Account</h2>
          <ul className="mt-3">
            {ACCOUNT_LINKS.map((link) => (
              <FooterLink key={link.label} to={link.to}>
                {link.label}
              </FooterLink>
            ))}
          </ul>
        </nav>
      </div>
      <p className="container-shell pb-8 text-[14px] text-white/70">
        © {new Date().getFullYear()} BuyIT
      </p>
    </footer>
  );
}

export default SiteFooter;
