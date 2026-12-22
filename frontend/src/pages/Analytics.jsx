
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
  TrendingUp,
  LockKeyhole,
  LogOut,
  LoaderCircle,
  RefreshCw,
  IndianRupee,
  Receipt,
  ShoppingBag,
  Utensils,
  Car,
  House,
  ChevronDown,
} from "lucide-react";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getExpenses } from "../services/api";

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

const parseDate = (date) => {
  if (!date) return null;

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day);
};

const formatMonth = (date) =>
  date.toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });

const getMonthKey = (date) => {
  const parsed = parseDate(date);

  if (!parsed) return "";

  return `${parsed.getFullYear()}-${String(
    parsed.getMonth() + 1
  ).padStart(2, "0")}`;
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
              disabled={item.disabled}
              onClick={() => item.path && navigate(item.path)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-[#35D6A0]/10 text-[#35D6A0]"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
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

// Monthly spending chart
function MonthlyTrend({ data }) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
      <div className="mb-7 flex items-center justify-between">
        <h3 className="font-heading text-base font-bold text-white">
          Monthly spending trend
        </h3>

        <div className="flex items-center gap-2 text-xs text-[#35D6A0]">
          <TrendingUp size={15} />
          Spending
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="analyticsGradient"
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
              stroke="#ffffff0c"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              dy={12}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 11 }}
              tickFormatter={(value) =>
                `₹${Number(value).toLocaleString("en-IN")}`
              }
            />

            <Tooltip
              contentStyle={{
                background: "#17253B",
                border: "1px solid #ffffff15",
                borderRadius: "12px",
                color: "#fff",
              }}
              formatter={(value) => [
                formatCurrency(value),
                "Spent",
              ]}
            />

            <Area
              type="monotone"
              dataKey="amount"
              stroke="#35D6A0"
              strokeWidth={2.5}
              fill="url(#analyticsGradient)"
              activeDot={{
                r: 5,
                fill: "#35D6A0",
                stroke: "#121E32",
                strokeWidth: 3,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

// Category chart
function CategoryChart({ data, total }) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
      <h3 className="font-heading text-base font-bold text-white">
        Category distribution
      </h3>

      <div className="relative mx-auto mt-5 h-52 max-w-[230px]">
        {data.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data.map((item) => (
                    <Cell
                      key={item.category}
                      fill={item.color}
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
                  formatter={(value) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-500">
                Total
              </span>

              <span className="font-heading text-lg font-bold text-white">
                {formatCurrency(total)}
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
        {data.map((item) => (
          <div
            key={item.category}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="truncate text-xs text-slate-400">
                {item.category}
              </span>
            </div>

            <span className="text-xs font-semibold text-slate-200">
              {formatCurrency(item.amount)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

// Category comparison chart
function CategoryComparison({ data }) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
      <h3 className="font-heading text-base font-bold text-white">
        Spending by category
      </h3>

      <div className="mt-6 h-64 w-full">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ left: 10, right: 15 }}
            >
              <CartesianGrid
                stroke="#ffffff0c"
                horizontal={false}
              />

              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 10 }}
                tickFormatter={(value) => `₹${value}`}
              />

              <YAxis
                type="category"
                dataKey="category"
                width={90}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94A3B8", fontSize: 10 }}
              />

              <Tooltip
                contentStyle={{
                  background: "#17253B",
                  border: "1px solid #ffffff15",
                  borderRadius: "10px",
                  color: "#fff",
                }}
                formatter={(value) => formatCurrency(value)}
              />

              <Bar
                dataKey="amount"
                radius={[0, 6, 6, 0]}
                barSize={18}
              >
                {data.map((item) => (
                  <Cell
                    key={item.category}
                    fill={item.color}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No spending data available.
          </div>
        )}
      </div>
    </section>
  );
}

// Main Analytics page
function Analytics() {
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("6");

  const loadExpenses = async () => {
    try {
      const result = await getExpenses();
      setExpenses(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");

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

  const fetchExpenses = () => {
    setLoading(true);
    setError("");
    loadExpenses();
  };

  useEffect(() => {
    let isActive = true;

    const loadInitialExpenses = async () => {
      try {
        const result = await getExpenses();

        if (isActive) {
          setExpenses(result.data || []);
        }
      } catch (err) {
        if (!isActive) return;

        setError(err.message || "Unable to load analytics.");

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

    loadInitialExpenses();

    return () => {
      isActive = false;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const analytics = useMemo(() => {
    const now = new Date();

    const monthsToShow =
      period === "all" ? null : Number(period);

    const startDate = monthsToShow
      ? new Date(
          now.getFullYear(),
          now.getMonth() - monthsToShow + 1,
          1
        )
      : null;

    const filteredExpenses = expenses.filter((expense) => {
      const date = parseDate(expense.expenseDate);

      if (!date) return false;

      return !startDate || date >= startDate;
    });

    const totalSpent = filteredExpenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0
    );

    const transactionCount = filteredExpenses.length;

    const averageTransaction =
      transactionCount > 0
        ? totalSpent / transactionCount
        : 0;

    const currentMonthExpenses = filteredExpenses.filter(
      (expense) =>
        getMonthKey(expense.expenseDate) ===
        getMonthKey(
          `${now.getFullYear()}-${String(
            now.getMonth() + 1
          ).padStart(2, "0")}-01`
        )
    );

    const currentMonthSpent = currentMonthExpenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0
    );

    const monthlyMap = {};

    const monthsToDisplay = monthsToShow || 12;

    for (let i = monthsToDisplay - 1; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      const key = getMonthKey(
        `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}-01`
      );

      monthlyMap[key] = {
        month: formatMonth(date),
        amount: 0,
      };
    }

    filteredExpenses.forEach((expense) => {
      const key = getMonthKey(expense.expenseDate);

      if (monthlyMap[key]) {
        monthlyMap[key].amount += Number(expense.amount || 0);
      }
    });

    const monthlyData = Object.values(monthlyMap);

    const categoryMap = {};

    filteredExpenses.forEach((expense) => {
      const category = expense.category || "Other";

      categoryMap[category] =
        (categoryMap[category] || 0) +
        Number(expense.amount || 0);
    });

    const categoryData = Object.entries(categoryMap)
      .map(([category, amount], index) => ({
        category,
        amount,
        color:
          CATEGORY_COLORS[index % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.amount - a.amount);

    const highestCategory = categoryData[0] || null;

    return {
      totalSpent,
      transactionCount,
      averageTransaction,
      currentMonthSpent,
      monthlyData,
      categoryData,
      highestCategory,
    };
  }, [expenses, period]);

  const currentMonth = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-[#080F1E]">
      <Sidebar onLogout={handleLogout} />

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / Analytics
            </p>

            <p className="mt-1 text-sm font-semibold text-white">
              Analytics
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
                Financial insights
              </p>

              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Understand your spending.
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                {currentMonth}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                  className="appearance-none rounded-xl border border-white/[0.08] bg-[#121E32] py-3 pl-4 pr-10 text-sm text-slate-300 outline-none transition focus:border-[#35D6A0]/40"
                >
                  <option value="3">Last 3 months</option>
                  <option value="6">Last 6 months</option>
                  <option value="12">Last 12 months</option>
                  <option value="all">All time</option>
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <button
                onClick={fetchExpenses}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm text-slate-300 transition hover:border-[#35D6A0]/30 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {loading && (
            <div className="mb-7 flex items-center justify-center gap-3 rounded-2xl border border-white/[0.06] bg-[#121E32] p-10 text-sm text-slate-400">
              <LoaderCircle
                size={20}
                className="animate-spin text-[#35D6A0]"
              />
              Loading analytics...
            </div>
          )}

          {error && (
            <div className="mb-7 rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
              <p className="text-sm font-semibold text-red-300">
                Unable to load analytics
              </p>

              <p className="mt-2 text-sm text-red-200/70">
                {error}
              </p>

              <button
                onClick={fetchExpenses}
                className="mt-4 rounded-lg bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/25"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Total spending"
                  value={formatCurrency(analytics.totalSpent)}
                  icon={IndianRupee}
                  detail="For selected period"
                  color="bg-emerald-400/10 text-emerald-400"
                />

                <MetricCard
                  title="Transactions"
                  value={analytics.transactionCount.toLocaleString("en-IN")}
                  icon={Receipt}
                  detail="Recorded expenses"
                  color="bg-blue-400/10 text-blue-400"
                />

                <MetricCard
                  title="Average transaction"
                  value={formatCurrency(analytics.averageTransaction)}
                  icon={TrendingUp}
                  detail="Average expense amount"
                  color="bg-violet-400/10 text-violet-400"
                />

                <MetricCard
                  title="Highest category"
                  value={
                    analytics.highestCategory
                      ? analytics.highestCategory.category
                      : "—"
                  }
                  icon={ShoppingBag}
                  detail={
                    analytics.highestCategory
                      ? formatCurrency(analytics.highestCategory.amount)
                      : "No spending recorded"
                  }
                  color="bg-amber-400/10 text-amber-400"
                />
              </div>

              <div className="mb-7 grid grid-cols-1 gap-5">
                <MonthlyTrend data={analytics.monthlyData} />
              </div>

              <div className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-2">
                <CategoryChart
                  data={analytics.categoryData}
                  total={analytics.totalSpent}
                />

                <CategoryComparison
                  data={analytics.categoryData}
                />
              </div>

              <section className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 sm:p-6">
                <h3 className="font-heading text-base font-bold text-white">
                  Spending summary
                </h3>

                <div className="mt-6 divide-y divide-white/[0.05]">
                  {analytics.categoryData.map((item) => {
                    const percentage =
                      analytics.totalSpent > 0
                        ? (item.amount / analytics.totalSpent) * 100
                        : 0;

                    const Icon =
                      CATEGORY_ICONS[item.category] || Wallet;

                    return (
                      <div
                        key={item.category}
                        className="py-4 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-xl bg-white/[0.05] p-2.5 text-slate-300">
                              <Icon size={17} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {item.category}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {percentage.toFixed(1)}% of total spending
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-white">
                            {formatCurrency(item.amount)}
                          </p>
                        </div>

                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {analytics.categoryData.length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-500">
                      Add transactions to generate your spending summary.
                    </p>
                  )}
                </div>
              </section>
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

export default Analytics;
