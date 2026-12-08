'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BackendStudent,
  UpdateStudentPayload,
  createStudent as apiCreateStudent,
  getStudentById as apiGetStudentById,
  getStudents as apiGetStudents,
  updateStudent as apiUpdateStudent,
} from '@/lib/api/students';
import {
  BackendAttendanceObservation,
  createAttendanceObservation as apiCreateAttendanceObservation,
  getAttendanceObservations as apiGetAttendanceObservations,
  updateAttendanceObservation as apiUpdateAttendanceObservation,
} from '@/lib/api/attendance';
import {
  BackendAcademicRecord,
  createAcademicRecord as apiCreateAcademicRecord,
  getAcademicRecords as apiGetAcademicRecords,
} from '@/lib/api/academics';
import {
  BackendIntervention,
  createIntervention as apiCreateIntervention,
  getInterventions as apiGetInterventions,
  updateIntervention as apiUpdateIntervention,
} from '@/lib/api/interventions';
import {
  BackendActivityLog,
  createActivityLog as apiCreateActivityLog,
  getActivityLogs as apiGetActivityLogs,
} from '@/lib/api/activity';
import {
  getCoachSettings as apiGetCoachSettings,
  updateCoachSettings as apiUpdateCoachSettings,
} from '@/lib/api/settings';
import {
  AVATAR_COLORS,
  INITIAL_ACTIVITIES,
  INITIAL_AI_INSIGHTS,
  INITIAL_CAREER_RECORDS,
  INITIAL_COMMUNICATIONS,
  INITIAL_ENGAGEMENT,
  INITIAL_IMPORT_HISTORY,
  INITIAL_INTERVENTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_SUPPORT_CASES,
} from '@/lib/mock-data';
import {
  AIInsight,
  ActivityCategory,
  ActivityLog,
  CareerRecord,
  CommunicationRecord,
  EngagementLevel,
  EngagementRecord,
  ImportFileRecord,
  Intervention,
  InterventionStatus,
  NotificationItem,
  PlacementStatus,
  Priority,
  Status,
  Student,
  SupportCase,
  SupportCaseStatus,
  View,
  WorkspaceSettings,
} from '@/lib/types';

export type ToastMessage = {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
  actionLabel?: string;
  onAction?: () => void;
};

type NewStudentInput = {
  student_code: string;
  name: string;
  email: string;
  program: string;
  attendance: number | null;
  academic: number | null;
  engagement: EngagementLevel;
  status: Status;
  focus: string;
};

type SuccessOSContextValue = {
  view: View;
  changeView: (next: View) => void;
  selectedStudent: Student | null;
  openStudentProfile: (studentId: string) => void;
  closeStudentProfile: () => void;

  students: Student[];
  studentsLoading: boolean;
  studentsError: string | null;
  refreshStudents: () => Promise<void>;
  updateStudentRecord: (studentCode: string, payload: UpdateStudentPayload) => Promise<void>;
  engagementRecords: EngagementRecord[];
  communications: CommunicationRecord[];
  supportCases: SupportCase[];
  careerRecords: CareerRecord[];
  aiInsights: AIInsight[];
  interventions: Intervention[];
  importHistory: ImportFileRecord[];
  activities: ActivityLog[];
  notifications: NotificationItem[];
  settings: WorkspaceSettings;

  toast: ToastMessage | null;
  showToast: (
    tone: ToastMessage['tone'],
    text: string,
    actionLabel?: string,
    onAction?: () => void
  ) => void;
  clearToast: () => void;

  addStudentOpen: boolean;
  setAddStudentOpen: (open: boolean) => void;
  interventionModal: { open: boolean; studentId?: string; defaultReason?: string };
  openInterventionModal: (studentId?: string, defaultReason?: string) => void;
  closeInterventionModal: () => void;

  addStudent: (input: NewStudentInput) => Promise<Student>;
  addStudentNote: (studentId: string, text: string) => void;
  toggleNextAction: (studentId: string, actionId: string) => void;
  addNextAction: (studentId: string, title: string, detail: string) => void;
  verifyAttendanceObservation: (studentId: string, obsId: string) => Promise<void>;
  addAttendanceObservation: (
    studentId: string,
    source: string,
    attendance: number,
    notes?: string
  ) => Promise<void>;
  addAcademicRecord: (
    studentId: string,
    course: string,
    kind: 'Assessment' | 'Assignment',
    score: number,
    sourceName?: string
  ) => Promise<void>;
  advanceCurriculumModule: (studentId: string, moduleId: string) => void;

  addEngagementRecord: (record: Omit<EngagementRecord, 'id'>) => void;
  toggleEngagementVerification: (recordId: string) => void;

  sendCommunication: (record: Omit<CommunicationRecord, 'id' | 'date' | 'author'>) => void;
  toggleFollowUpDone: (commId: string) => void;

  createSupportCase: (
    input: Omit<SupportCase, 'id' | 'createdAt' | 'updatedAt' | 'assignedCoach'>
  ) => void;
  updateSupportCaseStatus: (caseId: string, status: SupportCaseStatus, summaryNote?: string) => void;

  updateCareerRecord: (
    recordId: string,
    updates: Partial<
      Pick<
        CareerRecord,
        'targetRole' | 'resumeStatus' | 'codingProgress' | 'mockInterviews' | 'placementStatus' | 'nextMilestone'
      >
    >
  ) => void;
  createCareerRecord: (input: Omit<CareerRecord, 'id' | 'updatedAt'>) => void;

  createIntervention: (input: {
    studentId: string;
    type: string;
    reason: string;
    priority: Priority;
    dueDate: string;
    notes?: string;
  }) => void;
  updateIntervention: (
    id: string,
    updates: Partial<Pick<Intervention, 'status' | 'priority' | 'dueDate' | 'notes'>>
  ) => void;

  updateAIInsightStatus: (id: string, status: AIInsight['status']) => void;
  regenerateAISimulation: () => void;

  recordSimulatedImport: (files: ImportFileRecord[]) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (next: WorkspaceSettings) => void;
  logActivity: (
    category: ActivityCategory,
    title: string,
    detail: string,
    tone?: ActivityLog['tone']
  ) => void;
};

