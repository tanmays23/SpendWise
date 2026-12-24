
import json
import re
from datetime import datetime
from typing import Annotated, Any

from typing_extensions import TypedDict

from langchain_core.messages import (
    AIMessage,
    AnyMessage,
    HumanMessage,
    SystemMessage,
)
from langchain_core.tools import tool

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import InjectedState, ToolNode, tools_condition

from app.groq_client import chat_model


# --------------------------------------------------
# 1. GRAPH STATE
# --------------------------------------------------

class SpendWiseChatState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    expenses: list[dict[str, Any]]
    budgets: list[dict[str, Any]]
    user_id: int


# --------------------------------------------------
# 2. HELPER FUNCTIONS
# --------------------------------------------------

def validate_month(month: str) -> bool:
    """Validate a month in YYYY-MM format."""

    if not isinstance(month, str):
        return False

    if not re.fullmatch(r"\d{4}-\d{2}", month):
        return False

    try:
        datetime.strptime(month, "%Y-%m")
        return True
    except ValueError:
        return False


def get_month_expenses(
    expenses: list[dict[str, Any]],
    month: str,
) -> list[dict[str, Any]]:
    """Return expenses belonging to a particular month."""

    return [
        expense
        for expense in expenses
        if str(expense.get("expenseDate", "")).startswith(month)
    ]


def calculate_total(expenses: list[dict[str, Any]]) -> float:
    """Calculate total spending using Python."""

    return round(
        sum(float(expense["amount"]) for expense in expenses),
        2,
    )


# --------------------------------------------------
# 3. FINANCIAL TOOLS
# --------------------------------------------------

@tool
def get_spending_by_category(
    month: str,
    state: Annotated[dict, InjectedState],
) -> str:
    """
    Get the user's total spending grouped by category
    for a specified month in YYYY-MM format.
    """

    if not validate_month(month):
        return "Invalid month. Use YYYY-MM format."

    expenses = get_month_expenses(
        state.get("expenses", []),
        month,
    )

    if not expenses:
        return f"No expenses were recorded for {month}."

    category_totals = {}

    for expense in expenses:
        category = expense["category"]
        amount = float(expense["amount"])

        category_totals[category] = (
            category_totals.get(category, 0) + amount
        )

    total = calculate_total(expenses)

    result = [
        {
            "category": category,
            "amount": round(amount, 2),
            "percentage": round(
                (amount / total) * 100, 2
            ) if total else 0,
        }
        for category, amount in sorted(
            category_totals.items(),
            key=lambda item: item[1],
            reverse=True,
        )
    ]

    return json.dumps({
        "month": month,
        "total_spent": total,
        "category_breakdown": result,
    })


@tool
def get_top_expenses(
    month: str,
    n: int,
    state: Annotated[dict, InjectedState],
) -> str:
    """
    Get the user's largest expenses for a specified month.
    The number of results must be between 1 and 10.
    """

    if not validate_month(month):
        return "Invalid month. Use YYYY-MM format."

    if not isinstance(n, int) or n < 1 or n > 10:
        return "The number of expenses must be between 1 and 10."

    expenses = get_month_expenses(
        state.get("expenses", []),
        month,
    )

    if not expenses:
        return f"No expenses were recorded for {month}."

    top_expenses = sorted(
        expenses,
        key=lambda expense: float(expense["amount"]),
        reverse=True,
    )[:n]

    result = [
        {
            "title": expense["title"],
            "amount": float(expense["amount"]),
            "category": expense["category"],
            "date": expense["expenseDate"],
        }
        for expense in top_expenses
    ]

    return json.dumps({
        "month": month,
        "top_expenses": result,
    })


@tool
def compare_months(
    month_a: str,
    month_b: str,
    state: Annotated[dict, InjectedState],
) -> str:
    """
    Compare the user's total spending between two months.
    Both months must use YYYY-MM format.
    """

    if not validate_month(month_a) or not validate_month(month_b):
        return "Both months must use YYYY-MM format."

    expenses = state.get("expenses", [])

    expenses_a = get_month_expenses(expenses, month_a)
    expenses_b = get_month_expenses(expenses, month_b)

    total_a = calculate_total(expenses_a)
    total_b = calculate_total(expenses_b)

    if total_a > 0:
        change_percent = round(
            ((total_b - total_a) / total_a) * 100,
            2,
        )
    elif total_b == 0:
        change_percent = 0
    else:
        change_percent = None

    return json.dumps({
        "month_a": month_a,
        "month_a_total": total_a,
        "month_b": month_b,
        "month_b_total": total_b,
        "difference": round(total_b - total_a, 2),
        "percentage_change": change_percent,
        "note": (
            "Percentage change is unavailable because "
            "the first month's spending was zero."
            if change_percent is None
            else None
        ),
    })


@tool
def get_budget_status(
    month: str,
    state: Annotated[dict, InjectedState],
) -> str:
    """
    Check the user's overall and category-specific budgets
    and spending for a specified month.
    """

    if not validate_month(month):
        return "Invalid month. Use YYYY-MM format."

    budgets = [
        budget
        for budget in state.get("budgets", [])
        if budget.get("month") == month
    ]

    if not budgets:
        return f"No budgets have been configured for {month}."

    expenses = get_month_expenses(
        state.get("expenses", []),
        month,
    )

    total_spent = calculate_total(expenses)

    category_totals = {}

    for expense in expenses:
        category = expense["category"]

        category_totals[category] = (
            category_totals.get(category, 0)
            + float(expense["amount"])
        )

    results = []

    for budget in budgets:
        category = budget["category"]
        budget_amount = float(budget["amount"])

        spent = (
            total_spent
            if category == "Overall"
            else category_totals.get(category, 0)
        )

        remaining = round(budget_amount - spent, 2)

        percentage = round(
            (spent / budget_amount) * 100,
            2,
        ) if budget_amount > 0 else 0

        if percentage >= 100:
            status = "over_budget"
        elif percentage >= 80:
            status = "near_limit"
        else:
            status = "within_budget"

        results.append({
            "category": category,
            "budget": round(budget_amount, 2),
            "spent": round(spent, 2),
            "remaining": remaining,
            "percentage_used": percentage,
            "status": status,
        })

    return json.dumps({
        "month": month,
        "budget_status": results,
    })


