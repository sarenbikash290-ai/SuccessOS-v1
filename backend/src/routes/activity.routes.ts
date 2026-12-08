import { Router, Request, Response, NextFunction } from "express";
import { supabase } from "../config/supabase";

const router = Router();

function createHttpError(statusCode: number, message: string) {
  const err = new Error(message) as Error & { statusCode?: number };
  err.statusCode = statusCode;
  return err;
}

// GET /api/activity
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limitRaw = Number(req.query.limit ?? 50);
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(Math.floor(limitRaw), 200) : 50;

    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) return next(createHttpError(500, error.message));
    res.status(200).json({ status: "success", data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

// POST /api/activity
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const action = typeof body.action === "string" ? body.action.trim() : "";
    if (!action) {
      return next(createHttpError(400, "action is required"));
    }

    const payload: Record<string, unknown> = {
      actor_type: typeof body.actor_type === "string" ? body.actor_type : "coach",
      actor_label:
        typeof body.actor_label === "string" ? body.actor_label : "Taylor Morgan",
      action,
      source: typeof body.source === "string" ? body.source : "SuccessOS",
      result_status:
        typeof body.result_status === "string" ? body.result_status : "completed",
      details: body.details && typeof body.details === "object" ? body.details : {}
    };

    if (typeof body.student_id === "string" && body.student_id.trim()) {
      payload.student_id = body.student_id.trim();
    }

    const { data, error } = await supabase
      .from("activity_logs")
      .insert(payload)
      .select("*")
      .single();

    if (error) return next(createHttpError(400, error.message));
    res.status(201).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
});

export default router;
