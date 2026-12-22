
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  BrainCircuit,
  Wallet,
  Tags,
  Settings,
  CircleHelp,
  Sparkles,
  LockKeyhole,
  LogOut,
  RefreshCw,
  LoaderCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  MinusCircle,
  ArrowUpRight,
  WandSparkles,
} from "lucide-react";

import { getSpendingInsights } from "../services/api";

// Sidebar
function Sidebar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = [
    { label: "Overview", icon: LayoutDashboard, path: "/" },
    { label: "Transactions", icon: ArrowLeftRight, path: "/transactions" },
    { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
    { label: "AI Insights", icon: BrainCircuit, path: "/ai-insights" },
    { label: "Budgets", icon: Wallet, path: "/budgets" },
    { label: "Categories", icon: Tags, path: "/categories" },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-7 lg:flex">
      <div className="mb-12 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0] text-[#08131F]">
          <Wallet size={21} strokeWidth={2.5} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">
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

      <div className="mt-auto rounded-2xl border border-[#35D6A0]/15 bg-gradient-to-br from-[#35D6A0]/10 to-transparent p-4">
        <div className="mb-3 flex items-center gap-2 text-[#35D6A0]">
          <Sparkles size={17} />
          <span className="text-xs font-semibold">AI powered insights</span>
        </div>

        <p className="text-sm font-medium leading-6 text-slate-200">
          Understand your spending habits and make smarter financial decisions.
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 font-semibold text-white">
          T
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            My Account
          </p>
          <p className="text-xs text-slate-500">Personal workspace</p>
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

// Insight type styling
function getInsightStyle(type) {
  switch (type?.toLowerCase()) {
    case "positive":
      return {
        icon: CheckCircle2,
        color: "text-emerald-400",
        background: "bg-emerald-400/10",
        border: "border-emerald-400/15",
        label: "Positive",
      };

    case "warning":
      return {
        icon: AlertTriangle,
        color: "text-amber-400",
        background: "bg-amber-400/10",
        border: "border-amber-400/15",
        label: "Needs attention",
      };

    default:
      return {
        icon: MinusCircle,
        color: "text-sky-400",
        background: "bg-sky-400/10",
        border: "border-sky-400/15",
        label: "Observation",
      };
  }
}

// Insight card
function InsightCard({ insight }) {
  const style = getInsightStyle(insight.type);
  const Icon = style.icon;

  return (
    <div className={`rounded-2xl border ${style.border} bg-[#121E32] p-5`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className={`rounded-xl ${style.background} p-2.5 ${style.color}`}>
          <Icon size={19} />
        </div>

        <span className={`text-xs font-semibold ${style.color}`}>
          {style.label}
        </span>
      </div>

      <h3 className="text-base font-bold text-white">
        {insight.title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        {insight.description}
      </p>
    </div>
  );
}

// Recommendation card
function RecommendationCard({ recommendation, index }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-white/[0.06] bg-[#121E32] p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
        <Lightbulb size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#35D6A0]">
          RECOMMENDATION {index + 1}
        </p>

        <h3 className="mt-2 text-sm font-bold text-white">
          {recommendation.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          {recommendation.description}
        </p>
      </div>
    </div>
  );
}

function AIInsights() {
  const navigate = useNavigate();

  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

    const loadInsights = async () => {
    try {
      const result = await getSpendingInsights();
      setInsights(result.data);
    } catch (err) {
      const errorMessage = err.message?.toLowerCase() || "";

      if (
        errorMessage.includes("token") ||
        errorMessage.includes("unauthorized")
      ) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        "Our AI service is temporarily unavailable. Please try again shortly."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchInsights = () => {
    setLoading(true);
    setError("");
    loadInsights();
  };

    useEffect(() => {
    let isActive = true;

    const loadInitialInsights = async () => {
      try {
        const result = await getSpendingInsights();

        if (isActive) {
          setInsights(result.data);
        }
      } catch (err) {
        if (!isActive) return;

        const errorMessage = err.message?.toLowerCase() || "";

        if (
          errorMessage.includes("token") ||
          errorMessage.includes("unauthorized")
        ) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        setError(
          "Our AI service is temporarily unavailable. Please try again shortly."
        );
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadInitialInsights();

    return () => {
      isActive = false;
    };
  }, [navigate]);
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const hasExpenses =
    insights &&
    (insights.insights?.length > 0 ||
      insights.recommendations?.length > 0);

  return (
    <div className="min-h-screen bg-[#080F1E]">
      <Sidebar onLogout={handleLogout} />

      <main className="min-h-screen lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / AI Insights
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              AI Spending Analysis
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#35D6A0]/30 bg-[#35D6A0]/10 text-sm font-bold text-[#35D6A0]">
            T
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {/* Page heading */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[#35D6A0]">
                <WandSparkles size={17} />
                <p className="text-sm font-semibold">
                  Powered by Artificial Intelligence
                </p>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Your Spending Insights
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Discover patterns and find opportunities to save money.
              </p>
            </div>

            <button
              onClick={fetchInsights}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#121E32] px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-[#35D6A0]/30 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              {loading ? "Generating..." : "Refresh insights"}
            </button>
          </div>

          {/* AI introduction */}
          <div className="relative mb-7 overflow-hidden rounded-2xl border border-[#35D6A0]/15 bg-gradient-to-br from-[#132C34] via-[#112638] to-[#121E32] p-6 sm:p-8">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#35D6A0]/10 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#35D6A0]/15 text-[#35D6A0]">
                <BrainCircuit size={29} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#35D6A0]">
                  Your personal financial assistant
                </p>

                <h2 className="mt-2 text-xl font-bold text-white">
                  Understand your money better.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                  SpendWise AI analyses your recorded transactions to identify
                  spending patterns and suggest practical ways to manage your
                  expenses.
                </p>
              </div>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#121E32] p-8 text-center">
              <LoaderCircle
                size={35}
                className="animate-spin text-[#35D6A0]"
              />

              <h3 className="mt-5 text-base font-semibold text-white">
                Analysing your spending...
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Your AI assistant is reviewing your transactions.
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
              <div className="flex items-center gap-3 text-red-300">
                <AlertTriangle size={21} />
                <h3 className="font-semibold">
                  Unable to generate insights
                </h3>
              </div>

              <p className="mt-3 text-sm text-red-200/70">
                {error}
              </p>

              <button
                onClick={fetchInsights}
                className="mt-5 rounded-xl bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/25"
              >
                Try again
              </button>
            </div>
          )}

          {/* Successful response */}
          {!loading && !error && insights && (
            <>
              {/* Summary */}
              <section className="mb-7 rounded-2xl border border-white/[0.06] bg-[#121E32] p-6 sm:p-8">
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles size={19} className="text-[#35D6A0]" />
                  <h2 className="text-base font-bold text-white">
                    AI Spending Summary
                  </h2>
                </div>

                <p className="text-sm leading-7 text-slate-300 sm:text-base">
                  {insights.summary ||
                    "Your spending summary is not available."}
                </p>
              </section>

              {hasExpenses ? (
                <>
                  {/* Insights */}
                  <section className="mb-8">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Spending patterns
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          What your transactions reveal
                        </p>
                      </div>

                      <TrendingUp
                        size={21}
                        className="text-[#35D6A0]"
                      />
                    </div>

                    {insights.insights?.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {insights.insights.map((insight, index) => (
                          <InsightCard
                            key={`${insight.title}-${index}`}
                            insight={insight}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-white/[0.06] bg-[#121E32] p-5 text-sm text-slate-400">
                        No spending patterns were identified.
                      </p>
                    )}
                  </section>

                  {/* Recommendations */}
                  <section className="mb-8">
                    <div className="mb-5">
                      <div className="flex items-center gap-2">
                        <Lightbulb
                          size={20}
                          className="text-[#35D6A0]"
                        />
                        <h2 className="text-lg font-bold text-white">
                          Saving recommendations
                        </h2>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        Practical suggestions based on your spending data
                      </p>
                    </div>

                    {insights.recommendations?.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {insights.recommendations.map((recommendation, index) => (
                          <RecommendationCard
                            key={`${recommendation.title}-${index}`}
                            recommendation={recommendation}
                            index={index}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-white/[0.06] bg-[#121E32] p-5 text-sm text-slate-400">
                        No recommendations available right now.
                      </p>
                    )}
                  </section>
                </>
              ) : (
                <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#35D6A0]/10 text-[#35D6A0]">
                    <Wallet size={25} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-white">
                    Start recording your expenses
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                    Add some transactions to receive personalized spending
                    patterns and saving recommendations.
                  </p>

                  <button
                    onClick={() => navigate("/transactions")}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#35D6A0] px-5 py-3 text-sm font-bold text-[#08131F] transition hover:bg-[#28bd8c]"
                  >
                    Add transactions
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}

          <footer className="mt-10 border-t border-white/[0.06] py-5 text-center text-xs text-slate-600">
            SpendWise · AI-powered financial insights.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default AIInsights;
