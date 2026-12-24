
import json
from typing import Literal

from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate

from app.groq_client import chat_model


# 1. Define the structure of each insight.
class SpendingInsight(BaseModel):
    title: str = Field(
        description="A short title describing the spending insight."
    )

    description: str = Field(
        description="An explanation supported by the user's actual data."
    )

    type: Literal["positive", "warning", "neutral"] = Field(
        description="The type of insight."
    )


# 2. Define the structure of each recommendation.
class SpendingRecommendation(BaseModel):
    title: str = Field(
        description="A short saving recommendation title."
    )

    description: str = Field(
        description="A practical and realistic recommendation."
    )


# 3. Define the complete AI response.
class SpendingInsightsResult(BaseModel):
    summary: str = Field(
        description="A short overview of the user's spending."
    )

    insights: list[SpendingInsight] = Field(
        min_length=3,
        max_length=5,
        description="Three to five specific spending insights."
    )

    recommendations: list[SpendingRecommendation] = Field(
        min_length=3,
        max_length=3,
        description="Exactly three practical recommendations."
    )


# 4. Configure the LangChain structured-output model.
structured_insights_model = chat_model.with_structured_output(
    SpendingInsightsResult,
    method="function_calling",
)


# 5. Create the LangChain prompt.

insights_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
        You are SpendWise, a careful personal finance
        analysis assistant.

        Analyze only the actual financial data provided.

        Strict rules:
        - Never invent income, expenses or budgets.
        - Never invent spending limits or financial targets.
        - Never assume a monthly budget exists.
        - Never describe spending as high, low, good or bad
          without an explicitly supplied benchmark.
        - Do not promise future savings.
        - Do not assume an expense is unnecessary.
        - Do not infer information that is not supported
          by the transaction titles or supplied data.
        - All arithmetic is calculated in Python.
        - Do not recalculate or invent financial statistics.
        - Do not compare months unless comparison data is supplied.
        - Recommendations must be practical and based
          on the actual spending information.
        - If the data is limited, acknowledge its limitations.
        - Use Indian Rupees (INR) when discussing money.
        - Use simple, friendly language.
        - NEVER suggest a specific budget, weekly allowance,
          spending limit or savings target unless the user
          explicitly supplied that figure.
        - NEVER invent numerical amounts in recommendations.
        - Do not call spending high, low or elevated without
          historical data or an explicit benchmark.
        - Do not assume a transaction is unnecessary.
        - Prefer practical, non-numerical suggestions.
        - If no meaningful recommendation can be made from
          the available data, say so honestly.

        Insight types:
        positive: A genuinely positive observed pattern.
        warning: A pattern worth reviewing based on evidence.
        neutral: A factual observation without judgment.

        Return three to five insights and exactly
        three practical recommendations.
        """
    ),
    (
        "human",
        """
        Analyze the following expense information.

        EXPENSE ANALYSIS:
        {analysis_data}

        Generate:
        1. A short overall spending summary.
        2. Three to five meaningful spending insights.
        3. Three practical recommendations.

        Every financial statement must be supported
        by the supplied data.
        """
    ),
])



# 6. Connect the prompt and model.
insights_chain = insights_prompt | structured_insights_model


# 7. Main function called by FastAPI.
def generate_spending_insights(expenses):

    # Handle users without expenses.
    if not expenses:
        return {
            "summary": (
                "You haven't recorded any expenses yet. "
                "Start adding transactions to receive "
                "personalized spending insights."
            ),
            "insights": [],
            "recommendations": [],
        }

    # Calculate spending statistics in Python.
    total_spent = sum(
        float(expense["amount"])
        for expense in expenses
    )

    category_totals = {}

    for expense in expenses:
        category = expense["category"]
        amount = float(expense["amount"])

        category_totals[category] = (
            category_totals.get(category, 0) + amount
        )

    # Calculate category percentages.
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

    # Find the five highest expenses.
    highest_expenses = sorted(
        expenses,
        key=lambda expense: float(expense["amount"]),
        reverse=True,
    )[:5]

    # Prepare verified analysis data.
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

    # Execute the LangChain chain.
    result = insights_chain.invoke({
        "analysis_data": json.dumps(
            analysis_data,
            indent=2,
            ensure_ascii=False,
        )
    })

    # Convert Pydantic output into a JSON-friendly dictionary.
    return result.model_dump()
