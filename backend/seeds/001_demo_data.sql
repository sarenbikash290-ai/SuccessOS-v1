-- Idempotent demo seed data matching SuccessOS prototype records

-- Coach
INSERT INTO public.coaches (id, full_name, email, role, avatar_initials)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  'Taylor Morgan',
  'taylor.morgan@successos.demo',
  'coach',
  'TM'
)
ON CONFLICT (email) DO NOTHING;

-- Coach settings
INSERT INTO public.coach_settings (id, coach_id, attendance_alert_threshold, academic_alert_threshold)
VALUES (
  '11000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  75.00,
  60.00
)
ON CONFLICT (coach_id) DO NOTHING;

-- Students (STU-001 .. STU-006)
INSERT INTO public.students (
  id, student_code, full_name, initials, program, attendance_pct, academic_pct,
  engagement_level, status, focus_area, avatar_color, assigned_coach_id, last_interaction_at
)
VALUES
  ('20000000-0000-0000-0000-000000000001', 'STU-001', 'Aarav Mehta', 'AM', 'Full Stack Development', 54.00, 48.00, 'Low', 'Critical', 'Attendance and assessment support', '#dbeafe', '10000000-0000-0000-0000-000000000001', NOW() - INTERVAL '1 day'),
  ('20000000-0000-0000-0000-000000000002', 'STU-002', 'Maya Iyer', 'MI', 'Data Science', 88.00, 56.00, 'Medium', 'Needs attention', 'Assessment confidence', '#fef3c7', '10000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days'),
  ('20000000-0000-0000-0000-000000000003', 'STU-003', 'Kabir Shah', 'KS', 'Full Stack Development', 71.00, 73.00, 'Medium', 'Improving', 'Momentum and consistency', '#dcfce7', '10000000-0000-0000-0000-000000000001', NOW()),
  ('20000000-0000-0000-0000-000000000004', 'STU-004', 'Ananya Rao', 'AR', 'UI/UX Design', 94.00, 91.00, 'High', 'On track', 'Career preparation', '#fce7f3', '10000000-0000-0000-0000-000000000001', NOW() - INTERVAL '5 days'),
  ('20000000-0000-0000-0000-000000000005', 'STU-005', 'Rohan Verma', 'RV', 'Data Science', 67.00, 79.00, 'Low', 'Needs attention', 'Live class participation', '#ffedd5', '10000000-0000-0000-0000-000000000001', NOW() - INTERVAL '3 days'),
  ('20000000-0000-0000-0000-000000000006', 'STU-006', 'Ishita Nair', 'IN', 'Product Management', 97.00, 88.00, 'High', 'On track', 'Placement readiness', '#e0e7ff', '10000000-0000-0000-0000-000000000001', NOW())
ON CONFLICT (student_code) DO NOTHING;

-- Sample import batch
INSERT INTO public.import_batches (
  id, student_id, uploaded_by, file_name, file_size_bytes, category, pipeline_status,
  extracted_payload, confidence_score, captured_at
)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'spi_snapshot_stu001.png',
  245760,
  'SPI',
  'awaiting_verification',
  '{"attendance_pct": 54, "source": "SPI"}'::jsonb,
  0.940,
  '2023-10-31'
)
ON CONFLICT (id) DO NOTHING;

-- Attendance observations (preserving conflicting snapshots)
INSERT INTO public.attendance_observations (
  id, student_id, import_batch_id, source_page, data_origin, attendance_pct, captured_at, verification_status
)
VALUES
  ('40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'SPI screenshot', 'snapshot', 54.00, '2023-10-31', 'unverified'),
  ('40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', NULL, 'Home snapshot', 'snapshot', 59.00, '2023-10-28', 'verified')
ON CONFLICT (id) DO NOTHING;

-- Academic records
INSERT INTO public.academic_records (
  id, student_id, course_name, record_type, score_pct, source_name, recorded_at, verification_status
)
VALUES
  ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Data Structures', 'Assessment', 48.00, 'Question Bank', '2023-11-02', 'verified'),
  ('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'React Fundamentals', 'Assignment', 62.00, 'Curriculum', '2023-11-02', 'verified')
ON CONFLICT (id) DO NOTHING;

-- AI recommendations
INSERT INTO public.ai_recommendations (
  id, student_id, agent_run_id, signal_label, severity, summary, recommended_action, evidence_refs, review_status
)
VALUES
  (
    '60000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001',
    '#AI-0248',
    'Multiple verified signals',
    'Critical',
    'Attendance is below the configured demonstration threshold, and assessment performance has declined in two available records.',
    'Schedule a coach check-in',
    '[{"type":"attendance","id":"40000000-0000-0000-0000-000000000001"},{"type":"academic","id":"50000000-0000-0000-0000-000000000001"}]'::jsonb,
    'pending'
  ),
  (
    '60000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000002',
    '#AI-0248',
    'Academic signal',
    'Needs attention',
    'Attendance is strong while assessment scores remain below the cohort average. Consider an academic progress conversation.',
    'Review assessment confidence',
    '[]'::jsonb,
    'pending'
  )
ON CONFLICT (id) DO NOTHING;

-- Interventions
INSERT INTO public.interventions (
  id, student_id, recommendation_id, assigned_coach_id, intervention_type, reason, priority, status, due_date
)
VALUES
  ('70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Schedule check-in', 'Attendance and academic concerns', 'High', 'Pending approval', '2023-11-08'),
  ('70000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000005', NULL, '10000000-0000-0000-0000-000000000001', 'Discuss engagement', 'Low live class participation', 'Medium', 'Approved', '2023-11-09'),
  ('70000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'Review assessment', 'Scores below cohort average', 'Medium', 'In progress', '2023-11-10')
ON CONFLICT (id) DO NOTHING;

-- Activity logs
INSERT INTO public.activity_logs (
  id, actor_type, actor_id, actor_label, action, student_id, source, result_status
)
VALUES
  ('80000000-0000-0000-0000-000000000001', 'coach', '10000000-0000-0000-0000-000000000001', 'Taylor Morgan', 'Attendance record imported', '20000000-0000-0000-0000-000000000001', 'SPI snapshot', 'pending'),
  ('80000000-0000-0000-0000-000000000002', 'agent', NULL, 'monitor-cohort', 'AI recommendation generated', '20000000-0000-0000-0000-000000000001', 'Monitoring Agent #AI-0248', 'success')
ON CONFLICT (id) DO NOTHING;
