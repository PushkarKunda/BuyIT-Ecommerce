import { lazy, Suspense, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import AuthLayout from "@/components/auth/layout.jsx";
import AdminLayout from "@/components/admin/layout.jsx";
import ShoppingLayout from "@/components/shopping/layout.jsx";
import CheckAuth from "./components/common/checkAuth";
import RouteFallback from "./components/common/route-fallback";
import { checkAuth } from "./store/auth-slice";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";

const AuthLogin = lazy(() => import("@/pages/auth/login.jsx"));
const AuthRegister = lazy(() => import("@/pages/auth/register.jsx"));
const AdminDashboard = lazy(() => import("@/pages/admin/dashboard.jsx"));
const AdminProducts = lazy(() => import("@/pages/admin/products.jsx"));
const AdminOrders = lazy(() => import("@/pages/admin/orders.jsx"));
const AdminFeatures = lazy(() => import("@/pages/admin/features.jsx"));
const NotFound = lazy(() => import("@/pages/notFound/notFound.jsx"));
const ShoppingHome = lazy(() => import("@/pages/shopping/home.jsx"));
const ShoppingListing = lazy(() => import("@/pages/shopping/listing.jsx"));
const ShoppingCategory = lazy(() => import("@/pages/shopping/category.jsx"));
const ShoppingSearch = lazy(() => import("@/pages/shopping/search.jsx"));
const ProductPage = lazy(() => import("@/pages/shopping/product.jsx"));
const ShoppingCart = lazy(() => import("@/pages/shopping/cart.jsx"));
const ShoppingWishlist = lazy(() => import("@/pages/shopping/wishlist.jsx"));
const ShoppingCheckout = lazy(() => import("@/pages/shopping/checkout.jsx"));
const ShoppingAccount = lazy(() => import("@/pages/shopping/account.jsx"));
const StripeReturnPage = lazy(() => import("@/pages/shopping/stripe-return.jsx"));
const PaymentSuccessPage = lazy(
  () => import("@/pages/shopping/payment-success.jsx")
);
const UnauthPage = lazy(() => import("@/pages/unauthPage/index.jsx"));

function App() {
  const { user, isAuthenticated, initialized } = useSelector(
    (state) => state.auth
  );
  const dispatch = useDispatch();
  // These pages look the same signed in or out, so don't hold them up
  const { pathname } = useLocation();
  const isPublicPage = /^\/(shop\/(home|listing|category|search|product)(\/|$)|$)/.test(pathname);
  // "clip" hides overflow like "hidden", but lets the homepage opening stick
  const overflow = pathname === "/shop/home" ? "overflow-clip" : "overflow-hidden";

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (!initialized && !isPublicPage) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Skeleton className="h-[420px] w-[min(90vw,720px)] bg-mist" />
      </div>
    );
  }

  return (
    <div className={`flex flex-col bg-background ${overflow}`}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/shop/home" replace />} />

          <Route
            path="/auth"
            element={
              <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                <AuthLayout />
              </CheckAuth>
            }
          >
            <Route path="/auth/login" element={<AuthLogin />} />
            <Route path="/auth/register" element={<AuthRegister />} />
          </Route>

          <Route
            path="/admin"
            element={
              <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                <AdminLayout />
              </CheckAuth>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/features" element={<AdminFeatures />} />
          </Route>

          <Route path="/shop" element={<ShoppingLayout />}>
            <Route index element={<Navigate to="/shop/home" replace />} />
            <Route path="/shop/home" element={<ShoppingHome />} />
            <Route path="/shop/listing" element={<ShoppingListing />} />
            <Route path="/shop/category/:slug" element={<ShoppingCategory />} />
            <Route path="/shop/search" element={<ShoppingSearch />} />
            <Route path="/shop/product/:id" element={<ProductPage />} />
            <Route path="/shop/cart" element={<ShoppingCart />} />
            <Route path="/shop/wishlist" element={<ShoppingWishlist />} />
            <Route
              path="/shop/checkout"
              element={
                <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                  <ShoppingCheckout />
                </CheckAuth>
              }
            />
            <Route
              path="/shop/account"
              element={
                <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                  <ShoppingAccount />
                </CheckAuth>
              }
            />
            <Route
              path="/shop/stripe-return"
              element={
                <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                  <StripeReturnPage />
                </CheckAuth>
              }
            />
            <Route
              path="/shop/payment-success"
              element={
                <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                  <PaymentSuccessPage />
                </CheckAuth>
              }
            />
          </Route>

          <Route path="/unauth-page" element={<UnauthPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster />
    </div>
  );
}

export default App;
