
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Settings,
  CircleHelp,
  Bell,
  LockKeyhole,
  LogOut,
  LoaderCircle,
  RefreshCw,
  Plus,
  IndianRupee,
  Pencil,
  Trash2,
  X,
  Check,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Utensils,
  Car,
  House,
  HeartPulse,
  GraduationCap,
  Plane,
  MoreHorizontal,
} from "lucide-react";

import { apiRequest } from "../services/api";

const CATEGORIES = [
  "Overall",
  "Food",
  "Food & Dining",
  "Transport",
  "Travel",
  "Shopping",
  "Housing",
  "Health",
  "Education",
  "Entertainment",
  "Other",
];

const CATEGORY_ICONS = {
  Food: Utensils,
  "Food & Dining": Utensils,
  Transport: Car,
  Travel: Plane,
  Shopping: ShoppingBag,
  Housing: House,
  Health: HeartPulse,
  Education: GraduationCap,
  Entertainment: MoreHorizontal,
  Other: Wallet,
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const getCurrentMonth = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
};

const formatMonth = (month) => {
  if (!month) return "";

  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
};

// Sidebar
function Sidebar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      path: "/",
    },
    {
      label: "Transactions",
      icon: ArrowLeftRight,
      path: "/transactions",
    },
    {
      label: "Analytics",
      icon: ChartNoAxesCombined,
      path: "/analytics",
    },
    {
      label: "Budgets",
      icon: Wallet,
      path: "/budgets",
    },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-7 lg:flex">
      <div className="mb-12 flex items-center gap-3 px-2">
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

      <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <button
              key={item.label}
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

      <div className="mt-10">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Preferences
        </p>

        <button
          onClick={() => navigate("/change-password")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
        >
          <Settings size={19} />
          Settings
          <LockKeyhole size={14} className="ml-auto" />
        </button>

        <button
          disabled
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 opacity-50"
        >
          <CircleHelp size={19} />
          Help & Support
        </button>
      </div>

      <div className="mt-auto flex items-center gap-3 border-t border-white/[0.06] pt-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 font-semibold text-white">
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
    </aside>
  );
}

// Summary card
function MetricCard({ title, value, icon: Icon, detail, color }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#35D6A0]/20">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h2 className="mt-5 font-heading text-2xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-3 text-xs text-slate-500">
        {detail}
      </p>
    </div>
  );
}

// Budget progress card
function BudgetCard({ budget, onEdit, onDelete }) {
  const Icon = CATEGORY_ICONS[budget.category] || Wallet;

  const percentage = Number(budget.percentage) || 0;
  const exceeded = budget.spent > budget.amount;
  const progress = Math.min(percentage, 100);

  const progressColor = exceeded
    ? "#F87171"
    : percentage >= 80
      ? "#FBBF24"
      : "#35D6A0";

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 transition hover:border-[#35D6A0]/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="rounded-xl bg-white/[0.05] p-3 text-[#35D6A0]">
            <Icon size={20} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-white">
              {budget.category === "Overall"
                ? "Overall budget"
                : budget.category}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {percentage.toFixed(1)}% used
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(budget)}
            title="Edit budget"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-[#35D6A0]"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => onDelete(budget)}
            title="Delete budget"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-7 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            Spent
          </p>

          <p className="mt-1 font-heading text-xl font-bold text-white">
            {formatCurrency(budget.spent)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">
            Budget limit
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-300">
            {formatCurrency(budget.amount)}
          </p>
        </div>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            backgroundColor: progressColor,
          }}
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span
          className={`flex items-center gap-1.5 text-xs font-medium ${
            exceeded
              ? "text-red-400"
              : "text-slate-400"
          }`}
        >
          {exceeded ? (
            <TrendingUp size={14} />
          ) : (
            <TrendingDown size={14} />
          )}

          {exceeded
            ? "Over budget"
            : "Remaining"}
        </span>

        <span
          className={`text-sm font-semibold ${
            exceeded ? "text-red-400" : "text-[#35D6A0]"
          }`}
        >
          {formatCurrency(Math.abs(budget.remaining))}
        </span>
      </div>
    </div>
  );
}

