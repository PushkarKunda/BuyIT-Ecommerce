import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowRight, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerUser } from "@/store/auth-slice";

const initialState = {
  userName: "",
  email: "",
  password: "",
};

function strengthFor(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(4, score);
}

function AuthRegister() {
  const [formData, setFormData] = useState(initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const strength = strengthFor(formData.password);
  const strengthLabels = ["Too short", "Weak", "Okay", "Good", "Strong"];

  function onSubmit(event) {
    event.preventDefault();
    if (!formData.userName.trim()) {
      toast.error("Choose a username");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("Enter your email");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Use a password of at least 6 characters");
      return;
    }

    setSubmitting(true);
    dispatch(registerUser(formData))
      .then((data) => {
        if (data?.payload?.success) {
          toast.success(data?.payload?.message || "Account created");
          navigate("/auth/login");
        } else {
          toast.error(data?.payload?.message || "Registration failed");
        }
      })
      .finally(() => setSubmitting(false));
  }

  return (
    <div>
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
          <UserRound size={10} className="text-ember" /> Join BuyIT
        </span>
        <h1 className="mt-3 text-[26px] font-extrabold leading-tight tracking-[-0.05em] text-ink">
          Create your account
        </h1>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
          Save favourites, track orders and check out faster. It takes less than
          a minute.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="grid gap-1.5">
          <Label htmlFor="userName" className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Username
          </Label>
          <div className="relative">
            <UserRound
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="userName"
              value={formData.userName}
              onChange={(event) =>
                setFormData({ ...formData, userName: event.target.value })
              }
              placeholder="How should we call you?"
              autoComplete="username"
              className="h-11 rounded-xl border-line bg-cream/50 pl-9 text-[12.5px]"
            />
          </div>
        </div>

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
              autoComplete="new-password"
              value={formData.password}
              onChange={(event) =>
                setFormData({ ...formData, password: event.target.value })
              }
              placeholder="At least 6 characters"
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

          <div className="mt-1 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={index}
                  className={
                    index < strength
                      ? strength <= 1
                        ? "h-1 flex-1 rounded-full bg-red-400"
                        : strength === 2
                        ? "h-1 flex-1 rounded-full bg-gold"
                        : "h-1 flex-1 rounded-full bg-success"
                      : "h-1 flex-1 rounded-full bg-sand"
                  }
                />
              ))}
            </div>
            <span className="text-[9px] font-bold text-muted-foreground">
              {strengthLabels[strength]}
            </span>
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
              Creating account…
            </>
          ) : (
            <>
              Create account <ArrowRight size={14} />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-[11.5px] text-muted-foreground">
        Already have an account?{" "}
        <Link
          to="/auth/login"
          className="font-extrabold text-ember hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default AuthRegister;
