
import os

from dotenv import load_dotenv
from groq import Groq

# Load environment variables from the ai-service/.env file
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("GROQ_API_KEY is missing from the .env file")

# Create the Groq client
client = Groq(api_key=api_key)