// Main Budgets page
function Budgets() {
  const navigate = useNavigate();

  const [budgets, setBudgets] = useState([]);
  const [month, setMonth] = useState(getCurrentMonth());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [formData, setFormData] = useState({
    category: "Overall",
    amount: "",
  });

  // Manual refresh and post-save/post-delete refresh
  const fetchBudgets = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest(`/budgets?month=${month}`);
      setBudgets(result.data?.budgets || []);
    } catch (err) {
      setError(err.message || "Unable to load budgets.");

      if (
        err.message?.toLowerCase().includes("token") ||
        err.message?.toLowerCase().includes("unauthorized")
      ) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial load and month changes
  useEffect(() => {
    let isActive = true;

    const loadInitialBudgets = async () => {
      try {
        const result = await apiRequest(`/budgets?month=${month}`);

        if (isActive) {
          setBudgets(result.data?.budgets || []);
        }
      } catch (err) {
        if (!isActive) return;

        setError(err.message || "Unable to load budgets.");

        if (
          err.message?.toLowerCase().includes("token") ||
          err.message?.toLowerCase().includes("unauthorized")
        ) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadInitialBudgets();

    return () => {
      isActive = false;
    };
  }, [month, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const openCreateForm = () => {
    setEditingBudget(null);

    setFormData({
      category: "Overall",
      amount: "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (budget) => {
    setEditingBudget(budget);

    setFormData({
      category: budget.category,
      amount: String(budget.amount),
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingBudget(null);

    setFormData({
      category: "Overall",
      amount: "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid budget amount greater than zero.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingBudget) {
        await apiRequest(`/budgets/${editingBudget.id}`, {
          method: "PATCH",
          body: JSON.stringify({ amount }),
        });

        setSuccess("Budget updated successfully.");
      } else {
        await apiRequest("/budgets", {
          method: "POST",
          body: JSON.stringify({
            amount,
            category: formData.category,
            month,
          }),
        });

        setSuccess("Budget saved successfully.");
      }

      setShowForm(false);
      setEditingBudget(null);

      setFormData({
        category: "Overall",
        amount: "",
      });

      await fetchBudgets();
    } catch (err) {
      setError(err.message || "Unable to save budget.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (budget) => {
    const confirmed = window.confirm(
      `Delete the ${budget.category} budget for ${formatMonth(month)}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/budgets/${budget.id}`, {
        method: "DELETE",
      });

      setSuccess("Budget deleted successfully.");
      await fetchBudgets();
    } catch (err) {
      setError(err.message || "Unable to delete budget.");
    }
  };

  const summary = useMemo(() => {
    const overallBudget = budgets.find(
      (budget) => budget.category === "Overall"
    );

    const totalBudget = overallBudget
      ? Number(overallBudget.amount)
      : 0;

    const totalSpent = overallBudget
      ? Number(overallBudget.spent)
      : budgets.reduce(
          (total, budget) =>
            total +
            (budget.category === "Overall"
              ? 0
              : Number(budget.spent)),
          0
        );

    const remaining = totalBudget - totalSpent;

    const categoryBudgets = budgets.filter(
      (budget) => budget.category !== "Overall"
    );

    const exceededCount = budgets.filter(
      (budget) => budget.remaining < 0
    ).length;

    return {
      totalBudget,
      totalSpent,
      remaining,
      categoryCount: categoryBudgets.length,
      exceededCount,
      percentage:
        totalBudget > 0
          ? (totalSpent / totalBudget) * 100
          : 0,
    };
  }, [budgets]);

  const usedCategories = budgets.map(
    (budget) => budget.category
  );

  const availableCategories = CATEGORIES.filter(
    (category) =>
      category === "Overall" ||
      !usedCategories.includes(category)
  );

  return (
    <div className="min-h-screen bg-[#080F1E]">
      <Sidebar onLogout={handleLogout} />

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / Budgets
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              Budgets
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-xl p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#35D6A0]" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#35D6A0]/30 bg-[#35D6A0]/10 text-sm font-bold text-[#35D6A0]">
              T
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm text-[#35D6A0]">
                Financial planning
              </p>

              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Take control of your budget.
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                {formatMonth(month)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-[#35D6A0]/40"
              />

              <button
                onClick={fetchBudgets}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm text-slate-300 transition hover:border-[#35D6A0]/30 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                onClick={openCreateForm}
                className="flex items-center gap-2 rounded-xl bg-[#35D6A0] px-4 py-3 text-sm font-bold text-[#08131F] transition hover:bg-[#4BE5B0]"
              >
                <Plus size={17} />
                Add budget
              </button>
            </div>
          </div>

          {success && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 p-4 text-sm text-[#35D6A0]">
              <Check size={17} />
              {success}
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-[#121E32] p-16 text-sm text-slate-400">
              <LoaderCircle
                size={21}
                className="animate-spin text-[#35D6A0]"
              />
              Loading budgets...
            </div>
          ) : (
            <>
              <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Monthly budget"
                  value={formatCurrency(summary.totalBudget)}
                  icon={Wallet}
                  detail={
                    summary.totalBudget > 0
                      ? "Overall spending limit"
                      : "No overall limit set"
                  }
                  color="bg-emerald-400/10 text-emerald-400"
                />

                <MetricCard
                  title="Total spent"
                  value={formatCurrency(summary.totalSpent)}
                  icon={IndianRupee}
                  detail="Recorded spending this month"
                  color="bg-blue-400/10 text-blue-400"
                />

                <MetricCard
                  title="Remaining budget"
                  value={formatCurrency(Math.abs(summary.remaining))}
                  icon={
                    summary.remaining < 0
                      ? TrendingUp
                      : TrendingDown
                  }
                  detail={
                    summary.remaining < 0
                      ? "Amount over the overall limit"
                      : "Available from overall budget"
                  }
                  color={
                    summary.remaining < 0
                      ? "bg-red-400/10 text-red-400"
                      : "bg-violet-400/10 text-violet-400"
                  }
                />

                <MetricCard
                  title="Category budgets"
                  value={String(summary.categoryCount)}
                  icon={ShoppingBag}
                  detail={`${summary.exceededCount} budgets exceeded`}
                  color="bg-amber-400/10 text-amber-400"
                />
              </div>

              {summary.totalBudget > 0 && (
                <section className="mb-7 rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-base font-bold text-white">
                        Overall budget progress
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatCurrency(summary.totalSpent)} of{" "}
                        {formatCurrency(summary.totalBudget)}
                      </p>
                    </div>

                    <span
                      className={`text-sm font-bold ${
                        summary.percentage > 100
                          ? "text-red-400"
                          : "text-[#35D6A0]"
                      }`}
                    >
                      {summary.percentage.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        summary.percentage > 100
                          ? "bg-red-400"
                          : summary.percentage >= 80
                            ? "bg-amber-400"
                            : "bg-[#35D6A0]"
                      }`}
                      style={{
                        width: `${Math.min(summary.percentage, 100)}%`,
                      }}
                    />
                  </div>
                </section>
              )}

              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-white">
                  Your budgets
                </h2>

                <span className="text-xs text-slate-500">
                  {budgets.length} total
                </span>
              </div>

              {budgets.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {budgets.map((budget) => (
                    <BudgetCard
                      key={budget.id}
                      budget={budget}
                      onEdit={openEditForm}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#121E32]/60 px-5 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#35D6A0]/10 text-[#35D6A0]">
                    <Wallet size={25} />
                  </div>

                  <h3 className="mt-5 font-heading text-lg font-bold text-white">
                    No budgets for this month
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Create your first budget to start tracking spending.
                  </p>

                  <button
                    onClick={openCreateForm}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#35D6A0] px-5 py-3 text-sm font-bold text-[#08131F] transition hover:bg-[#4BE5B0]"
                  >
                    <Plus size={17} />
                    Create budget
                  </button>
                </div>
              )}
            </>
          )}

          <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-slate-600">
            SpendWise · Manage your money with clarity.
          </footer>
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#121E32] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-white">
                {editingBudget ? "Edit budget" : "Create budget"}
              </h2>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {!editingBudget && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Budget category
                  </label>

                  <select
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        category: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0D1628] px-4 py-3 text-sm text-white outline-none transition focus:border-[#35D6A0]/50"
                  >
                    {availableCategories.map((category) => (
                      <option key={category} value={category}>
                        {category === "Overall"
                          ? "Overall budget"
                          : category}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Monthly limit (₹)
                </label>

                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={formData.amount}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        amount: event.target.value,
                      })
                    }
                    placeholder="Enter budget amount"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#0D1628] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#35D6A0]/50"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Month
                </label>

                <input
                  type="month"
                  value={month}
                  disabled
                  className="w-full rounded-xl border border-white/[0.08] bg-[#0D1628] px-4 py-3 text-sm text-slate-400 outline-none disabled:opacity-70"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-white/[0.08] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.05] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#35D6A0] px-4 py-3 text-sm font-bold text-[#08131F] transition hover:bg-[#4BE5B0] disabled:opacity-50"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingBudget
                      ? "Save changes"
                      : "Create budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;
