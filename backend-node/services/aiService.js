
const AI_SERVICE_URL =
    process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

function getApiKey() {
    const apiKey = process.env.AI_SERVICE_API_KEY;

    if (!apiKey) {
        throw new Error("AI_SERVICE_API_KEY is not configured");
    }

    return apiKey;
}

async function categorizeExpense({ title, notes, categories }) {
    const response = await fetch(`${AI_SERVICE_URL}/categorize`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-API-Key": getApiKey(),
        },
        body: JSON.stringify({ title, notes, categories }),
        signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`AI service returned ${response.status}: ${error}`);
    }

    const result = await response.json();
    return result.data;
}

async function generateSpendingInsights({ expenses }) {
    const response = await fetch(`${AI_SERVICE_URL}/insights`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-API-Key": getApiKey(),
        },
        body: JSON.stringify({ expenses }),
        signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`AI service returned ${response.status}: ${error}`);
    }

    const result = await response.json();
    return result.data;
}

module.exports = {
    categorizeExpense,
    generateSpendingInsights,
};
