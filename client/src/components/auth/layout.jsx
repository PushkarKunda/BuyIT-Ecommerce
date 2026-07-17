import { Outlet } from "react-router-dom";
import "../../pages/auth/styling/auth.css";
import { Sparkles, ShieldCheck, Zap } from "lucide-react";

function AuthLayout() {
  return (
    <div className="flex min-h-screen w-screen overflow-x-hidden font-sans">
      {/* Left panel (visual brand container) */}
      <div className="hidden lg:flex relative items-center justify-center auth-bg-gradient px-12 w-1/2 overflow-hidden">
        {/* Floating animated ambient light orbs */}
        <div className="glowing-orbs" />
        
        {/* Glassmorphic display panel */}
        <div className="relative z-10 glass-panel p-10 rounded-3xl max-w-lg text-center border-white/10 shadow-2xl">
          {/* Custom SVG Vector Logo matching the tab icon */}
          <svg className="w-20 h-20 mx-auto mb-6 drop-shadow-[0_4px_12px_rgba(233,69,96,0.3)]" viewBox="0 0 512 512">
            <defs>
              <linearGradient id="layout-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#302b63" />
                <stop offset="100%" stop-color="#e94560" />
              </linearGradient>
              <linearGradient id="layout-glow-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0f3460" />
                <stop offset="100%" stop-color="#00f2fe" />
              </linearGradient>
            </defs>
            <rect width="512" height="512" rx="140" fill="url(#layout-bg-grad)" />
            <g transform="translate(10, 10)">
              <path d="M 160 140 L 310 246 L 160 352 Z" fill="url(#layout-glow-grad)" opacity="0.9" />
              <path d="M 250 140 L 400 246 L 250 352 Z" fill="#ffffff" />
              <path d="M 170 180 A 80 80 0 0 1 330 180" fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round" opacity="0.3" />
            </g>
          </svg>

          {/* Heading */}
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-3">
            Welcome to <span className="text-gradient">PushIT</span>
          </h1>
          
          {/* Description */}
          <p className="text-gray-300 text-base leading-relaxed mb-8">
            Experience next-generation shopping. Discover curated premium selections, secure single-tap payments, and lightning-fast logistics.
          </p>

          {/* Core Feature Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="badge-item">
              <Zap className="h-4 w-4 text-cyan-400" />
              ⚡ Fast Checkout
            </span>
            <span className="badge-item">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              🔒 Secure Payments
            </span>
            <span className="badge-item">
              <Sparkles className="h-4 w-4 text-pink-400" />
              📦 Free Delivery
            </span>
          </div>
        </div>
      </div>

      {/* Right panel (form outlet container) */}
      <div className="flex flex-1 items-center justify-center bg-gray-50/50 px-6 py-12 sm:px-10 lg:px-16 relative">
        {/* Subtle mesh background detail for the form panel */}
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
        
        {/* Form container card (glass-card style) */}
        <div className="relative z-10 w-full max-w-md p-8 sm:p-10 glass-card auth-page-enter">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;