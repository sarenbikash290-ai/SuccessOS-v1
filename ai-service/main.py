import logging
from typing import Optional
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from agents.orchestrator import run_orchestrator
from config.settings import ADK_SERVICE_SECRET, GEMINI_MODEL, GOOGLE_API_KEY, PORT

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("successos-ai-service")

app = FastAPI(title="SuccessOS ADK AI Service", version="1.0.0")


def _verify_secret(x_adk_secret: Optional[str]) -> None:
    if ADK_SERVICE_SECRET and x_adk_secret != ADK_SERVICE_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized ADK service request")


class AskRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    student_uuid: Optional[str] = None


class StudentRiskRequest(BaseModel):
    student_uuid: str = Field(..., min_length=10)


class FollowUpPlanRequest(BaseModel):
    student_uuid: str = Field(..., min_length=10)
    focus_topic: Optional[str] = None


@app.get("/health")
def health():
    return {
        "status": "success",
        "service": "successos-adk-ai",
        "model": GEMINI_MODEL,
        "gemini_configured": bool(GOOGLE_API_KEY),
    }


@app.post("/api/agents/ask")
async def ask_agent(
    payload: AskRequest,
    x_adk_secret: Optional[str] = Header(default=None),
):
    _verify_secret(x_adk_secret)
    prompt = payload.question.strip()
    if payload.student_uuid:
        prompt = f"Context student UUID: {payload.student_uuid}\n\nCoach question: {prompt}"
    try:
        result = await run_orchestrator(prompt)
        return {"status": "success", "data": result}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.exception("Error in /api/agents/ask")
        raise HTTPException(status_code=500, detail=f"Agent execution failed: {exc}")


@app.post("/api/agents/student-risk")
async def student_risk(
    payload: StudentRiskRequest,
    x_adk_secret: Optional[str] = Header(default=None),
):
    _verify_secret(x_adk_secret)
    prompt = (
        f"Perform a read-only Student Risk Analysis for student UUID '{payload.student_uuid}'. "
        "Call get_student_dossier and get_coach_settings. Summarize: overall status, "
        "documented evidence with dates/sources, risk indicators, data limitations, and "
        "recommended coach actions requiring human approval."
    )
    try:
        result = await run_orchestrator(prompt)
        return {"status": "success", "data": result}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.exception("Error in /api/agents/student-risk")
        raise HTTPException(status_code=500, detail=f"Student risk analysis failed: {exc}")


@app.post("/api/agents/daily-briefing")
async def daily_briefing(
    x_adk_secret: Optional[str] = Header(default=None),
):
    _verify_secret(x_adk_secret)
    prompt = (
        "Generate a Daily Coach Briefing using get_cohort_students, get_interventions_queue, "
        "and get_coach_settings. Organize into: Students requiring attention, Attendance & Academic "
        "concerns, Pending interventions, and Recommended priorities for today. Do not fabricate deadlines."
    )
    try:
        result = await run_orchestrator(prompt)
        return {"status": "success", "data": result}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.exception("Error in /api/agents/daily-briefing")
        raise HTTPException(status_code=500, detail=f"Daily briefing failed: {exc}")


@app.post("/api/agents/daily-analysis")
async def daily_analysis(
    x_adk_secret: Optional[str] = Header(default=None),
):
    _verify_secret(x_adk_secret)
    prompt = (
        "Run a Daily AI Analysis across the cohort. Call get_cohort_students, get_attendance_observations, "
        "get_academic_records, get_interventions_queue, and get_coach_settings. "
        "Report exact counts from the retrieved data: total students analyzed, students needing attention, "
        "students below attendance threshold, students below academic threshold, and open interventions. "
        "Prioritize flagged students into High priority, Needs attention, and On track with exact student_code, "
        "supporting records, dates, and recommended coach actions. Never invent statistics."
    )
    try:
        result = await run_orchestrator(prompt)
        return {"status": "success", "data": result}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.exception("Error in /api/agents/daily-analysis")
        raise HTTPException(status_code=500, detail=f"Daily analysis failed: {exc}")


@app.post("/api/agents/follow-up-plan")
async def follow_up_plan(
    payload: FollowUpPlanRequest,
    x_adk_secret: Optional[str] = Header(default=None),
):
    _verify_secret(x_adk_secret)
    topic = f" Focus topic: {payload.focus_topic}." if payload.focus_topic else ""
    prompt = (
        f"Prepare a Follow-up Plan for student UUID '{payload.student_uuid}'.{topic} "
        "Call get_student_dossier and get_coach_settings. Include: Reason for follow-up, "
        "Relevant student history with dates, Suggested discussion points, Recommended coach actions, "
        "Suggested follow-up timing (clearly labelled as a recommendation), What to verify, and "
        "What progress to monitor next. Do not automatically send messages."
    )
    try:
        result = await run_orchestrator(prompt)
        return {"status": "success", "data": result}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        logger.exception("Error in /api/agents/follow-up-plan")
        raise HTTPException(status_code=500, detail=f"Follow-up plan failed: {exc}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
