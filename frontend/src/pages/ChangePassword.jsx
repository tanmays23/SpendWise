 import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../services/api";

function ChangePassword() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError("Your new password must be different.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      setSuccess(result.message);

      // Remove the old login session
      localStorage.removeItem("token");

      // Redirect to login
      setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: {
            message: "Password changed. Please log in again.",
          },
        });
      }, 1800);
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0D1628] px-4 py-3 pr-12 text-sm text-white outline-none transition focus:border-[#35D6A0] placeholder:text-slate-500";

  const renderPasswordField = (label, name, field, placeholder) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>

      <div className="relative">
        <input
          type={showPasswords[field] ? "text" : "password"}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className={inputClass}
          required
          autoComplete="off"
        />

        <button
          type="button"
          onClick={() => togglePassword(field)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          aria-label={`Toggle ${label} visibility`}
        >
          {showPasswords[field] ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080F1E] px-5 py-10">
      <div className="w-full max-w-md">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-[#35D6A0]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#121E32] p-7 shadow-2xl sm:p-9">

          <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
            <LockKeyhole size={23} />
          </div>

          <h1 className="font-heading text-2xl font-bold text-white">
            Change password
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Choose a new password to keep your SpendWise account secure.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/5 p-3">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-[#35D6A0]"
            />

            <p className="text-xs leading-5 text-slate-300">
              Your current password will be verified before the new one is saved.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 p-3 text-sm text-[#35D6A0]">
              <CheckCircle2 size={17} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {renderPasswordField(
              "Current password",
              "currentPassword",
              "current",
              "Enter current password"
            )}

            {renderPasswordField(
              "New password",
              "newPassword",
              "new",
              "Enter new password"
            )}

            {renderPasswordField(
              "Confirm new password",
              "confirmPassword",
              "confirm",
              "Re-enter new password"
            )}

            <p className="text-xs text-slate-500">
              Use at least 8 characters. Avoid reusing an exposed password.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#35D6A0] px-4 py-3.5 font-semibold text-[#080F1E] transition hover:bg-[#48E5B0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating password..." : "Update password"}
            </button>

          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          SpendWise · Your money, in focus.
        </p>

      </div>
    </div>
  );
}

export default ChangePassword;