const SuccessOSContext = createContext<SuccessOSContextValue | null>(null);

function mapBackendStudent(b: BackendStudent, existing?: Student): Student {
  const mockMatch =
    existing || INITIAL_STUDENTS.find((m) => m.id === b.student_code);
  const lastInt = b.last_interaction_at
    ? new Date(b.last_interaction_at).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      })
    : mockMatch?.lastInteraction || 'No recent interaction';

  return {
    uuid: b.id,
    id: b.student_code,
    name: b.full_name,
    initials: b.initials,
    email: mockMatch?.email || `${b.student_code.toLowerCase()}@niat-demo.edu`,
    program: b.program,
    attendance: b.attendance_pct !== null ? Number(b.attendance_pct) : null,
    academic: b.academic_pct !== null ? Number(b.academic_pct) : null,
    engagement: b.engagement_level || 'Medium',
    status: b.status || 'On track',
    lastInteraction: lastInt,
    color: b.avatar_color || mockMatch?.color || '#dbeafe',
    focus: b.focus_area || mockMatch?.focus || 'General coaching',
    notes: mockMatch?.notes || [],
    nextActions: mockMatch?.nextActions || [
      {
        id: `act-${b.id}`,
        title: 'Initial coach check-in',
        detail: 'Review goals and program expectations',
        completed: false,
      },
    ],
    attendanceObservations: mockMatch?.attendanceObservations || [],
    academicRecords: mockMatch?.academicRecords || [],
    curriculum: mockMatch?.curriculum || [
      { id: `cur-${b.id}-1`, title: 'Foundations', completed: 1, total: 6, status: 'In progress' },
      { id: `cur-${b.id}-2`, title: 'Core Track', completed: 0, total: 6, status: 'Upcoming' },
    ],
  };
}

