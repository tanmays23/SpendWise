
import os
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq
from langchain_groq import ChatGroq


# Load the AI service environment variables.
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=False)


# Read Groq configuration.
API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

if not API_KEY:
    raise ValueError(
        "GROQ_API_KEY is missing from ai-service/.env"
    )


# Existing Groq client.
# Kept temporarily for the existing AI Insights implementation.
client = Groq(api_key=API_KEY)


# LangChain model.
# This will power categorisation, insights and the chat agent.
chat_model = ChatGroq(
    model=MODEL_NAME,
    temperature=0.2,
)
