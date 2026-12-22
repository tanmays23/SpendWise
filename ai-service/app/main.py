
import os
import secrets
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from app.categorization import categorize_expense
from app.insights import generate_spending_insights

# Load environment variables
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=True)

app = FastAPI(
    title="SpendWise AI Service",
    description="AI-powered services for SpendWise.",
    version="1.0.0",
)


class CategorizationRequest(BaseModel):
    title: str
    notes: str | None = None
    categories: list[str] | None = None


class ExpenseItem(BaseModel):
    title: str
    amount: float
    category: str
    expenseDate: str


class InsightsRequest(BaseModel):
    expenses: list[ExpenseItem]


def verify_api_key(x_api_key: str):
    expected_key = os.getenv("AI_SERVICE_API_KEY", "")

    if not expected_key or not secrets.compare_digest(
        x_api_key.strip(), expected_key.strip()
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing API key",
        )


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

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI categorization failed. Please try again.",
        )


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

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI spending insights generation failed. Please try again.",
        )
