'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpenCheck,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  CircleUserRound,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  FileImage,
  Filter,
  GraduationCap,
  HeartHandshake,
  History,
  LayoutDashboard,
  ListFilter,
  MessageSquare,
  Menu,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Upload,
  UploadCloud,
  Users,
  X,
  XCircle,
} from 'lucide-react';

type View = 'overview' | 'students' | 'analytics' | 'engagement' | 'communication' | 'support' | 'career' | 'ai' | 'interventions' | 'imports' | 'activity' | 'settings';
type Status = 'Critical' | 'Needs attention' | 'On track' | 'Improving';

type Student = {
  id: string;
  name: string;
  initials: string;
  program: string;
  attendance: number;
  academic: number;
  engagement: 'High' | 'Medium' | 'Low';
  status: Status;
  lastInteraction: string;
  color: string;
  focus: string;
};

const students: Student[] = [
  { id: 'STU-001', name: 'Aarav Mehta', initials: 'AM', program: 'Full Stack Development', attendance: 54, academic: 48, engagement: 'Low', status: 'Critical', lastInteraction: 'Yesterday', color: '#dbeafe', focus: 'Attendance and assessment support' },
  { id: 'STU-002', name: 'Maya Iyer', initials: 'MI', program: 'Data Science', attendance: 88, academic: 56, engagement: 'Medium', status: 'Needs attention', lastInteraction: '2 days ago', color: '#fef3c7', focus: 'Assessment confidence' },
  { id: 'STU-003', name: 'Kabir Shah', initials: 'KS', program: 'Full Stack Development', attendance: 71, academic: 73, engagement: 'Medium', status: 'Improving', lastInteraction: 'Today', color: '#dcfce7', focus: 'Momentum and consistency' },
  { id: 'STU-004', name: 'Ananya Rao', initials: 'AR', program: 'UI/UX Design', attendance: 94, academic: 91, engagement: 'High', status: 'On track', lastInteraction: '5 days ago', color: '#fce7f3', focus: 'Career preparation' },
  { id: 'STU-005', name: 'Rohan Verma', initials: 'RV', program: 'Data Science', attendance: 67, academic: 79, engagement: 'Low', status: 'Needs attention', lastInteraction: '3 days ago', color: '#ffedd5', focus: 'Live class participation' },
  { id: 'STU-006', name: 'Ishita Nair', initials: 'IN', program: 'Product Management', attendance: 97, academic: 88, engagement: 'High', status: 'On track', lastInteraction: 'Today', color: '#e0e7ff', focus: 'Placement readiness' },
];

const navGroups = [
  { label: 'Workspace', items: [{ id: 'overview' as View, label: 'Overview', icon: LayoutDashboard }, { id: 'students' as View, label: 'Students', icon: Users }, { id: 'analytics' as View, label: 'Attendance & Academics', icon: BarChart3 }] },
  { label: 'Student success', items: [{ id: 'engagement' as View, label: 'Engagement & Discipline', icon: ShieldCheck }, { id: 'communication' as View, label: 'Communication', icon: MessageSquare }, { id: 'support' as View, label: 'Student Support', icon: HeartHandshake }, { id: 'career' as View, label: 'Career & Placement', icon: Briefcase }] },
  { label: 'Operations', items: [{ id: 'ai' as View, label: 'AI Insights', icon: Sparkles }, { id: 'interventions' as View, label: 'Interventions', icon: ClipboardCheck }, { id: 'imports' as View, label: 'Data Import Center', icon: UploadCloud }, { id: 'activity' as View, label: 'Activity Logs', icon: History }] },
];

const attentionRows = students.slice(0, 5);
const activities = [
  { icon: Upload, title: 'Attendance record imported', detail: 'SPI snapshot · STU-001', time: '12 min ago', tone: 'blue' },
  { icon: TrendingUp, title: 'Academic performance updated', detail: 'Data Science · STU-002', time: '38 min ago', tone: 'green' },
  { icon: ClipboardList, title: 'Follow-up task created', detail: 'Career guidance · STU-005', time: '1 hr ago', tone: 'orange' },
  { icon: MessageSquare, title: 'Coach interaction recorded', detail: 'Check-in call · STU-003', time: '2 hrs ago', tone: 'navy' },
  { icon: Sparkles, title: 'AI recommendation generated', detail: '3 students need review', time: '3 hrs ago', tone: 'blue' },
];

function statusStyle(status: Status) {
  if (status === 'Critical') return 'status-critical';
  if (status === 'Needs attention') return 'status-warning';
  if (status === 'Improving') return 'status-improving';
  return 'status-success';
}

