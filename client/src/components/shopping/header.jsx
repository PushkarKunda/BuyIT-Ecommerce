import { Link } from "react-router-dom";
import { LogOut, Menu, ShoppingCart, UserCog, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { Sheet, SheetTrigger, SheetContent } from "../ui/sheet";
import { useSelector } from "react-redux";
import { shoppingViewHeaderMenuItems } from "../../config";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../store/auth-slice";
import UserCartWrapper from "./cart-wrapper";
import { useState, useEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { fetchCartItems } from "../../store/shop/cart-slice";

function MenuItems({ onItemClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [hoveredItem, setHoveredItem] = useState(null);

  function handleNavigate(getCurrentMenuItem) {
    sessionStorage.removeItem("filters");
    let categoryFilter = [getCurrentMenuItem.id];
    const categoryMapping = {
      men: ["mens-shirts", "mens-shoes", "mens-watches"],
      women: ["tops", "womens-bags", "womens-dresses", "womens-jewellery", "womens-shoes", "womens-watches"],
      electronics: ["laptops", "smartphones", "tablets", "mobile-accessories"],
      beauty: ["beauty", "fragrances", "skin-care", "sunglasses"],
      furniture: ["furniture", "home-decoration"],
      sports: ["motorcycle", "sports-accessories", "vehicle"],
    };
    if (categoryMapping[getCurrentMenuItem.id]) {
      categoryFilter = categoryMapping[getCurrentMenuItem.id];
    }
    const currentFilter =
      getCurrentMenuItem.id !== "home" &&
      getCurrentMenuItem.id !== "products" &&
      getCurrentMenuItem.id !== "search"
        ? { category: categoryFilter }
        : null;

    sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    if (onItemClick) onItemClick();

    location.pathname.includes("listing") && currentFilter !== null
      ? setSearchParams(new URLSearchParams(`category=${categoryFilter.join(",")}`))
      : navigate(getCurrentMenuItem.path);
  }

  return (
    <nav className="flex flex-col lg:flex-row lg:items-center gap-1 lg:gap-0">
      {shoppingViewHeaderMenuItems.map((menuItem) => (
        <button
          key={menuItem.id}
          onClick={() => handleNavigate(menuItem)}
          onMouseEnter={() => setHoveredItem(menuItem.id)}
          onMouseLeave={() => setHoveredItem(null)}
          className="relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg lg:rounded-none group"
          style={{
            color: hoveredItem === menuItem.id ? "#1a1a2e" : "#4b5563",
            background: "transparent",
            border: "none",
            cursor: "pointer",
          }}
        >
          {menuItem.label}
          {/* Animated underline */}
          <span
            style={{
              position: "absolute",
              bottom: "4px",
              left: "50%",
              transform: hoveredItem === menuItem.id ? "translateX(-50%) scaleX(1)" : "translateX(-50%) scaleX(0)",
              width: "calc(100% - 32px)",
              height: "2px",
              background: "linear-gradient(90deg, #e94560, #0f3460)",
              borderRadius: "2px",
              transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1)",
              display: "block",
            }}
          />
        </button>
      ))}
    </nav>
  );
}

function HeaderRightContent() {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const [openCartSheet, setOpenCartSheet] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const prevCartCount = useRef(0);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  function handleLogout() {
    dispatch(logoutUser());
  }

  useEffect(() => {
    if (user && user.id) {
      dispatch(fetchCartItems(user.id));
    }
  }, [dispatch, user]);

  const cartCount = cartItems?.items?.length || 0;

  // Bounce animation when cart count changes
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 500);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  const initials = user?.userName?.[0]?.toUpperCase() || "U";

  return (
    <div className="flex items-center gap-3">
      {/* Cart Button */}
      {user && (
        <Sheet open={openCartSheet} onOpenChange={() => setOpenCartSheet(false)}>
          <button
            onClick={() => setOpenCartSheet(true)}
            className="relative flex items-center justify-center"
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(15,52,96,0.35)",
              transition: "all 0.2s ease",
              animation: cartBounce ? "cartBounce 0.5s ease" : "none",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 8px 20px rgba(15,52,96,0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 14px rgba(15,52,96,0.35)";
            }}
          >
            <ShoppingCart className="w-5 h-5" style={{ color: "white" }} />
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  minWidth: "18px",
                  height: "18px",
                  borderRadius: "999px",
                  background: "linear-gradient(135deg, #e94560, #c0392b)",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: "800",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0 4px",
                  border: "2px solid white",
                  boxShadow: "0 2px 6px rgba(233,69,96,0.5)",
                  animation: "badgePop 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                }}
              >
                {cartCount}
              </span>
            )}
            <span className="sr-only">Your cart</span>
          </button>
          <UserCartWrapper
            setOpenCartSheet={setOpenCartSheet}
            cartItems={cartItems?.items?.length > 0 ? cartItems.items : []}
          />
        </Sheet>
      )}

      {/* User Avatar Dropdown or Login Button */}
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #302b63, #24243e)",
                border: "2px solid rgba(255,255,255,0.1)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "15px",
                fontWeight: "800",
                letterSpacing: "0.02em",
                boxShadow: "0 4px 14px rgba(48,43,99,0.35)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(48,43,99,0.5)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(48,43,99,0.35)";
              }}
            >
              {initials}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="end" className="w-56 mt-2 rounded-xl shadow-xl border-gray-100">
            <DropdownMenuLabel className="text-xs text-gray-400 font-normal">
              Signed in as
              <p className="text-sm font-semibold text-gray-800 mt-0.5">{user?.userName}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate("/shop/account")}
              className="rounded-lg cursor-pointer gap-2 text-sm font-medium"
            >
              <UserCog className="h-4 w-4 text-gray-500" />
              My Account
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="rounded-lg cursor-pointer gap-2 text-sm font-medium text-red-500 focus:text-red-500 focus:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button
          onClick={() => navigate("/auth/login")}
          className="rounded-lg font-semibold px-5"
          style={{
            background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
            color: "white",
            boxShadow: "0 4px 14px rgba(15,52,96,0.35)",
            border: "none",
            cursor: "pointer",
            transition: "all 0.2s ease"
          }}
        >
          Login
        </Button>
      )}
    </div>
  );
}

function ShoppingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full transition-all duration-300"
        style={{
          background: scrolled
            ? "rgba(255,255,255,0.92)"
            : "rgba(255,255,255,0.98)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: scrolled
            ? "1px solid rgba(0,0,0,0.08)"
            : "1px solid rgba(0,0,0,0.05)",
          boxShadow: scrolled
            ? "0 4px 24px rgba(0,0,0,0.08)"
            : "0 1px 6px rgba(0,0,0,0.04)",
        }}
      >
        <div className="flex h-16 items-center justify-between px-6 md:px-8 max-w-screen-2xl mx-auto">

          {/* Logo */}
          <Link
            to="/shop/home"
            className="flex items-center gap-2.5 no-underline group"
          >
            <div
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(15,52,96,0.3)",
                transition: "transform 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "rotate(-8deg) scale(1.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "rotate(0) scale(1)")}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span
              style={{
                fontSize: "18px",
                fontWeight: "800",
                letterSpacing: "-0.03em",
                background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 60%, #e94560 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              PushIt
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center justify-center flex-1 px-8">
            <MenuItems />
          </div>

          {/* Right Side */}
          <div className="hidden lg:flex">
            <HeaderRightContent />
          </div>

          {/* Mobile: Cart + Hamburger */}
          <div className="flex lg:hidden items-center gap-3">
            <HeaderRightContent />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "12px",
                    background: "#f3f4f6",
                    border: "1px solid #e5e7eb",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Menu className="h-5 w-5 text-gray-700" />
                  <span className="sr-only">Open menu</span>
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                {/* Mobile menu header */}
                <div
                  style={{
                    padding: "24px 20px 20px",
                    background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                    marginBottom: "8px",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <div style={{
                      width: "30px", height: "30px", borderRadius: "8px",
                      background: "rgba(255,255,255,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <span style={{ color: "white", fontWeight: "800", fontSize: "16px", letterSpacing: "-0.02em" }}>
                      PushIt
                    </span>
                  </div>
                </div>
                <div className="px-3 py-2">
                  <MenuItems onItemClick={() => setMobileMenuOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Keyframes */}
      <style>{`
        @keyframes cartBounce {
          0%, 100% { transform: scale(1); }
          30%  { transform: scale(1.2) rotate(-8deg); }
          60%  { transform: scale(0.95) rotate(4deg); }
        }
        @keyframes badgePop {
          0%   { transform: scale(0); }
          70%  { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
      `}</style>
    </>
  );
}

export default ShoppingHeader;