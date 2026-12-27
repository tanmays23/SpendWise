
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Wallet,
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../services/api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid or missing password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          newPassword: password,
        }),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Password reset successfully. Please sign in with your new password.",
        },
      });
    } catch (err) {
      setError(err.message || "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F1E] p-4 text-[#F1F5F9] sm:p-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0D1628] p-7 shadow-2xl shadow-black/30 sm:p-10">

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D6A0] text-[#080F1E]">
            <Wallet size={23} strokeWidth={2.5} />
          </div>

          <span className="font-heading text-2xl font-extrabold">
            SpendWise
          </span>
        </div>

        <div className="mb-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 text-[#35D6A0]">
            <LockKeyhole size={26} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#35D6A0]">
            Account security
          </p>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight">
            Reset your password
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
            Choose a new password for your SpendWise account.
          </p>
        </div>

        {!token && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
            Invalid or missing password reset link. Please request a new one.
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {token && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#CBD5E1]"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#121E32] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-[#64748B] focus:border-[#35D6A0]/60 focus:ring-2 focus:ring-[#35D6A0]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#35D6A0]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-[#CBD5E1]"
              >
                Confirm new password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#121E32] px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-[#64748B] focus:border-[#35D6A0]/60 focus:ring-2 focus:ring-[#35D6A0]/10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#35D6A0]"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs leading-5 text-[#64748B]">
              Use at least 8 characters. Your new password can be up to 72
              UTF-8 bytes.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#35D6A0] px-5 py-3.5 font-semibold text-[#080F1E] transition hover:bg-[#45E6B0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}

        <div className="mt-8">
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-sm font-semibold text-[#35D6A0] transition hover:text-[#45E6B0]"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-[#64748B]">
          <ShieldCheck size={14} />
          Secure password recovery
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;

