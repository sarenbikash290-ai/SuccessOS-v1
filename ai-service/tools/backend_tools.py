from typing import Any, Dict, Optional
import httpx
from config.settings import ADK_SERVICE_SECRET, EXPRESS_API_URL


def _headers() -> Dict[str, str]:
    headers = {"Content-Type": "application/json"}
    if ADK_SERVICE_SECRET:
        headers["x-adk-secret"] = ADK_SERVICE_SECRET
    return headers


def _get(path: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    url = f"{EXPRESS_API_URL}{path}"
    try:
        with httpx.Client(timeout=10.0) as client:
            resp = client.get(url, params=params, headers=_headers())
            resp.raise_for_status()
            return resp.json()
    except Exception as exc:
        return {"status": "error", "message": f"Backend tool request failed: {exc}", "data": []}


def get_cohort_students(search: str = "", limit: int = 50) -> Dict[str, Any]:
    """Read-only tool: Fetch students from the SuccessOS Express backend."""
    params: Dict[str, Any] = {"limit": min(max(limit, 1), 100)}
    if search.strip():
        params["search"] = search.strip()
    return _get("/students", params=params)


def get_student_dossier(student_uuid: str) -> Dict[str, Any]:
    """Read-only tool: Fetch a single student profile, attendance, academics, and interventions."""
    student = _get(f"/students/{student_uuid}")
    attendance = _get(f"/attendance/student/{student_uuid}")
    academics = _get(f"/academics/student/{student_uuid}")
    interventions = _get("/interventions", params={"student_id": student_uuid})
    return {
        "student": student.get("data"),
        "attendance_observations": attendance.get("data", []),
        "academic_records": academics.get("data", []),
        "interventions": interventions.get("data", []),
    }


def get_attendance_observations(limit: int = 100) -> Dict[str, Any]:
    """Read-only tool: Fetch recent attendance observations across the cohort."""
    return _get("/attendance", params={"limit": min(max(limit, 1), 200)})


def get_academic_records(limit: int = 100) -> Dict[str, Any]:
    """Read-only tool: Fetch recent academic performance records across the cohort."""
    return _get("/academics", params={"limit": min(max(limit, 1), 200)})


def get_interventions_queue(status: str = "") -> Dict[str, Any]:
    """Read-only tool: Fetch coach interventions from the SuccessOS backend."""
    params = {"status": status} if status.strip() else None
    return _get("/interventions", params=params)


def get_coach_settings() -> Dict[str, Any]:
    """Read-only tool: Fetch configured attendance and academic alert thresholds."""
    return _get("/settings")
