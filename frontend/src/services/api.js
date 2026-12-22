
const API_BASE_URL = "http://localhost:3000/api";

// Generic API request handler
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
}

// Get dashboard data
export async function getDashboard() {
  return apiRequest("/expenses/dashboard");
}

// Get all expenses
export async function getExpenses() {
  return apiRequest("/expenses");
}

// Get a single expense
export async function getExpenseById(id) {
  return apiRequest(`/expenses/${id}`);
}

// Get AI-powered spending insights
export async function getSpendingInsights() {
  return apiRequest("/expenses/insights");
}