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

// GET /api/academics
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pageRaw = Number(req.query.page ?? 1);
    const limitRaw = Number(req.query.limit ?? 50);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(Math.floor(limitRaw), 200) : 50;
    const studentId =
      typeof req.query.student_id === "string" ? req.query.student_id.trim() : "";
    const recordType =
      typeof req.query.record_type === "string" ? req.query.record_type.trim() : "";

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("academic_records")
      .select("*", { count: "exact" })
      .order("recorded_at", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (studentId) {
      if (!UUID_REGEX.test(studentId)) {
        return next(createHttpError(400, "Invalid student_id UUID format"));
      }
      query = query.eq("student_id", studentId);
    }

    if (recordType) {
      query = query.eq("record_type", recordType);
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

// GET /api/academics/student/:studentId
router.get("/student/:studentId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const studentId = String(req.params.studentId);
    if (!UUID_REGEX.test(studentId)) {
      return next(createHttpError(400, "Invalid student UUID format"));
    }

    const { data, error } = await supabase
      .from("academic_records")
      .select("*")
      .eq("student_id", studentId)
      .order("recorded_at", { ascending: false })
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

// POST /api/academics
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const student_id = typeof body.student_id === "string" ? body.student_id.trim() : "";
    const course_name = typeof body.course_name === "string" ? body.course_name.trim() : "";
    const record_type = typeof body.record_type === "string" ? body.record_type.trim() : "";
    const score_pct = Number(body.score_pct);

    if (!student_id || !UUID_REGEX.test(student_id)) {
      return next(createHttpError(400, "Valid student_id UUID is required"));
    }
    if (!course_name) {
      return next(createHttpError(400, "course_name is required"));
    }
    if (!record_type) {
      return next(createHttpError(400, "record_type is required"));
    }
    if (Number.isNaN(score_pct) || score_pct < 0 || score_pct > 100) {
      return next(createHttpError(400, "score_pct must be between 0 and 100"));
    }

    const payload: Record<string, unknown> = {
      student_id,
      course_name,
      record_type,
      score_pct,
      source_name:
        typeof body.source_name === "string" && body.source_name.trim()
          ? body.source_name.trim()
          : "Coach entry",
      recorded_at:
        typeof body.recorded_at === "string" && body.recorded_at.trim()
          ? body.recorded_at.trim()
          : new Date().toISOString().slice(0, 10),
      verification_status:
        body.verification_status === "unverified" ? "unverified" : "verified"
    };

    if (body.modules_completed !== undefined) {
      payload.modules_completed = body.modules_completed;
    }
    if (body.modules_total !== undefined) {
      payload.modules_total = body.modules_total;
    }

    const { data, error } = await supabase
      .from("academic_records")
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

// PUT /api/academics/:id
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!UUID_REGEX.test(id)) {
      return next(createHttpError(400, "Invalid academic record UUID format"));
    }

    const body = req.body ?? {};
    const updates: Record<string, unknown> = {};

    if (typeof body.course_name === "string" && body.course_name.trim()) {
      updates.course_name = body.course_name.trim();
    }
    if (typeof body.record_type === "string" && body.record_type.trim()) {
      updates.record_type = body.record_type.trim();
    }
    if (body.score_pct !== undefined) {
      const pct = Number(body.score_pct);
      if (Number.isNaN(pct) || pct < 0 || pct > 100) {
        return next(createHttpError(400, "score_pct must be between 0 and 100"));
      }
      updates.score_pct = pct;
    }
    if (typeof body.source_name === "string") {
      updates.source_name = body.source_name.trim() || null;
    }
    if (body.verification_status === "verified" || body.verification_status === "unverified") {
      updates.verification_status = body.verification_status;
    }

    if (Object.keys(updates).length === 0) {
      return next(createHttpError(400, "No permitted fields provided for update"));
    }

    const { data, error } = await supabase
      .from("academic_records")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      return next(createHttpError(400, error.message));
    }
    if (!data) {
      return next(createHttpError(404, "Academic record not found"));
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
