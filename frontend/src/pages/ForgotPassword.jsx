
import { useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { apiRequest } from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const result = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      setSuccess(result.message);
    } catch (err) {
      setError(err.message || "Unable to process your request.");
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
            <Mail size={26} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#35D6A0]">
            Account recovery
          </p>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight">
            Forgot password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#94A3B8]">
            Enter the email address associated with your account. If an
            account exists, we'll send you a password reset link.
          </p>
        </div>

        {success && (
          <div className="mb-5 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 px-4 py-3 text-sm leading-6 text-[#35D6A0]">
            {success}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {!success && (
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
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-white/10 bg-[#121E32] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-[#64748B] focus:border-[#35D6A0]/60 focus:ring-2 focus:ring-[#35D6A0]/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#35D6A0] px-5 py-3.5 font-semibold text-[#080F1E] transition hover:bg-[#45E6B0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending reset link..." : "Send reset link"}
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

export default ForgotPassword;
