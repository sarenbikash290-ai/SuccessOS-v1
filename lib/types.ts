export type View =
  | 'overview'
  | 'students'
  | 'analytics'
  | 'engagement'
  | 'communication'
  | 'support'
  | 'career'
  | 'ai'
  | 'interventions'
  | 'imports'
  | 'activity'
  | 'settings';

export type Status = 'Critical' | 'Needs attention' | 'On track' | 'Improving';
export type EngagementLevel = 'High' | 'Medium' | 'Low';
export type Priority = 'High' | 'Medium' | 'Low';

export type StudentNote = {
  id: string;
  author: string;
  date: string;
  text: string;
};

export type NextBestAction = {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
};

export type AttendanceObservation = {
  id: string;
  source: string;
  attendance: number;
  captured: string;
  verified: boolean;
};

export type AcademicRecord = {
  id: string;
  course: string;
  kind: 'Assessment' | 'Assignment';
  date: string;
  score: number;
};

export type CurriculumModule = {
  id: string;
  title: string;
  completed: number;
  total: number;
  status: 'Complete' | 'In progress' | 'Upcoming';
};

export type Student = {
  uuid?: string;
  id: string;
  name: string;
  initials: string;
  email: string;
  program: string;
  attendance: number | null;
  academic: number | null;
  engagement: EngagementLevel;
  status: Status;
  lastInteraction: string;
  color: string;
  focus: string;
  notes: StudentNote[];
  nextActions: NextBestAction[];
  attendanceObservations: AttendanceObservation[];
  academicRecords: AcademicRecord[];
  curriculum: CurriculumModule[];
};

export type EngagementRecordType =
  | 'Live class participation'
  | 'GRIT progress'
  | 'Coach observation'
  | 'Discipline / Conduct';

export type EngagementRecord = {
  id: string;
  studentId: string;
  studentName: string;
  type: EngagementRecordType;
  description: string;
  date: string;
  verified: boolean;
  severity: 'Positive' | 'Neutral' | 'Flagged';
};

export type CommunicationChannel = 'Email' | 'SMS' | 'WhatsApp' | 'Call log';
export type CommunicationRecipient = 'Student' | 'Parent';

export type CommunicationRecord = {
  id: string;
  studentId: string;
  studentName: string;
  recipient: CommunicationRecipient;
  channel: CommunicationChannel;
  subject: string;
  message: string;
  date: string;
  author: string;
  status: 'Sent' | 'Draft';
  followUpDate?: string;
  followUpDone?: boolean;
};

export type SupportCaseStatus = 'Open' | 'In progress' | 'Resolved';
export type SupportCategory =
  | 'Academic stress'
  | 'Attendance barrier'
  | 'Financial'
  | 'Personal / Health'
  | 'Technical';

export type SupportCase = {
  id: string;
  studentId: string;
  studentName: string;
  category: SupportCategory;
  title: string;
  summary: string;
  priority: Priority;
  status: SupportCaseStatus;
  createdAt: string;
  updatedAt: string;
  assignedCoach: string;
  confidential: boolean;
};

export type PlacementStatus = 'Preparing' | 'Resume Ready' | 'Interviewing' | 'Placed';

export type CareerRecord = {
  id: string;
  studentId: string;
  studentName: string;
  program: string;
  targetRole: string;
  resumeStatus: 'Not started' | 'In review' | 'Approved';
  codingProgress: number;
  mockInterviews: number;
  placementStatus: PlacementStatus;
  nextMilestone: string;
  updatedAt: string;
};

export type AIInsight = {
  id: string;
  studentId: string;
  studentName: string;
  studentInitials: string;
  studentColor: string;
  signalLabel: string;
  severity: 'Critical' | 'Needs attention' | 'Positive';
  summary: string;
  evidence: string[];
  recommendation: string;
  status: 'Pending review' | 'Actioned' | 'Dismissed';
};

export type InterventionStatus = 'Pending approval' | 'Approved' | 'In progress' | 'Completed';

export type Intervention = {
  id: string;
  studentId: string;
  studentName: string;
  type: string;
  reason: string;
  priority: Priority;
  status: InterventionStatus;
  dueDate: string;
  assignedCoach: string;
  notes?: string;
};

export type ImportFileRecord = {
  id: string;
  name: string;
  size: string;
  kind: 'csv' | 'excel' | 'image';
  studentId: string;
  category: string;
  status: 'Awaiting review' | 'Simulated import complete';
  uploadedAt: string;
  previewHeaders?: string[];
  previewRows?: string[][];
  totalRows?: number;
  imageUrl?: string;
};

export type ActivityCategory =
  | 'Students'
  | 'Interventions'
  | 'Engagement'
  | 'Communication'
  | 'Support'
  | 'Career'
  | 'Imports'
  | 'AI Simulation';

export type ActivityLog = {
  id: string;
  category: ActivityCategory;
  title: string;
  detail: string;
  time: string;
  tone: 'blue' | 'green' | 'orange' | 'navy';
};

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetView: View;
  studentId?: string;
};

export type WorkspaceSettings = {
  workspaceName: string;
  coachName: string;
  coachRole: string;
  coachInitials: string;
  attendanceThreshold: number;
  academicThreshold: number;
  dailyBriefingEnabled: boolean;
  followUpReminders: boolean;
};
