import { Router, Request, Response, NextFunction } from "express";
import { supabase } from "../config/supabase";

const router = Router();

function createHttpError(statusCode: number, message: string) {
  const err = new Error(message) as Error & { statusCode?: number };
  err.statusCode = statusCode;
  return err;
}

// GET /api/settings
router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, error } = await supabase
      .from("coach_settings")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) return next(createHttpError(500, error.message));
    res.status(200).json({ status: "success", data: data ?? null });
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings
router.put("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const { data: existing, error: fetchErr } = await supabase
      .from("coach_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (fetchErr) return next(createHttpError(500, fetchErr.message));
    if (!existing) {
      return next(createHttpError(404, "Coach settings record not found"));
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    };

    if (body.attendance_alert_threshold !== undefined) {
      const val = Number(body.attendance_alert_threshold);
      if (Number.isNaN(val) || val < 0 || val > 100) {
        return next(
          createHttpError(400, "attendance_alert_threshold must be between 0 and 100")
        );
      }
      updates.attendance_alert_threshold = val;
    }

    if (body.academic_alert_threshold !== undefined) {
      const val = Number(body.academic_alert_threshold);
      if (Number.isNaN(val) || val < 0 || val > 100) {
        return next(
          createHttpError(400, "academic_alert_threshold must be between 0 and 100")
        );
      }
      updates.academic_alert_threshold = val;
    }

    if (body.notifications && typeof body.notifications === "object") {
      updates.notifications = body.notifications;
    }
    if (body.monitoring_preferences && typeof body.monitoring_preferences === "object") {
      updates.monitoring_preferences = body.monitoring_preferences;
    }

    const { data, error } = await supabase
      .from("coach_settings")
      .update(updates)
      .eq("id", existing.id)
      .select("*")
      .single();

    if (error) return next(createHttpError(400, error.message));
    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
});

export default router;
