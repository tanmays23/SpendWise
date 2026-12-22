
import os
import json

from app.groq_client import client


def categorize_expense(title, notes=None, categories=None):
    if not categories:
        categories = [
            "Food",
            "Travel",
            "Shopping",
            "Bills",
            "Entertainment",
            "Health",
            "Education",
            "Groceries",
            "Other",
        ]

    prompt = f"""
    You are an expense categorization assistant.

    Expense title: {title}
    Additional notes: {notes or "None"}

    Choose exactly one category from this list:
    {categories}

    Return only valid JSON in this format:
    {{
        "category": "chosen category",
        "reason": "short explanation"
    }}
    """

    response = client.chat.completions.create(
        model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
        messages=[
            {
                "role": "system",
                "content": "You accurately categorize personal expenses."
            },
            {
                "role": "user",
                "content": prompt
            },
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )

    result = json.loads(response.choices[0].message.content)

    if result.get("category") not in categories:
        result["category"] = "Other"

    return result
