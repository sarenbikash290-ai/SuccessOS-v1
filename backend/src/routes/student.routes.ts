import { Router, Request, Response, NextFunction } from "express";
import { supabase } from "../config/supabase";

const router = Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function generateInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function createHttpError(statusCode: number, message: string) {
  const err = new Error(message) as Error & { statusCode?: number };
  err.statusCode = statusCode;
  return err;
}

// GET /api/students - List students with pagination and search
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pageRaw = Number(req.query.page ?? 1);
    const limitRaw = Number(req.query.limit ?? 20);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
    const limit =
      Number.isFinite(limitRaw) && limitRaw >= 1 ? Math.min(Math.floor(limitRaw), 100) : 20;
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from("students")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (search) {
      query = query.or(`student_code.ilike.%${search}%,full_name.ilike.%${search}%`);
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

// GET /api/students/:id - Fetch one student by UUID
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!UUID_REGEX.test(id)) {
      return next(createHttpError(400, "Invalid student UUID format"));
    }

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return next(createHttpError(500, error.message));
    }

    if (!data) {
      return next(createHttpError(404, "Student not found"));
    }

    res.status(200).json({
      status: "success",
      data
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/students - Create a new student
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body ?? {};
    const student_code =
      typeof body.student_code === "string" ? body.student_code.trim() : "";
    const full_name =
      typeof body.full_name === "string" ? body.full_name.trim() : "";
    const program =
      typeof body.program === "string" ? body.program.trim() : "";

    if (!student_code || !full_name || !program) {
      return next(
        createHttpError(400, "student_code, full_name, and program are required")
      );
    }

    const initials =
      typeof body.initials === "string" && body.initials.trim()
        ? body.initials.trim().toUpperCase()
        : generateInitials(full_name);

    const payload: Record<string, unknown> = {
      student_code,
      full_name,
      initials,
      program
    };

    const optionalFields = [
      "enrollment_status",
      "attendance_pct",
      "academic_pct",
      "engagement_level",
      "status",
      "focus_area",
      "avatar_color",
      "assigned_coach_id",
      "last_interaction_at"
    ] as const;

    for (const field of optionalFields) {
      if (body[field] !== undefined) {
        payload[field] = body[field];
      }
    }

    const { data, error } = await supabase
      .from("students")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return next(
          createHttpError(409, `A student with student_code '${student_code}' already exists`)
        );
      }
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

// PUT /api/students/:id - Update permitted student fields
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    if (!UUID_REGEX.test(id)) {
      return next(createHttpError(400, "Invalid student UUID format"));
    }

    const body = req.body ?? {};
    const permittedFields = [
      "student_code",
      "full_name",
      "initials",
      "program",
      "enrollment_status",
      "attendance_pct",
      "academic_pct",
      "engagement_level",
      "status",
      "focus_area",
      "avatar_color",
      "assigned_coach_id",
      "last_interaction_at"
    ] as const;

    const updates: Record<string, unknown> = {};
    for (const field of permittedFields) {
      if (body[field] !== undefined) {
        updates[field] =
          typeof body[field] === "string" ? body[field].trim() : body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(createHttpError(400, "No permitted fields provided for update"));
    }

    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("students")
      .update(updates)
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return next(createHttpError(409, "student_code already exists"));
      }
      return next(createHttpError(400, error.message));
    }

    if (!data) {
      return next(createHttpError(404, "Student not found"));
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
