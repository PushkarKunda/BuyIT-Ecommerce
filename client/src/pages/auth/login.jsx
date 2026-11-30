import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginUser } from "@/store/auth-slice";
const initialState = {
  email: "",
  password: "",
};

function AuthLogin() {
  const [formData, setFormData] = useState(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  function onSubmit(event) {
    event.preventDefault();
    if (!formData.email.trim() || !formData.password) {
      toast.error("Enter your email and password");
      return;
    }
    setSubmitting(true);
    dispatch(loginUser(formData))
      .then((data) => {
        if (data?.payload?.success) {
          toast.success(data?.payload?.message || "Welcome back");
          navigate(location.state?.from?.pathname || "/shop/home", {
            replace: true,
          });
        } else {
          toast.error(data?.payload?.message || "Login failed");
        }
      })
      .finally(() => setSubmitting(false));
  }

  return (
    <div>
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
          <Lock size={10} className="text-ember" /> Secure sign in
        </span>
        <h1 className="mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.05em] text-ink">
          Welcome back
        </h1>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
          Sign in to pick up your bag, wishlist and orders right where you left
          them.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="grid gap-1.5">
          <Label htmlFor="email" className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Email
          </Label>
          <div className="relative">
            <Mail
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(event) =>
                setFormData({ ...formData, email: event.target.value })
              }
              placeholder="you@example.com"
              className="h-11 rounded-xl border-line bg-cream/50 pl-9 text-[12.5px]"
            />
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="password" className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Password
          </Label>
          <div className="relative">
            <Lock
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={formData.password}
              onChange={(event) =>
                setFormData({ ...formData, password: event.target.value })
              }
              placeholder="Your password"
              className="h-11 rounded-xl border-line bg-cream/50 pl-9 pr-10 text-[12.5px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-white hover:text-ink"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ink text-[12.5px] font-extrabold text-cream transition-colors hover:bg-ember disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-cream/40 border-t-cream" />
              Signing in…
            </>
          ) : (
            <>
              Sign in <ArrowRight size={14} />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-[11.5px] text-muted-foreground">
        New to BuyIT?{" "}
        <Link
          to="/auth/register"
          className="font-extrabold text-ember hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default AuthLogin;
