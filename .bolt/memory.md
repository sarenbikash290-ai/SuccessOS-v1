# Project memory

## Product intent & audience

- SuccessOS: enterprise-grade student success platform for Success Coaches at NIAT (LMS-based coaching org), built as a frontend-only prototype for a national-level hackathon demo.
- Core workflow: coaches monitor students (attendance, academics, engagement, communication, support, career), review AI recommendations, and manage interventions from suggestion → approval → completion.
- Sensitive/coach-level actions require explicit approval; AI features and import/OCR are clearly labeled frontend simulations pending future backend (Express + Supabase + Gemini) integration.
- Demo dataset derives from authorized NIAT LMS profile screenshots; privacy rules: fictional data, provenance preserved, no guessing unreadable values, no personal-problem inference.

## Brand personality & voice

- Professional, credible, coach-centric: authoritative SaaS tone with human warmth.
- Emphasizes trust and data integrity: verified vs. unverified states, uncertainty shown explicitly, simulation states clearly labeled ("Awaiting coach verification").
- Must not claim official NIAT affiliation or use official branding.

## Visual design & UX direction

- Navy sidebar navigation; polished enterprise SaaS styling, compact data cards, consistent design system (Next.js + Tailwind + shadcn/ui + lucide-react icons).
- Key patterns: metric tiles, interactive charts, activity feeds, attention tables, status badges/pills, tooltips, confirmation dialogs, polished empty/loading/error states.
- Split-screen layouts (e.g., import review: screenshot preview left, extracted fields + confidence indicators + verification controls right).
- Intervention detail panel carries: student, type, reason, evidence, priority, assigned coach, due date, status (Suggested → Pending Approval → Approved → In Progress → Completed, or Dismissed).
- Fully responsive; mobile-friendly sidebar. Dense but scannable; dashboards pre-populated with realistic fictional data to feel alive.

## Decisions, constraints & rationale

- Framework: Next.js; client components use "use client"; no extra UI/icon/theme packages beyond the approved stack.
- Architecture: separation of concerns — pages/, domain-organized components/, types/ (Student, AttendanceObservation, AcademicRecord, Intervention, ImportBatch — extensible for DB), services/ layer (student, attendance, import, ai, intervention), centralized mock data in data/ (no duplicated hardcoded values).
- Persistence: React state + localStorage for demo only.
- Import Center: drag-and-drop multi-upload (PNG/JPG), screenshot→student assignment (STU-001…006), category selection (Home, SPI, Curriculum, GRIT, Live Classes, Question Bank, Other Courses), 6-step simulated processing pipeline, editable extracted-field review, import history table.
- Data integrity rules baked in: source screenshot reference per observation, capture date separate from import date, nulls preserved, conflicting attendance figures kept, extracted vs. coach-approved values kept separate, snapshot vs. live LMS data distinguished.
- Activity logs: timestamped audit entries (user/agent, action, student affected, result, source) with filters for date, student, agent, action type, status.
- Settings page is frontend-only: coach profile, notifications, thresholds, monitoring, agent, import preferences.

## Open questions & assumptions

- Backend shape (Express routes, Supabase schema) not yet defined — service layer interfaces are provisional.
- Real OCR/Gemini extraction behavior and confidence scoring thresholds TBD.
- Exact NIAT LMS screenshot layouts and field mappings unknown; categories assumed exhaustive.
- Attendance/academic alert thresholds are demonstration values pending real policy.
- Whether live LMS data ingestion (vs. screenshot-only) will exist post-prototype is undecided.