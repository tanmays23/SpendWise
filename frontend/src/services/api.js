
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
}

// Dashboard
export async function getDashboard() {
  return apiRequest("/expenses/dashboard");
}

// Expenses
export async function getExpenses() {
  return apiRequest("/expenses");
}

export async function getExpenseById(id) {
  return apiRequest(`/expenses/${id}`);
}

// AI Insights
export async function getSpendingInsights() {
  return apiRequest("/expenses/insights");
}

// AI Assistant: send a message
export async function sendChatMessage(threadId, message) {
  return apiRequest("/chat", {
    method: "POST",
    body: JSON.stringify({
      threadId,
      message,
    }),
  });
}

// AI Assistant: retrieve saved conversations
export async function getChatThreads() {
  return apiRequest("/chat/threads");
}

// AI Assistant: retrieve messages from a conversation
export async function getChatHistory(threadId) {
  return apiRequest(`/chat/${encodeURIComponent(threadId)}`);
}