# --------------------------------------------------
# 4. REGISTER AVAILABLE TOOLS
# --------------------------------------------------

financial_tools = [
    get_spending_by_category,
    get_top_expenses,
    compare_months,
    get_budget_status,
]


# --------------------------------------------------
# 5. SYSTEM PROMPT
# --------------------------------------------------

SYSTEM_PROMPT = """
You are SpendWise, a helpful personal finance assistant.

You answer questions using the user's actual financial data.

RULES:

1. Use the available financial tools to retrieve actual numbers.
2. Never invent expenses, totals, budgets or transactions.
3. Never calculate financial totals yourself when a tool
   can provide them.
4. Never execute SQL or modify database records.
5. All tools are read-only.
6. Do not reveal information belonging to another user.
7. If data is unavailable, explain that clearly.
8. If a question refers to a particular month, use YYYY-MM.
9. Do not invent a budget when none exists.
10. Explain financial comparisons in simple language.

You can use:
- get_spending_by_category
- get_top_expenses
- compare_months
- get_budget_status

Be friendly, concise and accurate.
Use INR when discussing money.
"""


# --------------------------------------------------
# 6. CREATE THE LANGGRAPH AGENT
# --------------------------------------------------

model_with_tools = chat_model.bind_tools(financial_tools)


def call_agent(state: SpendWiseChatState):
    """Ask the language model to answer or select a tool."""

    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        *state["messages"],
    ]

    response = model_with_tools.invoke(messages)

    return {
        "messages": [response]
    }


builder = StateGraph(SpendWiseChatState)

builder.add_node("agent", call_agent)

builder.add_node(
    "tools",
    ToolNode(financial_tools),
)

builder.add_edge(START, "agent")

builder.add_conditional_edges(
    "agent",
    tools_condition,
)

builder.add_edge("tools", "agent")


# Temporary development checkpointer.
# We will add durable chat history through PostgreSQL later.
memory = InMemorySaver()

chat_graph = builder.compile(
    checkpointer=memory,
)


# --------------------------------------------------
# 7. PUBLIC CHAT FUNCTION
# --------------------------------------------------


def chat_with_spendwise(
    user_id: int,
    thread_id: str,
    message: str,
    expenses: list[dict[str, Any]],
    budgets: list[dict[str, Any]],
    history: list[dict[str, Any]] | None = None,
    message_id: int | None = None,
) -> dict[str, Any]:
    """Run a user-scoped chat turn and restore saved history."""

    if not isinstance(user_id, int) or user_id <= 0:
        raise ValueError("Invalid user ID.")

    if not isinstance(thread_id, str) or not thread_id.strip():
        raise ValueError("A valid thread ID is required.")

    if len(thread_id) > 100:
        raise ValueError("Thread ID is too long.")

    if not isinstance(message, str) or not message.strip():
        raise ValueError("Message cannot be empty.")

    if len(message) > 5000:
        raise ValueError("Message cannot exceed 5000 characters.")

    if not isinstance(message_id, int) or message_id <= 0:
        raise ValueError("A valid message ID is required.")

    history = history or []

    if len(history) > 50:
        history = history[-50:]

    # Each user's conversation has a separate graph checkpoint.
    scoped_thread_id = f"user-{user_id}-thread-{thread_id}"

    config = {
        "configurable": {
            "thread_id": scoped_thread_id
        }
    }

    # Check whether this conversation already exists in
    # the current LangGraph checkpointer.
    snapshot = chat_graph.get_state(config)

    checkpoint_messages = (
        snapshot.values.get("messages", [])
        if snapshot and snapshot.values
        else []
    )

    if checkpoint_messages:
        # Existing conversation: append only the new message.
        input_messages = [
            HumanMessage(
                content=message.strip(),
                id=f"db-{message_id}",
            )
        ]

    else:
        # New conversation or FastAPI restart:
        # restore messages previously saved by Node in PostgreSQL.
        input_messages = []

        for item in history:
            role = item.get("role")
            content = item.get("content")
            saved_id = item.get("id")

            if (
                not isinstance(saved_id, int)
                or saved_id <= 0
                or not isinstance(content, str)
            ):
                continue

            message_key = f"db-{saved_id}"

            if role == "user":
                input_messages.append(
                    HumanMessage(
                        content=content,
                        id=message_key,
                    )
                )

            elif role == "assistant":
                input_messages.append(
                    AIMessage(
                        content=content,
                        id=message_key,
                    )
                )

        input_messages.append(
            HumanMessage(
                content=message.strip(),
                id=f"db-{message_id}",
            )
        )

    result = chat_graph.invoke(
        {
            "messages": input_messages,
            "expenses": expenses,
            "budgets": budgets,
            "user_id": user_id,
        },
        config=config,
    )

    final_message = result["messages"][-1].content

    if not isinstance(final_message, str):
        final_message = json.dumps(
            final_message,
            ensure_ascii=False,
        )

    return {
        "thread_id": thread_id,
        "reply": final_message,
    }
