
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import {
  ArrowLeft,
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

function SettingsPage() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  const name = user.name || "SpendWise User";
  const email = user.email || "Email not available";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#080F1E] text-white">
      <Sidebar onLogout={handleLogout} />
      <main className="min-h-screen px-5 py-8 sm:px-8 lg:ml-64">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-[#35D6A0]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#35D6A0]">
            Preferences
          </p>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage your account and security.
          </p>
        </div>

        <section className="mb-6 rounded-2xl border border-white/[0.07] bg-[#121E32] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-white">
                Account information
              </h2>
              <p className="text-xs text-slate-500">
                Your personal account details
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#35D6A0]/10 text-2xl font-bold text-[#35D6A0]">
              {initial}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              <p className="mt-1 text-sm text-slate-400">
                SpendWise account
              </p>
            </div>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/[0.06] bg-[#0D1628] p-4">
              <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
                <UserRound size={15} />
                Full name
              </div>
              <p className="break-words text-sm font-medium text-slate-200">
                {name}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#0D1628] p-4">
              <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
                <Mail size={15} />
                Email address
              </div>
              <p className="break-all text-sm font-medium text-slate-200">
                {email}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#121E32] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Security</h2>
              <p className="text-xs text-slate-500">
                Keep your account protected
              </p>
            </div>
          </div>

          <Link
            to="/change-password"
            className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#0D1628] p-4 transition hover:border-[#35D6A0]/30 hover:bg-[#0D1628]/80"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300">
                <LockKeyhole size={19} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Change password
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Update your account password
                </p>
              </div>
            </div>
            <ChevronRight size={19} className="shrink-0 text-slate-500" />
          </Link>
        </section>

        <p className="mt-8 text-center text-xs text-slate-600">
          SpendWise Â· Your money, in focus.
        </p>
      </div>
      </main>
    </div>
  );
}

export default SettingsPage;

