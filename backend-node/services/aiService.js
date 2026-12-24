
const AI_SERVICE_URL =
    process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

function getApiKey() {
    const apiKey = process.env.AI_SERVICE_API_KEY;

    if (!apiKey) {
        throw new Error("AI_SERVICE_API_KEY is not configured");
    }

    return apiKey;
}

async function callAIService(endpoint, payload, timeout = 30000) {
    const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-API-Key": getApiKey(),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeout),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(
            `AI service returned ${response.status}: ${error}`
        );
    }

    const result = await response.json();

    if (!result.success) {
        throw new Error("AI service returned an unsuccessful response");
    }

    return result.data;
}

// Expense categorisation using LangChain.
async function categorizeExpense({ title, notes, categories }) {
    return callAIService(
        "/categorize",
        { title, notes, categories },
        15000
    );
}

// Spending insights using LangChain.
async function generateSpendingInsights({ expenses }) {
    return callAIService(
        "/insights",
        { expenses },
        60000
    );
}

// Financial chat using LangGraph.
async function chatWithSpendwise(payload) {
    return callAIService(
        "/chat",
        payload,
        90000
    );
}

module.exports = {
    categorizeExpense,
    generateSpendingInsights,
    chatWithSpendwise,
};
