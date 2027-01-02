import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import {
  ArrowLeft,
  Receipt,
  CalendarDays,
  Tag,
  IndianRupee,
  FileText,
  Plus,
  LoaderCircle,
  CheckCircle2,
  Search,
  Filter,
  ArrowUpDown,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  CreditCard,
  Sparkles,
} from "lucide-react";

import { apiRequest, getExpenses } from "../services/api";

const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Other"];

const getToday = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

const getEmptyForm = (defaultCategory = "Food") => ({
  title: "",
  amount: "",
  category: defaultCategory,
  date: getToday(),
  paymentMethod: "Other",
  notes: "",
});

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

function getExpenseDateKey(date) {
  if (!date) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  return new Date(date).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

function formatDate(date) {
  if (!date) return "â€”";

  const [year, month, day] = date.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Transactions() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const [formData, setFormData] = useState(getEmptyForm);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [autoCategorize, setAutoCategorize] = useState(false);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [success, setSuccess] = useState("");

  // Search and filter states
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  async function fetchExpenses() {
    setLoading(true);

    try {
      const result = await getExpenses();
      setExpenses(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to retrieve expenses.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    setCategoriesLoading(true);

    try {
      const result = await apiRequest("/categories");
      const savedCategories = result.data || [];

      setCategories(savedCategories);

      const defaultCategory =
        savedCategories.find(
          (category) => category.name === "Food"
        )?.name || savedCategories[0]?.name || "";

      setFormData((previous) => ({
        ...previous,
        category:
          previous.category &&
          savedCategories.some(
            (category) => category.name === previous.category
          )
            ? previous.category
            : editingId !== null
              ? previous.category
              : defaultCategory,
      }));

      setCategoryError("");
    } catch (err) {
      setCategoryError(
        err.message || "Unable to load saved categories."
      );
    } finally {
      setCategoriesLoading(false);
    }
  }

  useEffect(() => {
  let isActive = true;

  const loadInitialData = async () => {
    // Load expenses
    try {
      const result = await getExpenses();

      if (isActive) {
        setExpenses(result.data || []);
        setError("");
      }
    } catch (err) {
      if (isActive) {
        setError(err.message || "Unable to retrieve expenses.");
      }
    } finally {
      if (isActive) {
        setLoading(false);
      }
    }

    // Load categories
    try {
      const result = await apiRequest("/categories");
      const savedCategories = result.data || [];

      if (isActive) {
        setCategories(savedCategories);

        const defaultCategory =
          savedCategories.find(
            (category) => category.name === "Food"
          )?.name || savedCategories[0]?.name || "";

        setFormData((previous) => ({
          ...previous,
          category:
            previous.category &&
            savedCategories.some(
              (category) => category.name === previous.category
            )
              ? previous.category
              : defaultCategory,
        }));

        setCategoryError("");
      }
    } catch (err) {
      if (isActive) {
        setCategoryError(
          err.message || "Unable to load saved categories."
        );
      }
    } finally {
      if (isActive) {
        setCategoriesLoading(false);
      }
    }
  };

  loadInitialData();

  return () => {
    isActive = false;
  };
}, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    // A manual category selection switches off AI categorization.
    if (name === "category") {
      setAutoCategorize(false);
    }

    setError("");
    setSuccess("");
  }

  function handleEdit(expense) {
    setEditingId(expense.id);
    setAutoCategorize(false);

    setFormData({
      title: expense.title,
      amount: String(expense.amount),
      category: expense.category,
      date: getExpenseDateKey(expense.expenseDate) || getToday(),
      paymentMethod: expense.paymentMethod || "Other",
      notes: expense.notes || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setAutoCategorize(false);

    setFormData(
      getEmptyForm(
        categories.find((category) => category.name === "Food")?.name ||
          categories[0]?.name ||
          ""
      )
    );

    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Please enter an expense title.");
      return;
    }

    if (
      !formData.amount ||
      !Number.isFinite(Number(formData.amount)) ||
      Number(formData.amount) <= 0
    ) {
      setError("Please enter a valid amount.");
      return;
    }

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    if (
      editingId === null &&
      !categories.some(
        (category) => category.name === formData.category
      )
    ) {
      setError("Please select one of your saved categories.");
      return;
    }

    if (!formData.date) {
      setError("Please select an expense date.");
      return;
    }

    if (!PAYMENT_METHODS.includes(formData.paymentMethod)) {
      setError("Please select a valid payment method.");
      return;
    }

    setSaving(true);

    const payload = {
      title: formData.title.trim(),
      amount: Number(formData.amount),
      category: formData.category,
      date: formData.date,
      paymentMethod: formData.paymentMethod,
      notes: formData.notes.trim(),

      // AI categorization is available when creating a new expense.
      autoCategorize: editingId === null && autoCategorize,
    };

    try {
      if (editingId !== null) {
        await apiRequest(`/expenses/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setSuccess("Expense updated successfully!");
        setEditingId(null);
      } else {
        await apiRequest("/expenses", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess(
          autoCategorize
            ? "Expense added and categorized by AI!"
            : "Expense added successfully!"
        );
      }

      setFormData(
        getEmptyForm(
          categories.find((category) => category.name === "Food")?.name ||
            categories[0]?.name ||
            ""
        )
      );

      setAutoCategorize(false);

      await fetchExpenses();
    } catch (err) {
      setError(err.message || "Unable to save expense.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(expense) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${expense.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(expense.id);

    try {
      await apiRequest(`/expenses/${expense.id}`, {
        method: "DELETE",
      });

      if (editingId === expense.id) {
        handleCancelEdit();
      }

      setSuccess("Expense deleted successfully!");

      await fetchExpenses();
    } catch (err) {
      setError(err.message || "Unable to delete expense.");
    } finally {
      setDeletingId(null);
    }
  }

  function clearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setStartDate("");
    setEndDate("");
    setMinAmount("");
    setMaxAmount("");
    setSortBy("date");
  }

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedCategory !== "All" ||
    startDate !== "" ||
    endDate !== "" ||
    minAmount !== "" ||
    maxAmount !== "";

  // Include legacy category names from existing transactions.
  const availableFilterCategories = useMemo(() => {
    return [
      ...new Set([
        ...categories.map((category) => category.name),
        ...expenses.map((expense) => expense.category),
      ]),
    ].sort((a, b) => a.localeCompare(b));
  }, [categories, expenses]);

  // Preserve an old category when editing an existing expense.
  const formCategories = useMemo(() => {
    const savedNames = categories.map((category) => category.name);

    if (
      editingId !== null &&
      formData.category &&
      !savedNames.includes(formData.category)
    ) {
      return [...savedNames, formData.category];
    }

    return savedNames;
  }, [categories, editingId, formData.category]);

  // Apply search, category, date and amount filters.
  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    if (search.trim()) {
      result = result.filter((expense) =>
        expense.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter(
        (expense) => expense.category === selectedCategory
      );
    }

    if (startDate) {
      result = result.filter(
        (expense) => getExpenseDateKey(expense.expenseDate) >= startDate
      );
    }

    if (endDate) {
      result = result.filter(
        (expense) => getExpenseDateKey(expense.expenseDate) <= endDate
      );
    }

    if (minAmount !== "") {
      result = result.filter(
        (expense) => Number(expense.amount) >= Number(minAmount)
      );
    }

    if (maxAmount !== "") {
      result = result.filter(
        (expense) => Number(expense.amount) <= Number(maxAmount)
      );
    }

    if (sortBy === "date") {
      result.sort(
        (a, b) => new Date(b.expenseDate) - new Date(a.expenseDate)
      );
    } else if (sortBy === "amount-high") {
      result.sort((a, b) => Number(b.amount) - Number(a.amount));
    } else if (sortBy === "amount-low") {
      result.sort((a, b) => Number(a.amount) - Number(b.amount));
    } else if (sortBy === "title") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [
    expenses,
    search,
    selectedCategory,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    sortBy,
  ]);

  const totalDisplayed = filteredExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  return (
    <div className="min-h-screen bg-background text-white">
      <Sidebar onLogout={handleLogout} />
      <main className="min-h-screen px-5 py-8 md:px-10 lg:ml-64">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => navigate("/")}
          className="mb-8 flex items-center gap-2 text-sm text-muted transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Receipt size={24} />
            </div>

            <h1 className="font-heading text-3xl font-bold">
              Transactions
            </h1>
          </div>

          <button
            onClick={() => {
              fetchExpenses();
              fetchCategories();
            }}
            disabled={loading || categoriesLoading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-card px-4 py-3 text-sm text-slate-300 transition hover:border-accent/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading || categoriesLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-card p-5">
            <p className="text-sm text-muted">Total transactions</p>
            <p className="mt-2 font-heading text-2xl font-bold">
              {expenses.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-card p-5">
            <p className="text-sm text-muted">Filtered spending</p>
            <p className="mt-2 font-heading text-2xl font-bold text-accent">
              {formatCurrency(totalDisplayed)}
            </p>
          </div>
        </div>

        {/* Add / Edit Expense Form */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-card p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              {editingId !== null ? (
                <Pencil size={20} />
              ) : (
                <Plus size={20} />
              )}
            </div>

            <h2 className="font-heading text-xl font-bold">
              {editingId !== null ? "Edit expense" : "Add an expense"}
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">

              {/* Expense title */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Expense title
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <FileText size={18} className="text-muted" />

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Lunch at restaurant"
                    maxLength={100}
                    className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Amount
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <IndianRupee size={18} className="text-muted" />

                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Category
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <Tag size={18} className="text-muted" />

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    disabled={categoriesLoading || formCategories.length === 0}
                    className="w-full bg-transparent py-3 text-white outline-none disabled:opacity-50"
                  >
                    {categoriesLoading ? (
                      <option value="" className="bg-card">
                        Loading categories...
                      </option>
                    ) : formCategories.length === 0 ? (
                      <option value="" className="bg-card">
                        No saved categories
                      </option>
                    ) : (
                      formCategories.map((category) => (
                        <option
                          key={category}
                          value={category}
                          className="bg-card"
                        >
                          {category}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* AI Auto-Categorization */}
                {editingId === null && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoCategorize((previous) => !previous);
                      setError("");
                      setSuccess("");
                    }}
                    disabled={
                      categoriesLoading ||
                      categories.length === 0 ||
                      saving
                    }
                    className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                      autoCategorize
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-white/10 text-slate-300 hover:border-accent/40 hover:text-accent"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <Sparkles size={16} />

                    {autoCategorize
                      ? "AI Auto-Categorization On"
                      : "AI Auto-Categorize"}
                  </button>
                )}

                {autoCategorize && editingId === null && (
                  <p className="mt-2 text-xs text-accent">
                    AI will choose the category based on the expense title
                    and notes.
                  </p>
                )}

                {categoryError && (
                  <p className="mt-2 text-xs text-red-400">
                    {categoryError}
                  </p>
                )}

                {!categoriesLoading &&
                  !categoryError &&
                  categories.length === 0 && (
                    <button
                      type="button"
                      onClick={() => navigate("/categories")}
                      className="mt-2 text-xs text-accent hover:underline"
                    >
                      Create a category first
                    </button>
                  )}
              </div>

              {/* Expense date */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Expense date
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <CalendarDays size={18} className="text-muted" />

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    max={getToday()}
                    className="w-full bg-transparent py-3 text-white outline-none"
                  />
                </div>
              </div>

              {/* Payment method */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Payment method
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <CreditCard size={18} className="text-muted" />

                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className="w-full bg-transparent py-3 text-white outline-none"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option
                        key={method}
                        value={method}
                        className="bg-card"
                      >
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Notes <span className="text-muted">(Optional)</span>
                </label>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-background px-4 focus-within:border-accent">
                  <FileText size={18} className="mt-3 text-muted" />

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Add any additional details..."
                    maxLength={500}
                    rows={2}
                    className="w-full resize-none bg-transparent py-3 text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/10 p-3 text-sm text-accent">
                <CheckCircle2 size={18} />
                {success}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving || categoriesLoading || categories.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 font-semibold text-background transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-8"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    {autoCategorize ? "AI categorizing..." : "Saving..."}
                  </>
                ) : (
                  <>
                    {editingId !== null ? (
                      <CheckCircle2 size={18} />
                    ) : autoCategorize ? (
                      <Sparkles size={18} />
                    ) : (
                      <Plus size={18} />
                    )}

                    {editingId !== null
                      ? "Save changes"
                      : autoCategorize
                        ? "Add with AI"
                        : "Add expense"}
                  </>
                )}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-6 py-3.5 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Transaction History */}
        <section className="rounded-2xl border border-white/10 bg-card p-6 md:p-8">
          <div className="mb-6">
            <h2 className="font-heading text-xl font-bold">
              Transaction history
            </h2>
          </div>

          {/* Search, category and sorting */}
          <div className="mb-4 grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4">
              <Search size={18} className="text-muted" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search transactions..."
                className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-600"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4">
              <Filter size={18} className="text-muted" />

              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
              >
                <option value="All" className="bg-card">
                  All categories
                </option>

                {availableFilterCategories.map((category) => (
                  <option
                    key={category}
                    value={category}
                    className="bg-card"
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-background px-4">
              <ArrowUpDown size={18} className="text-muted" />

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
              >
                <option value="date" className="bg-card">
                  Latest date
                </option>
                <option value="amount-high" className="bg-card">
                  Highest amount
                </option>
                <option value="amount-low" className="bg-card">
                  Lowest amount
                </option>
                <option value="title" className="bg-card">
                  Title Aâ€“Z
                </option>
              </select>
            </div>
          </div>

          {/* Date and amount filters */}
          <div className="mb-4 rounded-xl border border-white/10 bg-background/50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-300">
              <Filter size={16} className="text-accent" />
              Advanced filters
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-xs text-muted">
                  From date
                </label>

                <input
                  type="date"
                  value={startDate}
                  max={endDate || getToday()}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-background px-3 py-3 text-sm text-white outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-muted">
                  To date
                </label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  max={getToday()}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-background px-3 py-3 text-sm text-white outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-muted">
                  Minimum amount (â‚¹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={minAmount}
                  onChange={(event) => setMinAmount(event.target.value)}
                  placeholder="e.g. 100"
                  className="w-full rounded-xl border border-white/10 bg-background px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-accent"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-muted">
                  Maximum amount (â‚¹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={maxAmount}
                  onChange={(event) => setMaxAmount(event.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full rounded-xl border border-white/10 bg-background px-3 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-accent"
                />
              </div>
            </div>

            {startDate && endDate && startDate > endDate && (
              <p className="mt-3 text-xs text-red-400">
                The start date cannot be later than the end date.
              </p>
            )}

            {minAmount !== "" &&
              maxAmount !== "" &&
              Number(minAmount) > Number(maxAmount) && (
                <p className="mt-3 text-xs text-red-400">
                  The minimum amount cannot exceed the maximum amount.
                </p>
              )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 flex items-center gap-2 text-sm text-accent transition hover:text-emerald-300"
              >
                <X size={15} />
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-muted">
              <LoaderCircle size={22} className="animate-spin" />
              Loading transactions...
            </div>
          ) : error && expenses.length === 0 ? (
            <div className="py-12 text-center text-red-400">
              {error}
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="py-16 text-center">
              <Receipt size={36} className="mx-auto mb-3 text-slate-600" />

              <p className="font-medium text-white">
                No transactions found
              </p>

              <p className="mt-1 text-sm text-muted">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-muted">
                    <th className="px-4 py-4 font-medium">Expense</th>
                    <th className="px-4 py-4 font-medium">Category</th>
                    <th className="px-4 py-4 font-medium">Date</th>
                    <th className="px-4 py-4 font-medium">Payment</th>
                    <th className="px-4 py-4 text-right font-medium">Amount</th>
                    <th className="px-4 py-4 text-center font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses.map((expense) => (
                    <tr
                      key={expense.id}
                      className="border-b border-white/5 transition hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-4 font-medium text-white">
                        <div>{expense.title}</div>

                        {expense.notes && (
                          <p className="mt-1 max-w-xs truncate text-xs font-normal text-muted">
                            {expense.notes}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                          {expense.category}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-muted">
                        {formatDate(getExpenseDateKey(expense.expenseDate))}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                          {expense.paymentMethod || "Other"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right font-semibold text-white">
                        {formatCurrency(expense.amount)}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(expense)}
                            disabled={deletingId !== null || saving}
                            title="Edit expense"
                            aria-label={`Edit ${expense.title}`}
                            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent disabled:opacity-40"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(expense)}
                            disabled={deletingId !== null || saving}
                            title="Delete expense"
                            aria-label={`Delete ${expense.title}`}
                            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                          >
                            {deletingId === expense.id ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filteredExpenses.length > 0 && (
            <p className="mt-5 text-xs text-muted">
              Showing {filteredExpenses.length} of {expenses.length} transactions.
            </p>
          )}
        </section>
      </div>
      </main>
    </div>
  );
}

export default Transactions;
