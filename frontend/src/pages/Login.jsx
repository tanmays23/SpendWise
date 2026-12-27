
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Wallet,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.message || ""
  );

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080F1E] text-[#F1F5F9] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl min-h-[650px] grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-white/10 bg-[#0D1628] shadow-2xl shadow-black/30">

        {/* Left section */}
        <div className="hidden lg:flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#102B31] via-[#0D1D2D] to-[#111A31] p-12 xl:p-16">
          <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-[#35D6A0]/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D6A0] text-[#080F1E]">
                <Wallet size={23} strokeWidth={2.5} />
              </div>

              <span className="font-heading text-2xl font-extrabold tracking-tight">
                SpendWise
              </span>
            </div>

            <div className="mt-28 max-w-md">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#35D6A0]/20 bg-[#35D6A0]/10 px-4 py-2 text-sm text-[#35D6A0]">
                <Sparkles size={15} />
                Smarter money management
              </div>

              <h1 className="font-heading text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
                Take control of your{" "}
                <span className="text-[#35D6A0]">finances.</span>
              </h1>

              <p className="mt-6 max-w-sm text-base leading-8 text-[#94A3B8]">
                Track your expenses, manage your budgets, and understand your
                spending habits — all in one place.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-sm text-[#94A3B8]">
            <ShieldCheck size={18} className="text-[#35D6A0]" />
            Your personal finance workspace
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            <div className="mb-10 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D6A0] text-[#080F1E]">
                  <Wallet size={23} strokeWidth={2.5} />
                </div>

                <span className="font-heading text-2xl font-extrabold">
                  SpendWise
                </span>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#35D6A0]">
                Welcome back
              </p>

              <h2 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
                Enter your credentials to access your SpendWise dashboard.
              </p>
            </div>

            {successMessage && (
              <div className="mb-5 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 px-4 py-3 text-sm text-[#35D6A0]">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#CBD5E1]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#121E32] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#64748B] focus:border-[#35D6A0]/60 focus:ring-2 focus:ring-[#35D6A0]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#CBD5E1]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-white/10 bg-[#121E32] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-[#64748B] focus:border-[#35D6A0]/60 focus:ring-2 focus:ring-[#35D6A0]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#35D6A0]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                <div className="mt-3 flex justify-end">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-semibold text-[#35D6A0] transition hover:text-[#45E6B0]"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D6A0] px-5 py-3.5 font-semibold text-[#080F1E] transition hover:bg-[#45E6B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-[#94A3B8]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#35D6A0] transition hover:text-[#45E6B0]"
              >
                Create account
              </Link>
            </div>

            <div className="mt-12 flex items-center justify-center gap-2 text-xs text-[#64748B]">
              <ShieldCheck size={14} />
              Secure access to your personal finance data
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
