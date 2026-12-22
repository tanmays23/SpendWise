
import os
import json

from app.groq_client import client


def generate_spending_insights(expenses):
    if not expenses:
        return {
            "summary": "You haven't recorded any expenses yet. Start adding transactions to receive personalized spending insights.",
            "insights": [],
            "recommendations": [],
        }

    total_spent = sum(float(expense["amount"]) for expense in expenses)

    category_totals = {}

    for expense in expenses:
        category = expense["category"]
        amount = float(expense["amount"])

        category_totals[category] = (
            category_totals.get(category, 0) + amount
        )

    category_breakdown = [
        {
            "category": category,
            "amount": round(amount, 2),
            "percentage": round(
                (amount / total_spent) * 100, 2
            ) if total_spent else 0,
        }
        for category, amount in sorted(
            category_totals.items(),
            key=lambda item: item[1],
            reverse=True,
        )
    ]

    highest_expenses = sorted(
        expenses,
        key=lambda expense: float(expense["amount"]),
        reverse=True,
    )[:5]

    analysis_data = {
        "total_spent": round(total_spent, 2),
        "transaction_count": len(expenses),
        "average_transaction": round(
            total_spent / len(expenses), 2
        ),
        "category_breakdown": category_breakdown,
        "highest_expenses": [
            {
                "title": expense["title"],
                "amount": float(expense["amount"]),
                "category": expense["category"],
                "date": expense["expenseDate"],
            }
            for expense in highest_expenses
        ],
    }

    prompt = f"""
    You are SpendWise, a personal finance analysis assistant.

    Analyze the following user's actual expense data.

    EXPENSE DATA:
    {json.dumps(analysis_data, indent=2)}

    Your task:
    1. Write a short and useful overall spending summary.
    2. Identify 3 to 5 meaningful spending insights.
    3. Provide 3 practical and realistic saving recommendations.
    4. Identify unusually high spending only when supported by the data.
    5. Do not invent income, budgets, or financial information.
    6. Do not assume that high spending is automatically bad.
    7. Use Indian Rupees (₹) when mentioning amounts.
    8. Keep the language simple and actionable.

    Return ONLY valid JSON in this format:

    {{
        "summary": "A short overall spending summary",
        "insights": [
            {{
                "title": "Insight title",
                "description": "Explanation supported by the data",
                "type": "positive"
            }}
        ],
        "recommendations": [
            {{
                "title": "Recommendation title",
                "description": "Practical recommendation"
            }}
        ]
    }}

    The insight type must be one of:
    positive, warning, neutral.
    """

    response = client.chat.completions.create(
        model=os.getenv(
            "GROQ_MODEL",
            "openai/gpt-oss-120b"
        ),
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a careful personal finance "
                    "analyst. Only make claims supported "
                    "by the supplied expense data."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
    )

    result = json.loads(
        response.choices[0].message.content
    )

    return {
        "summary": result.get("summary", ""),
        "insights": result.get("insights", []),
        "recommendations": result.get("recommendations", []),
    }
