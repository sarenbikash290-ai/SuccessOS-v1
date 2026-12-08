import { Router, Request, Response, NextFunction } from "express";
import { supabase } from "../config/supabase";

const router = Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function createHttpError(statusCode: number, message: string) {
  const err = new Error(message) as Error & { statusCode?: number };
  err.statusCode = statusCode;
  return err;
}

// GET /api/interventions
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const studentId =
      typeof req.query.student_id === "string" ? req.query.student_id.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

    let query = supabase
      .from("interventions")
      .select("*")
      .order("created_at", { ascending: false });

    if (studentId) {
      if (!UUID_REGEX.test(studentId)) {
        return next(createHttpError(400, "Invalid student_id UUID format"));
      }
      query = query.eq("student_id", studentId);
    }

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) return next(createHttpError(500, error.message));

    res.status(200).json({ status: "success", data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

// POST /api/interventions
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const student_id = typeof body.student_id === "string" ? body.student_id.trim() : "";
    const intervention_type =
      typeof body.intervention_type === "string" ? body.intervention_type.trim() : "";
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";

    if (!student_id || !UUID_REGEX.test(student_id)) {
      return next(createHttpError(400, "Valid student_id UUID is required"));
    }
    if (!intervention_type || !reason) {
      return next(createHttpError(400, "intervention_type and reason are required"));
    }

    const payload: Record<string, unknown> = {
      student_id,
      intervention_type,
      reason,
      priority: typeof body.priority === "string" ? body.priority : "Medium",
      status: typeof body.status === "string" ? body.status : "Pending approval",
      due_date:
        typeof body.due_date === "string" && body.due_date.trim()
          ? body.due_date.trim()
          : null,
      evidence_summary:
        typeof body.evidence_summary === "string" && body.evidence_summary.trim()
          ? body.evidence_summary.trim()
          : null
    };

    const { data, error } = await supabase
      .from("interventions")
      .insert(payload)
      .select("*")
      .single();

    if (error) return next(createHttpError(400, error.message));
    res.status(201).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
});

// PUT /api/interventions/:id
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!UUID_REGEX.test(id)) {
      return next(createHttpError(400, "Invalid intervention UUID format"));
    }

    const body = req.body ?? {};
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    };

    if (typeof body.status === "string") {
      updates.status = body.status;
      if (body.status === "Approved") updates.approved_at = new Date().toISOString();
      if (body.status === "Completed") updates.completed_at = new Date().toISOString();
    }
    if (typeof body.priority === "string") updates.priority = body.priority;
    if (body.due_date !== undefined) updates.due_date = body.due_date || null;
    if (body.evidence_summary !== undefined) {
      updates.evidence_summary = body.evidence_summary || null;
    }

    const { data, error } = await supabase
      .from("interventions")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) return next(createHttpError(400, error.message));
    if (!data) return next(createHttpError(404, "Intervention not found"));

    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
});

export default router;