function MetricCard({ label, value, helper, icon: Icon, tone, trend }: { label: string; value: string; helper: string; icon: typeof Users; tone: string; trend?: string }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={18} strokeWidth={2.2} /></div>
      <div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{helper}</small></div>
      {trend && <span className="metric-trend"><ArrowUpRight size={13} /> {trend}</span>}
    </div>
  );
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill ${statusStyle(status)}`}><span className="status-dot" />{status}</span>;
}

function AttendanceChart() {
  const points = '0,72 36,61 72,65 108,44 144,48 180,34 216,39 252,21 288,26 324,15';
  return (
    <div className="chart-shell">
      <div className="chart-labels"><span>90%</span><span>80%</span><span>70%</span><span>60%</span></div>
      <svg className="line-chart" viewBox="0 0 324 96" preserveAspectRatio="none" role="img" aria-label="Six week attendance trend">
        <defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".2" /><stop offset="100%" stopColor="#2563eb" stopOpacity="0" /></linearGradient></defs>
        {[16, 40, 64, 88].map((y) => <line key={y} x1="0" x2="324" y1={y} y2={y} stroke="#e7edf5" strokeDasharray="3 4" />)}
        <polyline points={`0,96 ${points} 324,96`} fill="url(#areaFill)" stroke="none" />
        <polyline points={points} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="252" cy="21" r="4" fill="#fff" stroke="#2563eb" strokeWidth="2" />
      </svg>
      <div className="chart-x"><span>Oct 02</span><span>Oct 09</span><span>Oct 16</span><span>Oct 23</span><span>Oct 30</span><span>Nov 06</span></div>
    </div>
  );
}

function AcademicChart() {
  const data = [{ name: 'FSD', value: 78, tone: 'blue' }, { name: 'Data', value: 69, tone: 'green' }, { name: 'Design', value: 84, tone: 'orange' }, { name: 'PM', value: 75, tone: 'navy' }];
  return <div className="bar-chart">{data.map((item) => <div className="bar-group" key={item.name}><div className="bar-track"><div className={`bar-fill ${item.tone}`} style={{ height: `${item.value}%` }}><span>{item.value}</span></div></div><small>{item.name}</small></div>)}</div>;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow || 'Workspace'}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

function Dashboard({ onStudent }: { onStudent: (student: Student) => void }) {
  return <>
    <PageHeader eyebrow="Tuesday, November 07, 2023" title="Good morning, Taylor" description="Here is what is happening across your student cohort today." action={<button className="primary-button"><Plus size={16} /> New follow-up</button>} />
    <div className="metric-grid">
      <MetricCard label="Total students" value="100" helper="Assigned cohort" icon={Users} tone="blue" />
      <MetricCard label="Requires attention" value="18" helper="+4 from last week" icon={AlertTriangle} tone="orange" trend="12%" />
      <MetricCard label="Average attendance" value="76.4%" helper="Across all programs" icon={Calendar} tone="green" trend="3.2%" />
      <MetricCard label="Follow-ups pending" value="12" helper="5 due today" icon={ClipboardCheck} tone="navy" />
      <MetricCard label="Students improving" value="24" helper="This month" icon={TrendingUp} tone="mint" trend="8%" />
    </div>
    <div className="dashboard-grid">
      <section className="card attention-card"><div className="card-heading"><div><h2>Students requiring attention</h2><p>Prioritized using verified academic and attendance signals.</p></div><button className="text-button">View all <ArrowUpRight size={15} /></button></div><div className="table-wrap"><table><thead><tr><th>Student</th><th>Attendance</th><th>Academic</th><th>Engagement</th><th>Last interaction</th><th>Status</th><th /></tr></thead><tbody>{attentionRows.map((student) => <tr key={student.id} onClick={() => onStudent(student)}><td><div className="student-cell"><span className="avatar" style={{ background: student.color }}>{student.initials}</span><div><strong>{student.name}</strong><small>{student.id}</small></div></div></td><td><strong className={student.attendance < 60 ? 'text-danger' : ''}>{student.attendance}%</strong></td><td><strong>{student.academic}%</strong></td><td><span className={`engagement ${student.engagement.toLowerCase()}`}><span />{student.engagement}</span></td><td>{student.lastInteraction}</td><td><StatusPill status={student.status} /></td><td><button className="icon-button" aria-label={`Open ${student.name}`}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table></div></section>
      <section className="card briefing-card"><div className="briefing-top"><span className="sparkle-icon"><Sparkles size={17} /></span><span>AI daily briefing</span><span className="simulated">Simulation</span></div><h2>Focus on the signals that need a human conversation.</h2><p>18 students currently require attention. Five students show low attendance alongside academic concerns. Twelve follow-ups are pending.</p><div className="briefing-stat"><span><strong>5</strong> multiple signals</span><span><strong>12</strong> open follow-ups</span></div><div className="briefing-actions"><button className="primary-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>View recommendations</button><button className="secondary-button">View students</button></div></section>
    </div>
    <div className="dashboard-grid lower-grid">
      <section className="card chart-card"><div className="card-heading"><div><h2>Attendance trend</h2><p>Cohort average · Last 6 weeks</p></div><button className="select-button">Weekly <ChevronDown size={14} /></button></div><div className="chart-value"><strong>76.4%</strong><span className="positive"><TrendingUp size={13} /> 3.2%</span></div><AttendanceChart /></section>
      <section className="card chart-card"><div className="card-heading"><div><h2>Academic performance</h2><p>Average score by program</p></div><button className="select-button">This term <ChevronDown size={14} /></button></div><div className="chart-value"><strong>76.5%</strong><span className="muted-label">Across programs</span></div><AcademicChart /></section>
      <section className="card activity-card"><div className="card-heading"><div><h2>Recent activity</h2><p>Latest changes in your workspace</p></div><button className="icon-button"><MoreHorizontal size={17} /></button></div><div className="activity-list">{activities.map((item) => <div className="activity-item" key={item.title}><span className={`activity-icon ${item.tone}`}><item.icon size={15} /></span><div><strong>{item.title}</strong><small>{item.detail}</small></div><time>{item.time}</time></div>)}</div></section>
    </div>
  </>;
}

function StudentsPage({ onStudent }: { onStudent: (student: Student) => void }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const filtered = students.filter((student) => `${student.name} ${student.id} ${student.program}`.toLowerCase().includes(query.toLowerCase()) && (status === 'All statuses' || student.status === status));
  return <><PageHeader eyebrow="Student success" title="Students" description="Monitor and manage your assigned student cohort." action={<button className="primary-button"><Plus size={16} /> Add student</button>} /><div className="filter-bar"><div className="input-wrap"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or student ID" /></div><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Critical</option><option>Needs attention</option><option>Improving</option><option>On track</option></select><button className="filter-button"><SlidersHorizontal size={16} /> More filters</button><span className="result-count">{filtered.length} students</span></div><div className="student-grid">{filtered.map((student) => <button className="student-card" key={student.id} onClick={() => onStudent(student)}><div className="student-card-top"><span className="avatar large" style={{ background: student.color }}>{student.initials}</span><StatusPill status={student.status} /></div><div className="student-card-name"><strong>{student.name}</strong><span>{student.id}</span></div><p>{student.program}</p><div className="student-card-metrics"><div><span>Attendance</span><strong className={student.attendance < 60 ? 'text-danger' : ''}>{student.attendance}%</strong></div><div><span>Academic</span><strong>{student.academic}%</strong></div><div><span>Engagement</span><strong className={`engagement-text ${student.engagement.toLowerCase()}`}>{student.engagement}</strong></div></div><div className="student-card-footer"><span>Last interaction <strong>{student.lastInteraction}</strong></span><ArrowUpRight size={16} /></div></button>)}</div></>;
}

function StudentProfile({ student, onBack }: { student: Student; onBack: () => void }) {
  const [tab, setTab] = useState('Overview');
  const tabs = ['Overview', 'Attendance', 'Academics', 'Curriculum', 'Engagement', 'Communication', 'Support', 'Career'];
  return <><button className="back-button" onClick={onBack}><ArrowLeft size={16} /> Back to students</button><div className="profile-heading"><div className="profile-person"><span className="avatar profile-avatar" style={{ background: student.color }}>{student.initials}</span><div><div className="eyebrow">Student profile · {student.id}</div><h1>{student.name}</h1><p>{student.program} <span className="separator">•</span> Active enrollment</p></div></div><div className="profile-actions"><StatusPill status={student.status} /><button className="secondary-button"><Pencil size={15} /> Add note</button><button className="primary-button"><Plus size={15} /> Create intervention</button></div></div><div className="profile-tabs">{tabs.map((item) => <button className={tab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>{item}</button>)}</div>{tab === 'Overview' && <div className="profile-grid"><div className="profile-main"><section className="card"><div className="card-heading"><div><h2>Student snapshot</h2><p>Verified signals from available records.</p></div><span className="verified-badge"><CheckCircle2 size={14} /> Updated today</span></div><div className="snapshot-grid"><div><span>Attendance</span><strong className={student.attendance < 60 ? 'text-danger' : ''}>{student.attendance}%</strong><small>Compared with 76.4% cohort average</small></div><div><span>Avg. assessment</span><strong>{student.academic}%</strong><small>Across 7 available records</small></div><div><span>Course completion</span><strong>68%</strong><small>12 of 18 modules completed</small></div><div><span>Pending follow-ups</span><strong>2</strong><small>Next due in 2 days</small></div></div></section><section className="card insight-card"><div className="insight-heading"><span className="sparkle-icon"><Sparkles size={17} /></span><div><h2>AI student summary</h2><span>Evidence-backed · Human review required</span></div><span className="simulated">Simulation</span></div><p>Attendance is below the cohort average in the available records. Two courses show academic concerns. A coach check-in is recommended to understand the student&apos;s situation.</p><button className="text-button">View evidence <ArrowUpRight size={15} /></button></section><section className="card"><div className="card-heading"><div><h2>Evidence behind this insight</h2><p>Every observation keeps its original source.</p></div><button className="icon-button"><MoreHorizontal size={17} /></button></div><div className="evidence-list"><div><span className="evidence-icon blue"><FileImage size={15} /></span><div><strong>SPI screenshot · Attendance 54%</strong><small>Captured Oct 31, 2023 · Awaiting coach verification</small></div><span className="unverified">Unverified</span></div><div><span className="evidence-icon orange"><BookOpenCheck size={15} /></span><div><strong>Assessment record · Data Structures 48%</strong><small>Imported Nov 02, 2023 · Source: Question Bank</small></div><span className="verified">Verified</span></div></div></section></div><aside className="profile-side"><section className="card"><div className="card-heading"><h2>Next best actions</h2><span className="count-badge">2</span></div><div className="action-list"><div><span className="action-check"><Check /></span><div><strong>Schedule a check-in</strong><small>Understand barriers to attendance</small></div><ChevronDown size={16} /></div><div><span className="action-check"><Check /></span><div><strong>Review academic progress</strong><small>Discuss Data Structures assessment</small></div><ChevronDown size={16} /></div></div><button className="secondary-button full-width"><Plus size={15} /> Add action</button></section><section className="card contact-card"><div className="card-heading"><h2>Last interaction</h2><span className="muted-label">Yesterday</span></div><div className="contact-row"><span className="activity-icon navy"><MessageSquare size={15} /></span><div><strong>Coach check-in</strong><small>Discussed upcoming assessments</small></div></div><button className="text-button">View communication history <ArrowUpRight size={14} /></button></section></aside></div>}{tab !== 'Overview' && <ProfileTab tab={tab} student={student} />}</>;
}

function ProfileTab({ tab, student }: { tab: string; student: Student }) {
  if (tab === 'Attendance') return <div className="profile-grid"><section className="card profile-main"><div className="card-heading"><div><h2>Attendance overview</h2><p>Source snapshots are preserved when figures differ.</p></div><span className="verified-badge"><CheckCircle2 size={14} /> 2 observations</span></div><div className="attendance-big"><strong>{student.attendance}%</strong><span>Overall attendance</span><div className="progress"><span style={{ width: `${student.attendance}%` }} /></div></div><div className="mini-table"><div className="mini-row header"><span>Source page</span><span>Attendance</span><span>Captured</span><span>Status</span></div><div className="mini-row"><span>SPI screenshot</span><strong>{student.attendance}%</strong><span>Oct 31, 2023</span><span className="unverified">Unverified</span></div><div className="mini-row"><span>Home snapshot</span><strong>{Math.min(100, student.attendance + 5)}%</strong><span>Oct 28, 2023</span><span className="verified">Verified</span></div></div></section><section className="card chart-card"><div className="card-heading"><div><h2>Attendance trend</h2><p>Available weekly observations</p></div></div><AttendanceChart /></section></div>;
  if (tab === 'Academics') return <div className="profile-grid"><section className="card profile-main"><div className="card-heading"><div><h2>Academic performance</h2><p>Assessment records by course.</p></div><button className="select-button">All courses <ChevronDown size={14} /></button></div><div className="academic-list">{['Data Structures', 'React Fundamentals', 'Product Thinking', 'SQL Essentials'].map((course, index) => <div className="academic-row" key={course}><div><strong>{course}</strong><small>{index % 2 ? 'Assignment' : 'Assessment'} · Nov {index + 1}</small></div><div className="score-bar"><span style={{ width: `${[48, 62, 71, 78][index]}%` }} /></div><strong>{[48, 62, 71, 78][index]}%</strong></div>)}</div></section><section className="card"><div className="card-heading"><div><h2>Coach focus</h2><p>Suggested conversation starter.</p></div></div><div className="focus-note"><AlertTriangle size={18} /><p>Ask what support would make the next assessment feel more manageable. Do not infer a personal cause from the score alone.</p></div></section></div>;
  if (tab === 'Curriculum') return <section className="card"><div className="card-heading"><div><h2>Curriculum progress</h2><p>Snapshot of course completion.</p></div></div><div className="curriculum-list">{['Foundations', 'Frontend Development', 'Backend Development', 'Career Readiness'].map((course, index) => <div className="curriculum-row" key={course}><div className="course-icon"><BookOpenCheck size={16} /></div><div><strong>{course}</strong><small>{[6, 4, 2, 0][index]} of {[6, 6, 6, 4][index]} modules completed</small></div><div className="course-progress"><span style={{ width: `${[100, 67, 33, 0][index]}%` }} /></div><strong>{[100, 67, 33, 0][index]}%</strong><span className={`course-status ${index === 3 ? 'upcoming' : index === 2 ? 'in-progress' : 'complete'}`}>{index === 3 ? 'Upcoming' : index === 2 ? 'In progress' : 'Complete'}</span></div>)}</div></section>;
  if (tab === 'Engagement') return <section className="card"><div className="card-heading"><div><h2>Verified engagement</h2><p>Only recorded observations are shown here.</p></div><button className="primary-button"><Plus size={15} /> Add observation</button></div><div className="mini-table"><div className="mini-row header"><span>Record type</span><span>Description</span><span>Recorded date</span><span>Verification</span></div>{['Live class participation', 'GRIT progress', 'Coach observation'].map((item, index) => <div className="mini-row" key={item}><span>{item}</span><span>{['Joined 3 of 4 live sessions', 'Module 2 reflection submitted', 'Asked clarifying questions'][index]}</span><span>Nov 0{index + 3}, 2023</span><span className="verified">Verified</span></div>)}</div></section>;
  if (tab === 'Communication') return <section className="card"><div className="card-heading"><div><h2>Communication history</h2><p>Student and parent conversations for this profile.</p></div><button className="primary-button"><Plus size={15} /> Add interaction</button></div><div className="timeline"><div><span className="timeline-dot blue" /><div><strong>Coach check-in · Student</strong><p>Discussed upcoming assessments and shared revision resources.</p><small>Nov 06, 2023 · Taylor Morgan</small></div><span className="followup">Follow-up due Nov 09</span></div><div><span className="timeline-dot green" /><div><strong>Progress update · Student</strong><p>Student shared that the latest project is progressing well.</p><small>Oct 29, 2023 · Taylor Morgan</small></div></div></div></section>;
  return <section className="card empty-panel"><div className="empty-icon"><CircleHelp size={22} /></div><h2>{tab} workspace</h2><p>This focused view is ready for the {student.name} record. Keep sensitive information separate from general cohort dashboards and require coach verification for new records.</p><button className="secondary-button"><Plus size={15} /> Add record</button></section>;
}

function AnalyticsPage() {
  return <><PageHeader eyebrow="Workspace" title="Attendance & academics" description="Explore cohort signals without turning thresholds into automatic labels." action={<button className="filter-button"><Filter size={16} /> Configure view</button>} /><div className="metric-grid four"><MetricCard label="Average attendance" value="76.4%" helper="100 students" icon={Calendar} tone="blue" trend="3.2%" /><MetricCard label="Below 60%" value="8" helper="Configurable view" icon={AlertTriangle} tone="orange" /><MetricCard label="Declining scores" value="11" helper="Last 30 days" icon={TrendingUp} tone="navy" /><MetricCard label="Records reviewed" value="82%" helper="Across snapshots" icon={CheckCircle2} tone="green" /></div><div className="analytics-grid"><section className="card chart-card"><div className="card-heading"><div><h2>Attendance versus academic performance</h2><p>Each point represents a student · Demonstration data</p></div><button className="select-button">All programs <ChevronDown size={14} /></button></div><div className="scatter-placeholder"><div className="scatter-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="scatter-area">{[[22, 68], [36, 54], [44, 36], [52, 76], [61, 47], [68, 64], [72, 27], [80, 79], [88, 58], [93, 83]].map(([x, y], index) => <span key={index} className={index % 3 === 0 ? 'orange' : index % 3 === 1 ? 'green' : ''} style={{ left: `${x}%`, bottom: `${y}%` }} />)}<div className="axis-x"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div></div></div></section><section className="card"><div className="card-heading"><div><h2>Program breakdown</h2><p>Average attendance</p></div><button className="icon-button"><MoreHorizontal size={17} /></button></div><div className="program-list">{[['Full Stack Development', 74, 'blue'], ['Data Science', 71, 'green'], ['UI/UX Design', 89, 'orange'], ['Product Management', 82, 'navy']].map(([name, value, tone]) => <div key={name as string}><div><strong>{name}</strong><span>{value}%</span></div><div className="progress"><span className={tone as string} style={{ width: `${value}%` }} /></div></div>)}</div></section></div></>;
}

function AIPage({ onStudent }: { onStudent: (student: Student) => void }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const ask = (event: FormEvent) => { event.preventDefault(); const normalized = question.toLowerCase(); if (normalized.includes('improving')) setAnswer('Kabir Shah and 23 other students show improving academic movement in the latest available records.'); else if (normalized.includes('pending')) setAnswer('There are 12 pending follow-ups. Five are due today, including a career guidance follow-up for Rohan Verma.'); else setAnswer('18 students need attention today. Start with Aarav Mehta, whose available attendance and assessment records show multiple signals.'); };
  return <><PageHeader eyebrow="Operations" title="AI student success agent" description="Evidence-backed recommendations for coach review, not automated decisions." action={<span className="simulation-badge"><span /> Frontend simulation</span>} /><div className="ai-metrics"><div><span className="sparkle-icon"><Sparkles size={17} /></span><strong>100</strong><small>Students analyzed</small></div><div><span className="orange-icon"><AlertTriangle size={17} /></span><strong>18</strong><small>Potential concerns</small></div><div><span className="green-icon"><CheckCircle2 size={17} /></span><strong>32</strong><small>Recommendations</small></div><div><span className="navy-icon"><ClipboardCheck size={17} /></span><strong>7</strong><small>Pending approvals</small></div></div><div className="ai-layout"><section className="card insight-feed"><div className="card-heading"><div><h2>Evidence-backed insights</h2><p>Review the source before taking action.</p></div><button className="filter-button"><ListFilter size={15} /> Filter</button></div><div className="ai-insight"><div className="ai-insight-head"><span className="avatar" style={{ background: students[0].color }}>{students[0].initials}</span><div><strong>{students[0].name} <span>{students[0].id}</span></strong><small>Multiple verified signals</small></div><StatusPill status="Critical" /></div><p>Attendance is below the configured demonstration threshold, and assessment performance has declined in two available records.</p><div className="insight-evidence"><span><FileImage size={14} /> Attendance observation</span><span><BookOpenCheck size={14} /> Assessment records</span></div><div className="insight-footer"><span><Sparkles size={14} /> Recommended: schedule a coach check-in</span><div><button className="text-button" onClick={() => onStudent(students[0])}>View student</button><button className="secondary-button small">Create follow-up</button></div></div></div><div className="ai-insight compact"><div className="ai-insight-head"><span className="avatar" style={{ background: students[1].color }}>{students[1].initials}</span><div><strong>{students[1].name} <span>{students[1].id}</span></strong><small>Academic signal</small></div><StatusPill status="Needs attention" /></div><p>Attendance is strong while assessment scores remain below the cohort average. Consider an academic progress conversation.</p><div className="insight-footer"><span><Sparkles size={14} /> Human review recommended</span><button className="text-button" onClick={() => onStudent(students[1])}>View student <ArrowUpRight size={14} /></button></div></div></section><section className="card trace-card"><div className="card-heading"><div><h2>Agent activity trace</h2><p>Monitoring agent · Run #AI-0248</p></div><span className="trace-status"><span /> Complete</span></div><div className="trace-list">{['Monitoring Agent started', 'Retrieved student records', 'Checked attendance observations', 'Retrieved academic performance', 'Compared available records', 'Identified a potential concern', 'Generated an explanation', 'Suggested a coach intervention'].map((step, index) => <div className="trace-step" key={step}><span className={`trace-dot ${index === 7 ? 'current' : ''}`}>{index < 7 ? <Check size={11} /> : <Clock3 size={11} />}</span><div><strong>{step}</strong><small>{index === 0 ? 'Agent: monitor-cohort · 09:41:02' : index === 7 ? 'Waiting for coach approval' : 'Completed successfully'}</small></div><time>{index === 0 ? '1.2s' : `${(index + 1) * 0.4}s`}</time></div>)}</div></section></div><section className="card assistant-card"><div className="assistant-copy"><span className="assistant-icon"><Sparkles size={18} /></span><div><h2>Ask the SuccessOS assistant</h2><p>Try a question about your cohort. Responses use local demonstration data.</p></div></div><form onSubmit={ask} className="assistant-form"><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Which students need attention today?" /><button className="primary-button" type="submit"><Send size={15} /> Ask assistant</button></form>{answer && <div className="assistant-answer"><CheckCircle2 size={16} /><span>{answer}</span></div>}<div className="question-chips">{['Who needs attention today?', 'Show pending follow-ups', 'Who is improving?'].map((item) => <button key={item} onClick={() => setQuestion(item)}>{item}</button>)}</div></section></>;
}

function InterventionsPage() {
  const [items, setItems] = useState([{ student: 'Aarav Mehta', type: 'Schedule check-in', reason: 'Attendance and academic concerns', priority: 'High', status: 'Pending approval' }, { student: 'Rohan Verma', type: 'Discuss engagement', reason: 'Low live class participation', priority: 'Medium', status: 'Approved' }, { student: 'Maya Iyer', type: 'Review assessment', reason: 'Scores below cohort average', priority: 'Medium', status: 'In progress' }]);
  const updateStatus = (index: number) => setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, status: item.status === 'Pending approval' ? 'Approved' : 'Completed' } : item));
  return <><PageHeader eyebrow="Operations" title="Interventions" description="Turn recommendations into accountable, coach-owned next steps." action={<button className="primary-button"><Plus size={16} /> Create intervention</button>} /><div className="intervention-summary"><div><span>Open interventions</span><strong>8</strong><small>Across 6 students</small></div><div><span>Pending approval</span><strong>3</strong><small>Require your review</small></div><div><span>Due this week</span><strong>5</strong><small>Keep momentum</small></div><div><span>Completed this month</span><strong>16</strong><small>+4 vs last month</small></div></div><section className="card"><div className="card-heading"><div><h2>Intervention queue</h2><p>Every action stays assigned to a coach and can be updated here.</p></div><div className="table-tools"><button className="select-button">All statuses <ChevronDown size={14} /></button><button className="icon-button"><MoreHorizontal size={17} /></button></div></div><div className="table-wrap"><table><thead><tr><th>Student</th><th>Intervention</th><th>Reason</th><th>Priority</th><th>Status</th><th>Due date</th><th /></tr></thead><tbody>{items.map((item, index) => <tr key={item.student}><td><div className="student-cell"><span className="avatar small-avatar">{item.student.split(' ').map((part) => part[0]).join('')}</span><div><strong>{item.student}</strong><small>STU-00{index + 1}</small></div></div></td><td>{item.type}</td><td>{item.reason}</td><td><span className={`priority ${item.priority.toLowerCase()}`}><span />{item.priority}</span></td><td><span className={`intervention-status ${item.status.toLowerCase().replace(' ', '-')}`}>{item.status}</span></td><td>Nov {8 + index}, 2023</td><td><button className="icon-button" onClick={() => updateStatus(index)} aria-label="Update intervention"><Check size={16} /></button></td></tr>)}</tbody></table></div></section></>;
}

function ImportsPage() {
  const [files, setFiles] = useState<{ name: string; size: string; status: string }[]>([]);
  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => { const selected = Array.from(event.target.files || []).map((file) => ({ name: file.name, size: `${(file.size / 1024).toFixed(0)} KB`, status: 'Awaiting review' })); setFiles((current) => [...current, ...selected]); };
  return <><PageHeader eyebrow="Operations" title="Data import center" description="Bring authorized LMS screenshots into a reviewable, source-preserving workflow." action={<button className="secondary-button"><Download size={15} /> Import history</button>} /><div className="import-warning"><ShieldAlert size={18} /><div><strong>Frontend simulation</strong><p>Screenshot processing and extraction are simulated until the backend is connected. No OCR or AI service is running.</p></div><button><X size={16} /></button></div><div className="import-grid"><section className="card upload-card"><div className="upload-zone"><input type="file" accept=".png,.jpg,.jpeg" multiple onChange={handleFiles} /><span className="upload-icon"><UploadCloud size={24} /></span><h2>Upload LMS screenshots</h2><p>Drag and drop or browse PNG, JPG, and JPEG files.</p><span className="upload-limit">Maximum 10 MB per file</span><button className="primary-button"><Upload size={15} /> Choose files</button></div><div className="import-fields"><label>Assign to student<select><option>STU-001 · Aarav Mehta</option><option>STU-002 · Maya Iyer</option><option>STU-003 · Kabir Shah</option></select></label><label>Screenshot category<select><option>SPI</option><option>Home</option><option>Curriculum</option><option>GRIT</option><option>Live Classes</option><option>Question Bank</option><option>Other Courses</option></select></label></div></section><section className="card workflow-card"><div className="card-heading"><div><h2>Import workflow</h2><p>Source snapshots move through coach review.</p></div><span className="simulated">Simulation</span></div><div className="workflow-steps">{['Screenshot uploaded', 'Image queued for processing', 'Text extraction in progress', 'Structured data prepared', 'Validation completed', 'Awaiting coach verification'].map((step, index) => <div className={index === 0 ? 'done' : index === 1 ? 'current' : ''} key={step}><span>{index < 1 ? <Check size={13} /> : index === 1 ? <RefreshCw size={13} /> : index + 1}</span><strong>{step}</strong><small>{index < 1 ? 'Complete' : index === 1 ? 'In progress' : 'Waiting'}</small></div>)}</div></section></div><section className="card"><div className="card-heading"><div><h2>Uploaded files</h2><p>Original files remain attached to each extracted observation.</p></div><span className="count-badge">{files.length}</span></div>{files.length === 0 ? <div className="empty-inline"><FileImage size={20} /><span>No screenshots uploaded yet. Choose files to begin a simulated review.</span></div> : <div className="file-list">{files.map((file) => <div className="file-row" key={file.name}><span className="file-icon"><FileImage size={17} /></span><div><strong>{file.name}</strong><small>{file.size} · STU-001 · SPI</small></div><span className="unverified">{file.status}</span><button className="icon-button"><X size={15} /></button></div>)}</div>}</section></>;
}

function SimpleDataPage({ view }: { view: View }) {
  const configs: Record<string, { title: string; eyebrow: string; description: string; icon: typeof Users; heading: string; copy: string }> = { engagement: { title: 'Engagement & discipline', eyebrow: 'Student success', description: 'Track verified participation and coach observations without making assumptions.', icon: ShieldCheck, heading: 'Verified engagement records', copy: 'Participation, GRIT progress, live class attendance, and coach observations will be reviewed here.' }, communication: { title: 'Communication', eyebrow: 'Student success', description: 'Keep student and parent conversations visible, actionable, and human-led.', icon: MessageSquare, heading: 'Communication workspace', copy: 'Manage interaction history, pending follow-ups, and human-approved message drafts from one place.' }, support: { title: 'Student support', eyebrow: 'Student success', description: 'Handle confidential, coach-recorded support cases with care.', icon: HeartHandshake, heading: 'Support cases', copy: 'Open cases, follow-ups due, and resolved concerns will stay separate from general cohort signals.' }, career: { title: 'Career & placement', eyebrow: 'Student success', description: 'Track skills, projects, interviews, and placement readiness.', icon: Briefcase, heading: 'Career progress', copy: 'Review resume status, coding progress, mock interview readiness, and career milestones by student.' }, activity: { title: 'Activity logs', eyebrow: 'Operations', description: 'A transparent record of coach, agent, and import activity.', icon: History, heading: 'Recent activity', copy: 'Actions, source records, and results will appear here as you work through the cohort.' }, settings: { title: 'Settings', eyebrow: 'Workspace', description: 'Tune your demonstration workspace for the way you coach.', icon: Settings, heading: 'Workspace settings', copy: 'Manage profile details, notification preferences, demonstration thresholds, and agent activity settings.' } };
  const config = configs[view]; const Icon = config.icon;
  return <><PageHeader eyebrow={config.eyebrow} title={config.title} description={config.description} action={<button className="secondary-button"><Settings size={15} /> Configure</button>} /><section className="card empty-panel large-empty"><div className="empty-icon navy"><Icon size={24} /></div><h2>{config.heading}</h2><p>{config.copy}</p><div className="coming-grid"><div><CheckCircle2 size={17} /><strong>Verified records</strong><small>Source and status stay visible.</small></div><div><ShieldCheck size={17} /><strong>Human review</strong><small>Sensitive actions need approval.</small></div><div><Activity size={17} /><strong>Ready for backend</strong><small>Frontend states are prepared.</small></div></div><button className="primary-button"><Plus size={15} /> Add a record</button></section></>;
}

export default function Home() {
  const [view, setView] = useState<View>('overview');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  useEffect(() => { const stored = window.localStorage.getItem('successos-view'); if (stored && stored !== 'student') setView(stored as View); }, []);
  const changeView = (next: View) => { setSelectedStudent(null); setView(next); setSidebarOpen(false); window.localStorage.setItem('successos-view', next); };
  const currentLabel = selectedStudent ? 'Student profile' : navGroups.flatMap((group) => group.items).find((item) => item.id === view)?.label || 'Overview';
  const page = selectedStudent ? <StudentProfile student={selectedStudent} onBack={() => setSelectedStudent(null)} /> : view === 'overview' ? <Dashboard onStudent={setSelectedStudent} /> : view === 'students' ? <StudentsPage onStudent={setSelectedStudent} /> : view === 'analytics' ? <AnalyticsPage /> : view === 'ai' ? <AIPage onStudent={setSelectedStudent} /> : view === 'interventions' ? <InterventionsPage /> : view === 'imports' ? <ImportsPage /> : <SimpleDataPage view={view} />;
  return <div className="app-shell"><aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}><div className="brand"><span className="brand-mark"><span /></span><span>Success<span>OS</span></span></div><div className="workspace-switcher"><span className="workspace-icon"><GraduationCap size={16} /></span><div><small>Workspace</small><strong>NIAT Cohort</strong></div><ChevronDown size={14} /></div><nav>{navGroups.map((group) => <div className="nav-group" key={group.label}><span className="nav-label">{group.label}</span>{group.items.map((item) => <button className={view === item.id && !selectedStudent ? 'active' : ''} key={item.id} onClick={() => changeView(item.id)}><item.icon size={17} /><span>{item.label}</span>{item.id === 'ai' && <span className="nav-count">7</span>}</button>)}</div>)}</nav><div className="sidebar-bottom"><button className="help-button"><CircleHelp size={17} /><span>Help center</span></button><div className="coach-profile"><span className="profile-mini">TM</span><div><strong>Taylor Morgan</strong><small>Success Coach</small></div><MoreHorizontal size={16} /></div></div></aside><main className="main-content"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19} /></button><div className="breadcrumbs"><span>SuccessOS</span><span>/</span><strong>{currentLabel}</strong></div></div><div className="topbar-actions"><div className="global-search"><Search size={16} /><input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search students, records..." /></div><button className="topbar-icon"><Bell size={18} /><span /></button><button className="topbar-profile"><span className="profile-mini">TM</span><ChevronDown size={14} /></button></div></header><div className="page-content">{page}</div><div className="page-footer"><span>SuccessOS · Student success operations</span><span>All data shown is fictional demonstration data</span></div></main></div>;
}
