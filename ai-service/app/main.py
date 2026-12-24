
import logging
import os
import secrets
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field


# --------------------------------------------------
# ENVIRONMENT CONFIGURATION
# --------------------------------------------------

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=False)


# Import AI modules after loading environment variables.
from app.categorization import categorize_expense
from app.insights import generate_spending_insights
from app.chat_agent import chat_with_spendwise


logger = logging.getLogger(__name__)


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="SpendWise AI Service",
    description="AI-powered services for SpendWise.",
    version="1.0.0",
)


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class CategorizationRequest(BaseModel):
    title: str
    notes: str | None = None
    categories: list[str] | None = None


class ExpenseItem(BaseModel):
    title: str
    amount: float = Field(gt=0)
    category: str
    expenseDate: str


class InsightsRequest(BaseModel):
    expenses: list[ExpenseItem]


class ChatBudgetItem(BaseModel):
    category: str
    amount: float = Field(gt=0)
    month: str = Field(
        pattern=r"^\d{4}-(0[1-9]|1[0-2])$"
    )


class ChatHistoryItem(BaseModel):
    id: int = Field(gt=0)

    role: Literal["user", "assistant"]

    content: str = Field(
        min_length=1,
        max_length=5000,
    )


class ChatRequest(BaseModel):
    user_id: int = Field(gt=0)

    thread_id: str = Field(
        min_length=1,
        max_length=100,
    )

    message_id: int = Field(gt=0)

    message: str = Field(
        min_length=1,
        max_length=5000,
    )

    history: list[ChatHistoryItem] = Field(
        default_factory=list,
        max_length=50,
    )

    expenses: list[ExpenseItem] = Field(
        default_factory=list
    )

    budgets: list[ChatBudgetItem] = Field(
        default_factory=list
    )


# --------------------------------------------------
# API KEY AUTHENTICATION
# --------------------------------------------------

def verify_api_key(x_api_key: str):
    expected_key = os.getenv("AI_SERVICE_API_KEY", "")

    if not expected_key or not secrets.compare_digest(
        x_api_key.strip(),
        expected_key.strip(),
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key",
        )


# --------------------------------------------------
# ROOT AND HEALTH ENDPOINTS
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "SpendWise AI Service is running!",
        "status": "healthy",
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "spendwise-ai-service",
    }


# --------------------------------------------------
# EXPENSE CATEGORIZATION - LANGCHAIN
# --------------------------------------------------

@app.post("/categorize")
def categorize(
    request: CategorizationRequest,
    x_api_key: str = Header(default=""),
):
    verify_api_key(x_api_key)

    if not request.title.strip():
        raise HTTPException(
            status_code=400,
            detail="Expense title cannot be empty",
        )

    try:
        result = categorize_expense(
            title=request.title,
            notes=request.notes,
            categories=request.categories,
        )

        return {
            "success": True,
            "data": result,
        }

    except Exception as error:
        logger.exception("AI categorization failed")

        raise HTTPException(
            status_code=502,
            detail="AI categorization failed. Please try again.",
        ) from error


# --------------------------------------------------
# SPENDING INSIGHTS - LANGCHAIN
# --------------------------------------------------

@app.post("/insights")
def spending_insights(
    request: InsightsRequest,
    x_api_key: str = Header(default=""),
):
    verify_api_key(x_api_key)

    try:
        expenses = [
            expense.model_dump()
            for expense in request.expenses
        ]

        result = generate_spending_insights(expenses)

        return {
            "success": True,
            "data": result,
        }

    except Exception as error:
        logger.exception("AI spending insights failed")

        raise HTTPException(
            status_code=502,
            detail=(
                "AI spending insights generation failed. "
                "Please try again."
            ),
        ) from error


# --------------------------------------------------
# FINANCIAL CHAT - LANGGRAPH
# --------------------------------------------------

@app.post("/chat")
def financial_chat(
    request: ChatRequest,
    x_api_key: str = Header(default=""),
):
    verify_api_key(x_api_key)

    try:
        # Convert validated expenses into dictionaries.
        expenses = [
            expense.model_dump()
            for expense in request.expenses
        ]

        # Convert validated budgets into dictionaries.
        budgets = [
            budget.model_dump()
            for budget in request.budgets
        ]

        # Restore previously saved conversation history.
        history = [
            item.model_dump()
            for item in request.history
        ]

        # Execute the LangGraph financial assistant.
        result = chat_with_spendwise(
            user_id=request.user_id,
            thread_id=request.thread_id,
            message=request.message,
            expenses=expenses,
            budgets=budgets,
            history=history,
            message_id=request.message_id,
        )

        return {
            "success": True,
            "data": result,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

    except Exception as error:
        logger.exception("LangGraph chat request failed")

        raise HTTPException(
            status_code=502,
            detail="AI chat service failed. Please try again.",
        ) from error
