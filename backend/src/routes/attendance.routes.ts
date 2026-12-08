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

// GET /api/attendance
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pageRaw = Number(req.query.page ?? 1);
    const limitRaw = Number(req.query.limit ?? 50);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(Math.floor(limitRaw), 200) : 50;
    const studentId =
      typeof req.query.student_id === "string" ? req.query.student_id.trim() : "";
    const verificationStatus =
      typeof req.query.verification_status === "string"
        ? req.query.verification_status.trim()
        : "";

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("attendance_observations")
      .select("*", { count: "exact" })
      .order("captured_at", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (studentId) {
      if (!UUID_REGEX.test(studentId)) {
        return next(createHttpError(400, "Invalid student_id UUID format"));
      }
      query = query.eq("student_id", studentId);
    }

    if (verificationStatus) {
      query = query.eq("verification_status", verificationStatus);
    }

    const { data, error, count } = await query;

    if (error) {
      return next(createHttpError(500, error.message));
    }

    const total = count ?? 0;

    res.status(200).json({
      status: "success",
      data: data ?? [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/attendance/student/:studentId
router.get("/student/:studentId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const studentId = String(req.params.studentId);
    if (!UUID_REGEX.test(studentId)) {
      return next(createHttpError(400, "Invalid student UUID format"));
    }

    const { data, error } = await supabase
      .from("attendance_observations")
      .select("*")
      .eq("student_id", studentId)
      .order("captured_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return next(createHttpError(500, error.message));
    }

    res.status(200).json({
      status: "success",
      data: data ?? []
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/attendance
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const student_id = typeof body.student_id === "string" ? body.student_id.trim() : "";
    const source_page = typeof body.source_page === "string" ? body.source_page.trim() : "";
    const attendance_pct = Number(body.attendance_pct);

    if (!student_id || !UUID_REGEX.test(student_id)) {
      return next(createHttpError(400, "Valid student_id UUID is required"));
    }
    if (!source_page) {
      return next(createHttpError(400, "source_page is required"));
    }
    if (Number.isNaN(attendance_pct) || attendance_pct < 0 || attendance_pct > 100) {
      return next(createHttpError(400, "attendance_pct must be between 0 and 100"));
    }

    const payload: Record<string, unknown> = {
      student_id,
      source_page,
      attendance_pct,
      data_origin:
        typeof body.data_origin === "string" && body.data_origin.trim()
          ? body.data_origin.trim()
          : "manual",
      captured_at:
        typeof body.captured_at === "string" && body.captured_at.trim()
          ? body.captured_at.trim()
          : new Date().toISOString().slice(0, 10),
      verification_status:
        body.verification_status === "verified" ? "verified" : "unverified"
    };

    if (typeof body.notes === "string" && body.notes.trim()) {
      payload.notes = body.notes.trim();
    }

    const { data, error } = await supabase
      .from("attendance_observations")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return next(createHttpError(400, error.message));
    }

    res.status(201).json({
      status: "success",
      data
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/attendance/:id
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!UUID_REGEX.test(id)) {
      return next(createHttpError(400, "Invalid observation UUID format"));
    }

    const body = req.body ?? {};
    const updates: Record<string, unknown> = {};

    if (typeof body.source_page === "string" && body.source_page.trim()) {
      updates.source_page = body.source_page.trim();
    }
    if (body.attendance_pct !== undefined) {
      const pct = Number(body.attendance_pct);
      if (Number.isNaN(pct) || pct < 0 || pct > 100) {
        return next(createHttpError(400, "attendance_pct must be between 0 and 100"));
      }
      updates.attendance_pct = pct;
    }
    if (body.verification_status === "verified" || body.verification_status === "unverified") {
      updates.verification_status = body.verification_status;
      updates.verified_at =
        body.verification_status === "verified" ? new Date().toISOString() : null;
    }
    if (body.notes !== undefined) {
      updates.notes = typeof body.notes === "string" ? body.notes.trim() || null : null;
    }

    if (Object.keys(updates).length === 0) {
      return next(createHttpError(400, "No permitted fields provided for update"));
    }

    const { data, error } = await supabase
      .from("attendance_observations")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      return next(createHttpError(400, error.message));
    }
    if (!data) {
      return next(createHttpError(404, "Attendance observation not found"));
    }

    res.status(200).json({
      status: "success",
      data
    });
  } catch (err) {
    next(err);
  }
});

export default router;
