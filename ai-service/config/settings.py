import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
EXPRESS_API_URL = os.getenv("EXPRESS_API_URL", "http://localhost:5000/api").rstrip("/")
ADK_SERVICE_SECRET = os.getenv("ADK_SERVICE_SECRET", "").strip()
PORT = int(os.getenv("PORT", "8000"))