export function SuccessOSProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState<boolean>(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [engagementRecords, setEngagementRecords] = useState<EngagementRecord[]>(INITIAL_ENGAGEMENT);
  const [communications, setCommunications] = useState<CommunicationRecord[]>(INITIAL_COMMUNICATIONS);
  const [supportCases, setSupportCases] = useState<SupportCase[]>(INITIAL_SUPPORT_CASES);
  const [careerRecords, setCareerRecords] = useState<CareerRecord[]>(INITIAL_CAREER_RECORDS);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>(INITIAL_AI_INSIGHTS);
  const [interventions, setInterventions] = useState<Intervention[]>(INITIAL_INTERVENTIONS);
  const [importHistory, setImportHistory] = useState<ImportFileRecord[]>(INITIAL_IMPORT_HISTORY);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<WorkspaceSettings>(INITIAL_SETTINGS);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [interventionModal, setInterventionModal] = useState<{
    open: boolean;
    studentId?: string;
    defaultReason?: string;
  }>({ open: false });

  const refreshStudents = useCallback(async () => {
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      const [data, attData, acadData, intData, actData, settingsData] = await Promise.all([
        apiGetStudents({ limit: 100 }),
        apiGetAttendanceObservations({ limit: 200 }).catch(() => [] as BackendAttendanceObservation[]),
        apiGetAcademicRecords({ limit: 200 }).catch(() => [] as BackendAcademicRecord[]),
        apiGetInterventions().catch(() => [] as BackendIntervention[]),
        apiGetActivityLogs(50).catch(() => [] as BackendActivityLog[]),
        apiGetCoachSettings().catch(() => null),
      ]);

      const mappedStudents = data.map((b) => {
        const mapped = mapBackendStudent(
          b,
          undefined
        );
        const studentAtt = attData
          .filter((a) => a.student_id === b.id)
          .map((a) => ({
            id: a.id,
            source: a.source_page,
            attendance: Number(a.attendance_pct),
            captured: a.captured_at,
            verified: a.verification_status === 'verified',
          }));
        const studentAcad = acadData
          .filter((a) => a.student_id === b.id)
          .map((a) => ({
            id: a.id,
            course: a.course_name,
            kind: (a.record_type === 'Assignment' ? 'Assignment' : 'Assessment') as
              | 'Assessment'
              | 'Assignment',
            date: a.recorded_at,
            score: Number(a.score_pct),
          }));
        return {
          ...mapped,
          attendanceObservations: studentAtt,
          academicRecords: studentAcad,
        };
      });

      setStudents(mappedStudents);

      if (intData.length > 0) {
        setInterventions(
          intData.map((item) => {
            const stu = mappedStudents.find((s) => s.uuid === item.student_id);
            return {
              id: item.id,
              studentId: stu?.id || item.student_id,
              studentName: stu?.name || 'Student',
              type: item.intervention_type,
              reason: item.reason,
              priority: item.priority,
              status: item.status,
              dueDate: item.due_date || 'TBD',
              assignedCoach: settings.coachName,
              notes: item.evidence_summary || undefined,
            };
          })
        );
      }

      if (actData.length > 0) {
        setActivities(
          actData.map((a) => ({
            id: a.id,
            category: 'Students',
            title: a.action,
            detail: `${a.actor_label}${a.source ? ` · ${a.source}` : ''}`,
            time: new Date(a.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: '2-digit',
            }),
            tone: a.result_status === 'pending' ? 'orange' : 'blue',
          }))
        );
      }

      if (settingsData) {
        setSettings((prev) => ({
          ...prev,
          attendanceThreshold: Number(settingsData.attendance_alert_threshold) || prev.attendanceThreshold,
          academicThreshold: Number(settingsData.academic_alert_threshold) || prev.academicThreshold,
        }));
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load students from backend';
      setStudentsError(message);
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStudents();
  }, [refreshStudents]);

  useEffect(() => {
    const stored = window.localStorage.getItem('successos-view');
    const validViews: View[] = [
      'overview',
      'students',
      'analytics',
      'engagement',
      'communication',
      'support',
      'career',
      'ai',
      'interventions',
      'imports',
      'activity',
      'settings',
    ];
    if (stored && validViews.includes(stored as View)) {
      setView(stored as View);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (
    tone: ToastMessage['tone'],
    text: string,
    actionLabel?: string,
    onAction?: () => void
  ) => {
    setToast({
      id: `toast-${Date.now()}`,
      tone,
      text,
      actionLabel,
      onAction,
    });
  };

  const clearToast = () => setToast(null);

  const changeView = (next: View) => {
    setSelectedStudentId(null);
    setView(next);
    window.localStorage.setItem('successos-view', next);
  };

  const openStudentProfile = (studentId: string) => {
    setSelectedStudentId(studentId);
    const target = students.find((s) => s.id === studentId);
    if (target?.uuid) {
      void apiGetStudentById(target.uuid)
        .then((fresh) => {
          setStudents((prev) =>
            prev.map((s) => (s.id === studentId ? mapBackendStudent(fresh, s) : s))
          );
        })
        .catch(() => {
          // Keep existing state if background refresh fails
        });
    }
  };

  const closeStudentProfile = () => {
    setSelectedStudentId(null);
  };

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const logActivity = (
    category: ActivityCategory,
    title: string,
    detail: string,
    tone: ActivityLog['tone'] = 'blue'
  ) => {
    setActivities((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        title,
        detail,
        time: 'Just now',
        tone,
      },
      ...prev,
    ]);
  };

  const addStudent = async (input: NewStudentInput): Promise<Student> => {
    const color = AVATAR_COLORS[students.length % AVATAR_COLORS.length];
    const created = await apiCreateStudent({
      student_code: input.student_code.trim(),
      full_name: input.name.trim(),
      program: input.program,
      attendance_pct: input.attendance,
      academic_pct: input.academic,
      engagement_level: input.engagement,
      status: input.status,
      focus_area: input.focus.trim() || null,
      avatar_color: color,
    });

    const mapped = mapBackendStudent(created);
    if (input.email.trim()) {
      mapped.email = input.email.trim();
    }

    setStudents((prev) => [mapped, ...prev]);
    logActivity('Students', 'New student added', `${mapped.name} · ${mapped.id}`, 'green');
    return mapped;
  };

  const updateStudentRecord = async (
    studentCode: string,
    payload: UpdateStudentPayload
  ): Promise<void> => {
    const existing = students.find((s) => s.id === studentCode);
    if (!existing?.uuid) {
      throw new Error('Student UUID not found for backend update');
    }
    const updated = await apiUpdateStudent(existing.uuid, payload);
    setStudents((prev) =>
      prev.map((s) => (s.id === studentCode ? mapBackendStudent(updated, s) : s))
    );
    logActivity('Students', 'Student record updated', `${existing.name} · ${existing.id}`, 'blue');
    showToast('success', `Updated ${existing.name}`);
  };

  const addStudentNote = (studentId: string, text: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              lastInteraction: 'Today',
              notes: [
                {
                  id: `note-${Date.now()}`,
                  author: settings.coachName,
                  date: 'Today',
                  text,
                },
                ...s.notes,
              ],
            }
          : s
      )
    );
    logActivity('Students', 'Coach note added', `${student.name} · ${student.id}`, 'navy');
    showToast('success', `Note saved for ${student.name}`);
  };

  const toggleNextAction = (studentId: string, actionId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              nextActions: s.nextActions.map((a) =>
                a.id === actionId ? { ...a, completed: !a.completed } : a
              ),
            }
          : s
      )
    );
  };

  const addNextAction = (studentId: string, title: string, detail: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              nextActions: [
                ...s.nextActions,
                { id: `act-${Date.now()}`, title, detail, completed: false },
              ],
            }
          : s
      )
    );
    logActivity('Students', 'Next action added', `${title} · ${student.id}`, 'blue');
    showToast('success', 'Action added to student plan');
  };

  const verifyAttendanceObservation = async (studentId: string, obsId: string) => {
    const student = students.find((s) => s.id === studentId);
    const obs = student?.attendanceObservations.find((o) => o.id === obsId);
    if (!student || !obs) return;

    const nextVerified = !obs.verified;
    try {
      await apiUpdateAttendanceObservation(obsId, {
        verification_status: nextVerified ? 'verified' : 'unverified',
      });
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId
            ? {
                ...s,
                attendanceObservations: s.attendanceObservations.map((o) =>
                  o.id === obsId ? { ...o, verified: nextVerified } : o
                ),
              }
            : s
        )
      );
      logActivity(
        'Students',
        'Attendance verification updated',
        `${student.name} · ${student.id}`,
        'blue'
      );
      showToast('info', `Observation marked as ${nextVerified ? 'verified' : 'unverified'}`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to update observation verification'
      );
    }
  };

  const addAttendanceObservation = async (
    studentId: string,
    source: string,
    attendance: number,
    notes?: string
  ) => {
    const student = students.find((s) => s.id === studentId);
    if (!student?.uuid) {
      showToast('error', 'Student UUID is required to save attendance observation');
      return;
    }
    const created = await apiCreateAttendanceObservation({
      student_id: student.uuid,
      source_page: source,
      attendance_pct: attendance,
      data_origin: 'manual',
      verification_status: 'unverified',
      notes,
    });
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              attendanceObservations: [
                {
                  id: created.id,
                  source: created.source_page,
                  attendance: Number(created.attendance_pct),
                  captured: created.captured_at,
                  verified: created.verification_status === 'verified',
                },
                ...s.attendanceObservations,
              ],
            }
          : s
      )
    );
    logActivity(
      'Students',
      'Attendance observation recorded',
      `${student.id} · ${attendance}% (${source})`,
      'blue'
    );
    showToast('success', `Attendance observation (${attendance}%) saved for ${student.name}`);
  };

  const addAcademicRecord = async (
    studentId: string,
    course: string,
    kind: 'Assessment' | 'Assignment',
    score: number,
    sourceName?: string
  ) => {
    const student = students.find((s) => s.id === studentId);
    if (!student?.uuid) {
      showToast('error', 'Student UUID is required to save academic record');
      return;
    }
    const created = await apiCreateAcademicRecord({
      student_id: student.uuid,
      course_name: course,
      record_type: kind,
      score_pct: score,
      source_name: sourceName || 'Coach entry',
      verification_status: 'verified',
    });
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              academicRecords: [
                {
                  id: created.id,
                  course: created.course_name,
                  kind: (created.record_type === 'Assignment' ? 'Assignment' : 'Assessment') as
                    | 'Assessment'
                    | 'Assignment',
                  date: created.recorded_at,
                  score: Number(created.score_pct),
                },
                ...s.academicRecords,
              ],
            }
          : s
      )
    );
    logActivity(
      'Students',
      'Academic record added',
      `${student.id} · ${course} (${score}%)`,
      'green'
    );
    showToast('success', `Academic record (${course}: ${score}%) saved for ${student.name}`);
  };

  const advanceCurriculumModule = (studentId: string, moduleId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              curriculum: s.curriculum.map((m) => {
                if (m.id !== moduleId) return m;
                const nextCompleted = m.completed < m.total ? m.completed + 1 : m.total;
                const nextStatus =
                  nextCompleted === m.total ? 'Complete' : nextCompleted > 0 ? 'In progress' : 'Upcoming';
                return { ...m, completed: nextCompleted, status: nextStatus };
              }),
            }
          : s
      )
    );
    showToast('success', 'Curriculum progress updated');
  };

  const addEngagementRecord = (record: Omit<EngagementRecord, 'id'>) => {
    const newRecord: EngagementRecord = {
      ...record,
      id: `eng-${Date.now()}`,
    };
    setEngagementRecords((prev) => [newRecord, ...prev]);
    logActivity(
      'Engagement',
      'Engagement observation logged',
      `${record.type} · ${record.studentId}`,
      record.severity === 'Flagged' ? 'orange' : 'green'
    );
    showToast('success', `Observation recorded for ${record.studentName}`);
  };

  const toggleEngagementVerification = (recordId: string) => {
    setEngagementRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, verified: !r.verified } : r))
    );
    showToast('info', 'Verification status updated');
  };

  const sendCommunication = (record: Omit<CommunicationRecord, 'id' | 'date' | 'author'>) => {
    const newComm: CommunicationRecord = {
      ...record,
      id: `comm-${Date.now()}`,
      date: 'Today',
      author: settings.coachName,
    };
    setCommunications((prev) => [newComm, ...prev]);
    if (record.status === 'Sent') {
      setStudents((prev) =>
        prev.map((s) => (s.id === record.studentId ? { ...s, lastInteraction: 'Today' } : s))
      );
    }
    logActivity(
      'Communication',
      record.status === 'Sent' ? `${record.channel} message sent (simulated)` : 'Message draft saved',
      `${record.recipient} · ${record.studentId}`,
      'navy'
    );
    showToast(
      'success',
      record.status === 'Sent'
        ? `Simulated ${record.channel} message logged for ${record.studentName}`
        : `Draft saved for ${record.studentName}`
    );
  };

  const toggleFollowUpDone = (commId: string) => {
    setCommunications((prev) =>
      prev.map((c) => (c.id === commId ? { ...c, followUpDone: !c.followUpDone } : c))
    );
  };

  const createSupportCase = (
    input: Omit<SupportCase, 'id' | 'createdAt' | 'updatedAt' | 'assignedCoach'>
  ) => {
    const nextNum = 101 + supportCases.length;
    const newCase: SupportCase = {
      ...input,
      id: `SUP-${nextNum}`,
      createdAt: 'Today',
      updatedAt: 'Today',
      assignedCoach: settings.coachName,
    };
    setSupportCases((prev) => [newCase, ...prev]);
    logActivity('Support', 'Support case created', `${newCase.id} · ${newCase.studentId}`, 'orange');
    showToast('success', `Support case ${newCase.id} created`);
  };

  const updateSupportCaseStatus = (
    caseId: string,
    status: SupportCaseStatus,
    summaryNote?: string
  ) => {
    setSupportCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status,
              updatedAt: 'Just now',
              summary: summaryNote ? `${c.summary}\n[Update]: ${summaryNote}` : c.summary,
            }
          : c
      )
    );
    logActivity('Support', 'Support case updated', `${caseId} → ${status}`, 'green');
    showToast('success', `Case ${caseId} marked as ${status}`);
  };

  const updateCareerRecord = (
    recordId: string,
    updates: Partial<
      Pick<
        CareerRecord,
        'targetRole' | 'resumeStatus' | 'codingProgress' | 'mockInterviews' | 'placementStatus' | 'nextMilestone'
      >
    >
  ) => {
    const existing = careerRecords.find((r) => r.id === recordId);
    setCareerRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, ...updates, updatedAt: 'Today' } : r))
    );
    if (existing) {
      logActivity(
        'Career',
        'Career record updated',
        `${existing.studentName} · ${updates.placementStatus || existing.placementStatus}`,
        'green'
      );
      showToast('success', `Career profile updated for ${existing.studentName}`);
    }
  };

  const createCareerRecord = (input: Omit<CareerRecord, 'id' | 'updatedAt'>) => {
    const newRec: CareerRecord = {
      ...input,
      id: `car-${Date.now()}`,
      updatedAt: 'Today',
    };
    setCareerRecords((prev) => [newRec, ...prev]);
    logActivity('Career', 'Career milestone added', `${input.studentName} · ${input.targetRole}`, 'green');
    showToast('success', `Career record added for ${input.studentName}`);
  };

  const openInterventionModal = (studentId?: string, defaultReason?: string) => {
    setInterventionModal({ open: true, studentId, defaultReason });
  };

  const closeInterventionModal = () => {
    setInterventionModal({ open: false });
  };

  const createIntervention = async (input: {
    studentId: string;
    type: string;
    reason: string;
    priority: Priority;
    dueDate: string;
    notes?: string;
  }) => {
    const student = students.find((s) => s.id === input.studentId);
    if (!student?.uuid) {
      showToast('error', 'Student UUID not found');
      return;
    }
    try {
      const created = await apiCreateIntervention({
        student_id: student.uuid,
        intervention_type: input.type,
        reason: input.reason,
        priority: input.priority,
        due_date: /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : null,
        evidence_summary: input.notes || null,
      });
      const newIntervention: Intervention = {
        id: created.id,
        studentId: student.id,
        studentName: student.name,
        type: created.intervention_type,
        reason: created.reason,
        priority: created.priority,
        status: created.status,
        dueDate: created.due_date || input.dueDate || 'TBD',
        assignedCoach: settings.coachName,
        notes: created.evidence_summary || undefined,
      };
      setInterventions((prev) => [newIntervention, ...prev]);
      void apiCreateActivityLog({
        action: `Intervention created: ${input.type}`,
        source: student.id,
        student_id: student.uuid,
        actor_label: settings.coachName,
      }).catch(() => {});
      logActivity('Interventions', 'Intervention created', `${input.type} · ${student.id}`, 'orange');
      showToast('success', `Intervention created for ${student.name}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create intervention');
    }
  };

  const updateIntervention = async (
    id: string,
    updates: Partial<Pick<Intervention, 'status' | 'priority' | 'dueDate' | 'notes'>>
  ) => {
    const existing = interventions.find((i) => i.id === id);
    try {
      await apiUpdateIntervention(id, {
        status: updates.status,
        priority: updates.priority,
        due_date:
          updates.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.dueDate)
            ? updates.dueDate
            : undefined,
        evidence_summary: updates.notes,
      });
      setInterventions((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
      if (existing) {
        logActivity(
          'Interventions',
          'Intervention updated',
          `${existing.studentName} · ${updates.status || existing.status}`,
          'green'
        );
        showToast('success', `Intervention updated (${updates.status || existing.status})`);
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update intervention');
    }
  };

  const updateAIInsightStatus = (id: string, status: AIInsight['status']) => {
    const insight = aiInsights.find((a) => a.id === id);
    setAiInsights((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (insight) {
      logActivity(
        'AI Simulation',
        `Simulated insight ${status.toLowerCase()}`,
        `${insight.studentName} · ${insight.studentId}`,
        'blue'
      );
    }
  };

  const regenerateAISimulation = () => {
    const lowStudents = students.filter(
      (s) =>
        (s.attendance !== null && s.attendance < settings.attendanceThreshold) ||
        (s.academic !== null && s.academic < settings.academicThreshold)
    );
    const regenerated: AIInsight[] = lowStudents.map((s, idx) => ({
      id: `ai-sim-${Date.now()}-${idx}`,
      studentId: s.id,
      studentName: s.name,
      studentInitials: s.initials,
      studentColor: s.color,
      signalLabel:
        s.attendance !== null &&
        s.academic !== null &&
        s.attendance < settings.attendanceThreshold &&
        s.academic < settings.academicThreshold
          ? 'Multiple simulated signals'
          : s.attendance !== null && s.attendance < settings.attendanceThreshold
          ? 'Attendance threshold signal'
          : 'Academic threshold signal',
      severity: s.status === 'Critical' ? 'Critical' : 'Needs attention',
      summary: `Simulated rule check: attendance is ${s.attendance}% (threshold ${settings.attendanceThreshold}%) and academic score is ${s.academic}% (threshold ${settings.academicThreshold}%).`,
      evidence: [`Attendance: ${s.attendance}%`, `Academic: ${s.academic}%`],
      recommendation: `Recommended: ${s.focus}`,
      status: 'Pending review',
    }));
    setAiInsights(regenerated.length > 0 ? regenerated : INITIAL_AI_INSIGHTS);
    logActivity(
      'AI Simulation',
      'Simulated cohort scan completed',
      `${regenerated.length} insights generated from local mock data`,
      'blue'
    );
    showToast('info', `Simulated scan complete (${regenerated.length} insights from local mock data)`);
  };

  const recordSimulatedImport = (files: ImportFileRecord[]) => {
    const completed = files.map((f) => ({ ...f, status: 'Simulated import complete' as const }));
    setImportHistory((prev) => [...completed, ...prev]);
    logActivity(
      'Imports',
      'Simulated data import recorded',
      `${files.length} file(s) · ${files[0]?.category || 'General'}`,
      'blue'
    );
    showToast('success', `${files.length} file(s) processed in local simulation`);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSettings = async (next: WorkspaceSettings) => {
    setSettings(next);
    try {
      await apiUpdateCoachSettings({
        attendance_alert_threshold: next.attendanceThreshold,
        academic_alert_threshold: next.academicThreshold,
        notifications: {
          dailyBriefingEnabled: next.dailyBriefingEnabled,
          followUpReminders: next.followUpReminders,
        },
      });
      logActivity('Students', 'Workspace settings updated', next.workspaceName, 'navy');
      showToast('success', 'Workspace settings saved to Supabase');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  return (
    <SuccessOSContext.Provider
      value={{
        view,
        changeView,
        selectedStudent,
        openStudentProfile,
        closeStudentProfile,
        students,
        studentsLoading,
        studentsError,
        refreshStudents,
        updateStudentRecord,
        engagementRecords,
        communications,
        supportCases,
        careerRecords,
        aiInsights,
        interventions,
        importHistory,
        activities,
        notifications,
        settings,
        toast,
        showToast,
        clearToast,
        addStudentOpen,
        setAddStudentOpen,
        interventionModal,
        openInterventionModal,
        closeInterventionModal,
        addStudent,
        addStudentNote,
        toggleNextAction,
        addNextAction,
        verifyAttendanceObservation,
        addAttendanceObservation,
        addAcademicRecord,
        advanceCurriculumModule,
        addEngagementRecord,
        toggleEngagementVerification,
        sendCommunication,
        toggleFollowUpDone,
        createSupportCase,
        updateSupportCaseStatus,
        updateCareerRecord,
        createCareerRecord,
        createIntervention,
        updateIntervention,
        updateAIInsightStatus,
        regenerateAISimulation,
        recordSimulatedImport,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        logActivity,
      }}
    >
      {children}
    </SuccessOSContext.Provider>
  );
}

export function useSuccessOS() {
  const ctx = useContext(SuccessOSContext);
  if (!ctx) throw new Error('useSuccessOS must be used within SuccessOSProvider');
  return ctx;
}
