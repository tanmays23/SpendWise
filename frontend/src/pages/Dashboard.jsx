
import { useEffect, useState } from "react";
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
  Search,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
  Utensils,
  Car,
  ShoppingBag,
  House,
  CalendarDays,
  TrendingUp,
  Sparkles,
  LogOut,
  LoaderCircle,
  RefreshCw,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getDashboard, apiRequest } from "../services/api";

const CATEGORY_COLORS = [
  "#35D6A0",
  "#818CF8",
  "#38BDF8",
  "#FBBF24",
  "#F472B6",
  "#A78BFA",
  "#FB923C",
];

const CATEGORY_ICONS = {
  "Food & Dining": Utensils,
  Food: Utensils,
  Transport: Car,
  Travel: Car,
  Shopping: ShoppingBag,
  Housing: House,
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const [year, month, day] = date.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPercentage = (value) => {
  if (value === null || value === undefined) {
    return "N/A";
  }

  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value}%`;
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
      label: "AI Insights",
      icon: BrainCircuit,
      path: "/ai-insights",
    },

    {
      label: "AI Assistant",
      icon: MessageCircle,
      path: "/ai-chat",
    },
    {
      label: "Budgets",
      icon: Wallet,
      path: "/budgets",
    },
    {
      label: "Categories",
      icon: Tags,
      path: "/categories",
    },
  ];

  return (
    <aside className="fixed top-0 bottom-0 left-0 z-20 hidden h-screen w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-6 lg:flex">

      {/* Fixed Logo */}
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

      {/* Scrollable Navigation */}
      <div
  className="flex-1 min-h-0 h-0 overflow-y-scroll overscroll-y-contain pr-2"
  style={{ scrollbarWidth: "thin", scrollbarColor: "#475569 transparent" }}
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

        {/* Preferences */}
        <div className="mt-8 pb-4">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Preferences
          </p>

          <button
  onClick={() => navigate("/settings")}
  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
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

      {/* Fixed Bottom Section */}
      <div className="mt-4 shrink-0">

        {/* Smart Insights */}
        <div className="rounded-2xl border border-[#35D6A0]/15 bg-gradient-to-br from-[#35D6A0]/10 to-transparent p-4">
          <div className="mb-3 flex items-center gap-2 text-[#35D6A0]">
            <Sparkles size={17} />

            <span className="text-xs font-semibold">
              Smart insights
            </span>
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

// Summary card
function SummaryCard({
  title,
  amount,
  change,
  description,
  icon: Icon,
  positive,
}) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#35D6A0]/20">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div className="rounded-xl bg-white/[0.05] p-2.5 text-slate-300">
          <Icon size={18} />
        </div>
      </div>

      <h2 className="mt-5 font-heading text-2xl font-bold tracking-tight text-white">
        {amount}
      </h2>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {change !== null && change !== undefined && (
          <span
            className={`flex items-center gap-1 rounded-full px-2 py-1 font-semibold ${
              positive
                ? "bg-emerald-400/10 text-emerald-400"
                : "bg-rose-400/10 text-rose-400"
            }`}
          >
            {positive ? (
              <ArrowDownRight size={13} />
            ) : (
              <ArrowUpRight size={13} />
            )}

            {change}
          </span>
        )}

        <span className="text-slate-500">
          {description}
        </span>
      </div>
    </div>
  );
}

// Six-month spending trend
function SpendingChart({ monthlyTrend = [] }) {
  const chartData = monthlyTrend.map((item) => ({
    month: item.month,
    amount: Number(item.amount || 0),
  }));

  const formatChartCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-6">
      <div className="mb-6">
        <h3 className="font-heading text-base font-bold text-white">
          Spending activity
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Monthly spending over the last six months
        </p>
      </div>

      {chartData.length > 0 ? (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="spendingGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#35D6A0"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="95%"
                    stopColor="#35D6A0"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#263449"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                stroke="#64748B"
                tick={{
                  fill: "#94A3B8",
                  fontSize: 12,
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                stroke="#64748B"
                tick={{
                  fill: "#94A3B8",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  value >= 1000
                    ? `₹${(value / 1000).toFixed(1)}k`
                    : `₹${value}`
                }
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#0D1628",
                  border: "1px solid #263449",
                  borderRadius: "12px",
                  color: "#F1F5F9",
                }}
                formatter={(value) => [
                  formatChartCurrency(value),
                  "Spent",
                ]}
                labelStyle={{
                  color: "#94A3B8",
                }}
              />

              <Area
                type="monotone"
                dataKey="amount"
                stroke="#35D6A0"
                strokeWidth={3}
                fill="url(#spendingGradient)"
                activeDot={{
                  r: 6,
                  fill: "#35D6A0",
                  stroke: "#121E32",
                  strokeWidth: 3,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
          No spending data available yet.
        </div>
      )}
    </div>
  );
}

// Category breakdown
function CategoryBreakdown({ categories, totalSpent }) {
  const hasCategories = categories.length > 0;

  return (
    <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="font-heading text-base font-bold text-white">
          Where money goes
        </h3>
      </div>

      <div className="relative mx-auto h-48 w-full max-w-[220px]">
        {hasCategories ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={85}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categories.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#17253B",
                    border: "1px solid #ffffff15",
                    borderRadius: "10px",
                    color: "#fff",
                  }}
                  formatter={(value) =>
                    formatCurrency(value)
                  }
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-500">
                Total
              </span>

              <span className="font-heading text-lg font-bold text-white">
                {formatCurrency(totalSpent)}
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No category data yet.
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3">
        {categories.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="truncate text-xs text-slate-400">
                {item.name}
              </span>
            </div>

            <span className="text-xs font-semibold text-slate-200">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}

        {!hasCategories && (
          <p className="text-center text-xs text-slate-500">
            Add expenses to see your breakdown.
          </p>
        )}
      </div>
    </section>
  );
}

// Recent transactions
function RecentTransactions({ transactions, onViewAll }) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="font-heading text-base font-bold text-white">
          Recent transactions
        </h3>

        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-xs font-semibold text-[#35D6A0] transition hover:text-white"
        >
          View all
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="divide-y divide-white/[0.05]">
        {transactions.map((transaction) => {
          const Icon =
            CATEGORY_ICONS[transaction.category] || Wallet;

          return (
            <div
              key={transaction.id}
              className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-[#35D6A0]/10 p-3 text-[#35D6A0]">
                  <Icon size={18} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-200">
                    {transaction.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {transaction.category} ·{" "}
                    {formatDate(transaction.expenseDate)}
                  </p>
                </div>
              </div>

              <p className="shrink-0 text-sm font-semibold text-white">
                -{formatCurrency(transaction.amount)}
              </p>
            </div>
          );
        })}

        {transactions.length === 0 && (
          <div className="py-10 text-center">
            <Wallet
              size={28}
              className="mx-auto mb-3 text-slate-600"
            />

            <p className="text-sm text-slate-400">
              No transactions yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

// Main dashboard
function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [overallBudget, setOverallBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDashboard();
      setDashboard(result.data);
    } catch (err) {
      setError(
        err.message || "Unable to load dashboard data."
      );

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

  const fetchBudget = async () => {
    try {
      const result = await apiRequest("/budgets");
      const budgets = result.data?.budgets || [];

      const overall = budgets.find(
        (budget) => budget.category === "Overall"
      );

      setOverallBudget(overall || null);
    } catch (err) {
      console.error("Unable to load budget:", err);
      setOverallBudget(null);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([
      fetchDashboard(),
      fetchBudget(),
    ]);
  };

  useEffect(() => {
  let isActive = true;

  const loadDashboard = async () => {
    try {
      const [dashboardResult, budgetResult] = await Promise.all([
        getDashboard(),
        apiRequest("/budgets"),
      ]);

      if (!isActive) return;

      setDashboard(dashboardResult.data);

      const budgets = budgetResult.data?.budgets || [];
      const overall = budgets.find(
        (budget) => budget.category === "Overall"
      );

      setOverallBudget(overall || null);
    } catch (err) {
      if (!isActive) return;

      setError(err.message || "Unable to load dashboard data.");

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

  loadDashboard();

  return () => {
    isActive = false;
  };
}, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const totalSpent = Number(
    dashboard?.totalSpent || 0
  );

  const currentMonthSpent = Number(
    dashboard?.currentMonthSpent || 0
  );

  const transactionCount = Number(
    dashboard?.transactionCount || 0
  );

  const monthOverMonthChange =
    dashboard?.monthOverMonthChange ?? null;

  const budgetAmount = Number(
    overallBudget?.amount || 0
  );

  const budgetSpent = Number(
    overallBudget?.spent || 0
  );

  const remainingBudget = budgetAmount - budgetSpent;

  const budgetUsedPercentage =
    budgetAmount > 0
      ? Math.round(
          (budgetSpent / budgetAmount) * 100
        )
      : 0;

  // Budget alert calculations
  const budgetUsagePercentage =
    budgetAmount > 0
      ? (budgetSpent / budgetAmount) * 100
      : 0;

  const showBudgetAlert =
    overallBudget && budgetUsagePercentage >= 80;

  const budgetExceeded = budgetUsagePercentage >= 100;

  const categoryData = (
    dashboard?.categoryBreakdown || []
  ).map((item, index) => ({
    name: item.category,
    value: Number(item.total || 0),
    color:
      CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }));

  const transactions =
    dashboard?.recentTransactions || [];

  const monthlyTrend =
    dashboard?.monthlyTrend || [];

  const currentMonth = new Intl.DateTimeFormat(
    "en-IN",
    {
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date());

  return (
    <div className="min-h-screen bg-[#080F1E]">
      <Sidebar onLogout={handleLogout} />

      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / Overview
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              Dashboard
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button className="hidden items-center gap-2 rounded-xl border border-white/[0.08] px-3 py-2 text-xs text-slate-400 transition hover:border-white/20 sm:flex">
              <Search size={15} />
              Search

              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px]">
                Ctrl K
              </span>
            </button>

            <button className="relative rounded-xl p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white">
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#35D6A0]" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#35D6A0]/30 bg-[#35D6A0]/10 text-sm font-bold text-[#35D6A0]">
              T
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* Welcome section */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm text-[#35D6A0]">
                Your financial overview
              </p>

              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Good to see you again.
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening with your money.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm text-slate-300">
                <CalendarDays size={16} />
                {currentMonth}
              </div>

              <button
                onClick={refreshDashboard}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm text-slate-300 transition hover:border-[#35D6A0]/30 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={
                    loading ? "animate-spin" : ""
                  }
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Loading state */}
          {loading && !dashboard && (
            <div className="mb-7 flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-[#121E32] p-10 text-sm text-slate-400">
              <LoaderCircle
                size={20}
                className="animate-spin text-[#35D6A0]"
              />
              Loading your financial data...
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="mb-7 rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
              <p className="text-sm font-semibold text-red-300">
                Unable to load your dashboard
              </p>

              <p className="mt-2 text-sm text-red-200/70">
                {error}
              </p>

              <button
                onClick={refreshDashboard}
                className="mt-4 rounded-lg bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/25"
              >
                Try again
              </button>
            </div>
          )}

          {/* Dashboard data */}
          {dashboard && (
            <>
              {/* Summary cards */}
              <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                  title="Total spending"
                  amount={formatCurrency(totalSpent)}
                  description="Across all time"
                  icon={Wallet}
                />

                <SummaryCard
                  title="This month's spending"
                  amount={formatCurrency(currentMonthSpent)}
                  change={formatPercentage(
                    monthOverMonthChange
                  )}
                  description={
                    monthOverMonthChange === null
                      ? "No previous-month comparison"
                      : "vs previous month"
                  }
                  icon={TrendingUp}
                  positive={
                    monthOverMonthChange === null
                      ? true
                      : monthOverMonthChange <= 0
                  }
                />

                <SummaryCard
                  title="Total transactions"
                  amount={transactionCount.toLocaleString(
                    "en-IN"
                  )}
                  description="All recorded expenses"
                  icon={ArrowLeftRight}
                />

                <SummaryCard
                  title="Budget remaining"
                  amount={
                    overallBudget
                      ? formatCurrency(
                          Math.max(remainingBudget, 0)
                        )
                      : "—"
                  }
                  change={
                    overallBudget
                      ? `${budgetUsedPercentage}%`
                      : null
                  }
                  description={
                    !overallBudget
                      ? "Set an overall budget"
                      : remainingBudget < 0
                        ? `${formatCurrency(
                            Math.abs(remainingBudget)
                          )} over budget`
                        : `Of ${formatCurrency(
                            budgetAmount
                          )} monthly budget used`
                  }
                  icon={Wallet}
                  positive={
                    overallBudget
                      ? remainingBudget >= 0
                      : true
                  }
                />
              </div>

              {/* Budget alert */}
              {showBudgetAlert && (
                <div
                  className={`mb-7 flex items-start gap-4 rounded-2xl border p-5 ${
                    budgetExceeded
                      ? "border-red-500/20 bg-red-500/10"
                      : "border-amber-500/20 bg-amber-500/10"
                  }`}
                >
                  <div
                    className={`rounded-xl p-3 ${
                      budgetExceeded
                        ? "bg-red-500/15 text-red-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    <AlertTriangle size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-sm font-bold ${
                        budgetExceeded
                          ? "text-red-300"
                          : "text-amber-300"
                      }`}
                    >
                      {budgetExceeded
                        ? "Monthly budget exceeded!"
                        : "You're approaching your monthly budget"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-300">
                      {budgetExceeded
                        ? `You've used ${budgetUsedPercentage}% of your budget and exceeded it by ${formatCurrency(
                            Math.abs(remainingBudget)
                          )}.`
                        : `You've used ${budgetUsedPercentage}% of your monthly budget. You have ${formatCurrency(
                            Math.max(remainingBudget, 0)
                          )} remaining.`}
                    </p>
                  </div>
                </div>
              )}

              {/* Charts */}
              <div className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
                <SpendingChart
                  monthlyTrend={monthlyTrend}
                />

                <CategoryBreakdown
                  categories={categoryData}
                  totalSpent={totalSpent}
                />
              </div>

              {/* Transactions and insights */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
                <RecentTransactions
                  transactions={transactions}
                  onViewAll={() =>
                    navigate("/transactions")
                  }
                />

                <section className="relative overflow-hidden rounded-2xl border border-[#35D6A0]/15 bg-gradient-to-br from-[#132C34] via-[#112638] to-[#121E32] p-6">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#35D6A0]/10 blur-3xl" />

                  <div className="relative">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D6A0]/15 text-[#35D6A0]">
                      <Sparkles size={21} />
                    </div>

                    <p className="text-xs font-semibold uppercase tracking-widest text-[#35D6A0]">
                      SpendWise insights
                    </p>

                    <h3 className="mt-3 font-heading text-xl font-bold leading-8 text-white">
                      Take control of your financial habits.
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      Track where your money goes, understand
                      your spending patterns and work towards
                      your financial goals.
                    </p>

                    <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                      <p className="text-xs text-slate-400">
                        Spending this month
                      </p>

                      <p className="mt-2 font-heading text-xl font-bold text-white">
                        {formatCurrency(currentMonthSpent)}
                      </p>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-[#35D6A0] transition-all"
                          style={{
                            width: `${
                              overallBudget
                                ? Math.min(
                                    Math.max(
                                      budgetUsedPercentage,
                                      0
                                    ),
                                    100
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-500">
                        {overallBudget
                          ? `${budgetUsedPercentage}% of ${formatCurrency(
                              budgetAmount
                            )} monthly budget used`
                          : "Set an overall budget to track your progress"}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        navigate("/change-password")
                      }
                      className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#35D6A0] transition hover:text-white"
                    >
                      Account security
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}

          <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-slate-600">
            SpendWise · Manage your money with clarity.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
