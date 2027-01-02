
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  BrainCircuit,
  MessageCircle,
  Wallet,
  Tags,
  Settings,
  CircleHelp,
  Sparkles,
  LogOut,
  ChevronRight,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Transactions", icon: ArrowLeftRight, path: "/transactions" },
  { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
  { label: "AI Insights", icon: BrainCircuit, path: "/ai-insights" },
  { label: "AI Assistant", icon: MessageCircle, path: "/ai-chat" },
  { label: "Budgets", icon: Wallet, path: "/budgets" },
  { label: "Categories", icon: Tags, path: "/categories" },
];

function Sidebar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="fixed top-0 bottom-0 left-0 z-30 hidden h-screen w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-6 lg:flex">
      {/* Logo */}
      <div className="mb-8 flex shrink-0 items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0] text-[#08131F]">
          <Wallet size={21} strokeWidth={2.5} />
        </div>

        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-tight text-white">
            SpendWise
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-slate-500">
            PERSONAL FINANCE
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain pr-2"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#475569 transparent",
        }}
      >
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#35D6A0]/10 text-[#35D6A0]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}

                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#35D6A0]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Preferences */}
        <div className="mt-8 pb-4">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Preferences
          </p>

          <button
            onClick={() => navigate("/settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
              location.pathname === "/settings"
                ? "bg-[#35D6A0]/10 text-[#35D6A0]"
                : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <Settings size={19} />
            Settings
            <ChevronRight size={14} className="ml-auto" />
          </button>

          <button
            disabled
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 opacity-50"
          >
            <CircleHelp size={19} />
            Help & Support
          </button>
        </div>
      </div>

      {/* Smart Insights */}
      <div className="mt-4 shrink-0">
        <div className="rounded-2xl border border-[#35D6A0]/15 bg-gradient-to-br from-[#35D6A0]/10 to-transparent p-4">
          <div className="mb-3 flex items-center gap-2 text-[#35D6A0]">
            <Sparkles size={17} />
            <span className="text-xs font-semibold">Smart insights</span>
          </div>

          <p className="text-sm font-medium leading-6 text-slate-200">
            Understand your spending habits and make smarter decisions.
          </p>
        </div>

        {/* Account and Logout */}
        <div className="mt-5 flex items-center gap-3 border-t border-white/[0.06] pt-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 font-semibold text-white">
            T
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              My Account
            </p>
            <p className="text-xs text-slate-500">
              Personal workspace
            </p>
          </div>

          <button
            onClick={onLogout}
            title="Logout"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.05] hover:text-red-400"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
