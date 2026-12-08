# SuccessOS ADK AI Service

Python FastAPI service powered by **Google Agent Development Kit (ADK)** and **Gemini** for read-only, evidence-backed student success reasoning.

## Architecture

- **Frontend (Next.js, port 3000)** → calls **Express Backend (port 5000)** `/api/ai/*`
- **Express Backend** → authenticates via `x-adk-secret` and calls **Python ADK Service (port 8000)**
- **Python ADK Service** → uses read-only tools (`tools/backend_tools.py`) to query **Express** (`/api/students`, `/api/attendance`, `/api/academics`, `/api/interventions`, `/api/settings`)

No Supabase credentials are stored in `ai-service/`, and all AI tools are strictly read-only.

## Windows PowerShell Setup

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `ai-service\.env` and set:
- `GOOGLE_API_KEY` — your Gemini API key
- `GEMINI_MODEL` — e.g. `gemini-3.5-flash`
- `EXPRESS_API_URL` — `http://localhost:5000/api`
- `ADK_SERVICE_SECRET` — shared secret matching `backend\.env`

## Start the Service

```powershell
cd ai-service
.\.venv\Scripts\Activate.ps1
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Available Endpoints

- `GET /health` — Service & Gemini configuration status
- `POST /api/agents/ask` — Natural-language coach Q&A (`{ "question": "...", "student_uuid": "..." }`)
- `POST /api/agents/student-risk` — Student Risk Analysis (`{ "student_uuid": "..." }`)
- `POST /api/agents/daily-briefing` — Daily Coach Briefing
