
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Wallet,
  Tags,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Utensils,
  Car,
  House,
  Zap,
  ShoppingBag,
  Clapperboard,
  Heart,
  LoaderCircle,
  Search,
  Bell,
  ChevronRight,
} from "lucide-react";
import { apiRequest } from "../services/api";

const DEFAULT_ICONS = [
  Utensils,
  Car,
  House,
  Zap,
  ShoppingBag,
  Clapperboard,
  Heart,
  Tags,
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Transactions", icon: ArrowLeftRight, path: "/transactions" },
  { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
  { label: "Budgets", icon: Wallet, path: "/budgets" },
  { label: "Categories", icon: Tags, path: "/categories" },
];

function Categories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  })();

  const userInitial = user.name?.charAt(0)?.toUpperCase() || "T";

  const fetchCategories = async () => {
    try {
      setError("");
      const result = await apiRequest("/categories");
      setCategories(result.data || []);
    } catch (err) {
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  // Load categories when the page opens.
  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      try {
        setError("");

        const result = await apiRequest("/categories");

        if (isActive) {
          setCategories(result.data || []);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Unable to load categories.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await apiRequest(`/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify({ name: trimmedName }),
        });

        setSuccess("Category updated successfully.");
      } else {
        await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify({ name: trimmedName }),
        });

        setSuccess("Category added successfully.");
      }

      setName("");
      setEditingId(null);

      await fetchCategories();
    } catch (err) {
      setError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setName("");
    setError("");
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete the "${category.name}" category? Existing expenses will retain their saved category name.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/categories/${category.id}`, {
        method: "DELETE",
      });

      setCategories((previous) =>
        previous.filter((item) => item.id !== category.id)
      );

      if (editingId === category.id) {
        handleCancel();
      }

      setSuccess("Category deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete category.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#080F1E] text-[#F1F5F9]">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-7 lg:flex">
        <div className="mb-10 flex items-center gap-2 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#35D6A0] text-lg font-extrabold text-[#080F1E]">
            S
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight">
            Spend<span className="text-[#35D6A0]">Wise.</span>
          </h1>
        </div>

        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Workspace
        </div>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.path === "/categories";

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? "border border-[#35D6A0]/10 bg-[#35D6A0]/10 text-[#35D6A0]"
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

        <div className="mt-10 mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Preferences
        </div>

        <button
          onClick={() => navigate("/change-password")}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
        >
          <Settings size={19} />
          Settings
        </button>

        <div className="mt-auto">
          <div className="mb-5 rounded-2xl border border-[#35D6A0]/10 bg-gradient-to-br from-[#35D6A0]/10 to-transparent p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#35D6A0]/15 text-[#35D6A0]">
              <ChartNoAxesCombined size={19} />
            </div>

            <p className="text-sm font-bold text-white">Smart insights</p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Understand your spending habits and make smarter decisions.
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-white/[0.06] pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#35D6A0]/15 font-bold text-[#35D6A0]">
              {userInitial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "My Account"}
              </p>

              <p className="text-xs text-slate-500">Personal workspace</p>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-400"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-64">
        {/* Top header */}
        <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/90 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Workspace</span>
            <ChevronRight size={15} className="text-slate-600" />
            <span className="font-medium text-white">Categories</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-slate-500 sm:flex">
              <Search size={16} />
              Search

              <span className="ml-3 rounded border border-white/10 px-1.5 py-0.5 text-[10px]">
                Ctrl K
              </span>
            </div>

            <button
              title="Notifications"
              className="rounded-xl p-2.5 text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              <Bell size={19} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#35D6A0]/15 text-sm font-bold text-[#35D6A0]">
              {userInitial}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-10">
          {/* Page heading */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#35D6A0]">
                PERSONAL FINANCE
              </p>

              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                Categories
              </h2>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#121E32] px-5 py-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
                <Tags size={20} />
              </div>

              <div>
                <p className="text-xs text-slate-400">Total categories</p>
                <p className="text-xl font-bold text-white">
                  {categories.length}
                </p>
              </div>
            </div>
          </div>

          {/* Add / Edit category */}
          <section className="mb-9 rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
                {editingId ? <Pencil size={20} /> : <Plus size={21} />}
              </div>

              <h3 className="font-heading text-lg font-bold text-white">
                {editingId ? "Edit category" : "Add a category"}
              </h3>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter category name"
                maxLength={40}
                className="min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#080F1E] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#35D6A0]/60"
              />

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#35D6A0] px-6 py-3.5 text-sm font-bold text-[#080F1E] transition hover:brightness-110 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Check size={18} />
                )}

                {editingId ? "Save changes" : "Add category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3.5 text-sm text-slate-300 transition hover:bg-white/[0.05]"
                >
                  <X size={18} />
                  Cancel
                </button>
              )}
            </form>

            {error && (
              <p className="mt-4 text-sm text-red-400">{error}</p>
            )}

            {success && (
              <p className="mt-4 text-sm text-[#35D6A0]">{success}</p>
            )}
          </section>

          {/* Category list */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-white">
                Your categories
              </h3>

              <span className="text-sm text-slate-500">
                {categories.length} available
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center rounded-2xl border border-white/[0.06] bg-[#121E32] py-16 text-[#35D6A0]">
                <LoaderCircle size={30} className="animate-spin" />
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.06] bg-[#121E32] p-12 text-center">
                <Tags size={36} className="mx-auto mb-4 text-slate-500" />

                <p className="font-semibold text-slate-300">
                  No categories found
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Add your first category above.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {categories.map((category, index) => {
                  const Icon =
                    DEFAULT_ICONS[index % DEFAULT_ICONS.length];

                  return (
                    <div
                      key={category.id}
                      className="group flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-[#121E32] p-5 transition-all hover:-translate-y-0.5 hover:border-[#35D6A0]/30"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#35D6A0]/10 text-[#35D6A0]">
                        <Icon size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-white">
                          {category.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(category)}
                          title="Edit category"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-[#35D6A0]/10 hover:text-[#35D6A0]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          title="Delete category"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Categories;
