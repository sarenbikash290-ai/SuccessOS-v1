import { Router, Request, Response, NextFunction } from "express";

const router = Router();

const ADK_SERVICE_URL = (process.env.ADK_SERVICE_URL || "http://localhost:8000").replace(/\/$/, "");
const ADK_SERVICE_SECRET = process.env.ADK_SERVICE_SECRET || "";

function createHttpError(statusCode: number, message: string) {
  const err = new Error(message) as Error & { statusCode?: number };
  err.statusCode = statusCode;
  return err;
}

async function callAdkService(path: string, method: "GET" | "POST", body?: unknown) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };
    if (ADK_SERVICE_SECRET) {
      headers["x-adk-secret"] = ADK_SERVICE_SECRET;
    }

    const resp = await fetch(`${ADK_SERVICE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const json = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw createHttpError(
        resp.status,
        (json as { detail?: string; message?: string }).detail ||
          (json as { message?: string }).message ||
          `ADK service error (${resp.status})`
      );
    }
    return json;
  } catch (err) {
    if ((err as { name?: string }).name === "AbortError") {
      throw createHttpError(504, "AI service request timed out");
    }
    if ((err as { statusCode?: number }).statusCode) {
      throw err;
    }
    throw createHttpError(
      503,
      "Python ADK AI service is unreachable. Start ai-service on port 8000 to enable live Gemini reasoning."
    );
  } finally {
    clearTimeout(timeout);
  }
}

router.get("/health", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await callAdkService("/health", "GET");
    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
});

router.post("/ask", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
    const student_uuid =
      typeof req.body?.student_uuid === "string" ? req.body.student_uuid.trim() : undefined;

    if (!question) {
      return next(createHttpError(400, "question is required"));
    }

    const result = await callAdkService("/api/agents/ask", "POST", {
      question,
      student_uuid
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/student-risk", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const student_uuid =
      typeof req.body?.student_uuid === "string" ? req.body.student_uuid.trim() : "";
    if (!student_uuid) {
      return next(createHttpError(400, "student_uuid is required"));
    }

    const result = await callAdkService("/api/agents/student-risk", "POST", {
      student_uuid
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/daily-briefing", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await callAdkService("/api/agents/daily-briefing", "POST");
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/daily-analysis", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await callAdkService("/api/agents/daily-analysis", "POST");
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/follow-up-plan", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const student_uuid =
      typeof req.body?.student_uuid === "string" ? req.body.student_uuid.trim() : "";
    const focus_topic =
      typeof req.body?.focus_topic === "string" ? req.body.focus_topic.trim() : undefined;
    if (!student_uuid) {
      return next(createHttpError(400, "student_uuid is required"));
    }

    const result = await callAdkService("/api/agents/follow-up-plan", "POST", {
      student_uuid,
      focus_topic
    });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
