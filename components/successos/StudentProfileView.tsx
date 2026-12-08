'use client';

import React, { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BookOpenCheck,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  FileImage,
  HeartHandshake,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { generateFollowUpPlan, getStudentRiskAnalysis } from '@/lib/api/ai';
import { Student } from '@/lib/types';
import { AttendanceChart } from './Charts';
import { Modal, StatusPill } from './SharedUI';

const TABS = [
  'Overview',
  'Attendance',
  'Academics',
  'Curriculum',
  'Engagement',
  'Communication',
  'Support',
  'Career',
] as const;

export function StudentProfileView({ student }: { student: Student }) {
  const {
    closeStudentProfile,
    openInterventionModal,
    updateStudentRecord,
    addStudentNote,
    toggleNextAction,
    addNextAction,
    verifyAttendanceObservation,
    addAttendanceObservation,
    advanceCurriculumModule,
    engagementRecords,
    addEngagementRecord,
    communications,
    sendCommunication,
    supportCases,
    careerRecords,
    changeView,
    settings,
  } = useSuccessOS();

  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionTitle, setActionTitle] = useState('');
  const [actionDetail, setActionDetail] = useState('');
  const [attModalOpen, setAttModalOpen] = useState(false);
  const [attSource, setAttSource] = useState('SPI screenshot');
  const [attVal, setAttVal] = useState(String(student.attendance));
  const [acadFilter, setAcadFilter] = useState<'All' | 'Assessment' | 'Assignment'>('All');

  const [engModalOpen, setEngModalOpen] = useState(false);
  const [engType, setEngType] = useState<
    'Live class participation' | 'GRIT progress' | 'Coach observation'
  >('Coach observation');
  const [engDesc, setEngDesc] = useState('');

  const [commModalOpen, setCommModalOpen] = useState(false);
  const [commSubject, setCommSubject] = useState('');
  const [commMsg, setCommMsg] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editStatus, setEditStatus] = useState(student.status);
  const [editFocus, setEditFocus] = useState(student.focus);
  const [editAtt, setEditAtt] = useState(
    student.attendance !== null ? String(student.attendance) : ''
  );
  const [editAcad, setEditAcad] = useState(
    student.academic !== null ? String(student.academic) : ''
  );
  const [editSaving, setEditSaving] = useState(false);

  const [aiSummaryText, setAiSummaryText] = useState('');
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummaryError, setAiSummaryError] = useState('');

  const studentEngagement = engagementRecords.filter((r) => r.studentId === student.id);
  const studentComms = communications.filter((c) => c.studentId === student.id);
  const studentSupport = supportCases.filter((c) => c.studentId === student.id);
  const studentCareer = careerRecords.find((c) => c.studentId === student.id);

  const completedModules = student.curriculum.reduce((sum, m) => sum + m.completed, 0);
  const totalModules = student.curriculum.reduce((sum, m) => sum + m.total, 0);
  const completionPct =
    totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addStudentNote(student.id, noteText.trim());
    setNoteText('');
    setNoteModalOpen(false);
  };

  const handleAddAction = (e: FormEvent) => {
    e.preventDefault();
    if (!actionTitle.trim()) return;
    addNextAction(student.id, actionTitle.trim(), actionDetail.trim() || 'Coach follow-up');
    setActionTitle('');
    setActionDetail('');
    setActionModalOpen(false);
  };

  const handleAddAttendance = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(attVal);
    if (Number.isNaN(num) || num < 0 || num > 100) return;
    addAttendanceObservation(student.id, attSource, num);
    setAttModalOpen(false);
  };

  const handleAddEngagement = (e: FormEvent) => {
    e.preventDefault();
    if (!engDesc.trim()) return;
    addEngagementRecord({
      studentId: student.id,
      studentName: student.name,
      type: engType,
      description: engDesc.trim(),
      date: 'Today',
      verified: true,
      severity: 'Neutral',
    });
    setEngDesc('');
    setEngModalOpen(false);
  };

  const handleAddComm = (e: FormEvent) => {
    e.preventDefault();
    if (!commSubject.trim() || !commMsg.trim()) return;
    sendCommunication({
      studentId: student.id,
      studentName: student.name,
      recipient: 'Student',
      channel: 'Call log',
      subject: commSubject.trim(),
      message: commMsg.trim(),
      status: 'Sent',
    });
    setCommSubject('');
    setCommMsg('');
    setCommModalOpen(false);
  };

  return (
    <>
      <button type="button" className="back-button" onClick={closeStudentProfile}>
        <ArrowLeft size={16} /> Back to students
      </button>

      <div className="profile-heading">
        <div className="profile-person">
          <span className="avatar profile-avatar" style={{ background: student.color }}>
            {student.initials}
          </span>
          <div>
            <div className="eyebrow">Student profile · {student.id}</div>
            <h1>{student.name}</h1>
            <p>
              {student.program} <span className="separator">•</span> Active enrollment{' '}
              <span className="separator">•</span> {student.email}
            </p>
          </div>
        </div>
        <div className="profile-actions">
          <StatusPill status={student.status} />
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setEditStatus(student.status);
              setEditFocus(student.focus);
              setEditAtt(student.attendance !== null ? String(student.attendance) : '');
              setEditAcad(student.academic !== null ? String(student.academic) : '');
              setEditOpen(true);
            }}
          >
            <Pencil size={15} /> Edit profile
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setNoteModalOpen(true)}
          >
            <Pencil size={15} /> Add note
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => openInterventionModal(student.id, student.focus)}
          >
            <Plus size={15} /> Create intervention
          </button>
        </div>
      </div>

      <div className="profile-tabs">
        {TABS.map((item) => (
          <button
            type="button"
            className={tab === item ? 'active' : ''}
            onClick={() => setTab(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="profile-grid">
          <div className="profile-main">
            <section className="card">
              <div className="card-heading">
                <div>
                  <h2>Student snapshot</h2>
                  <p>Verified signals from available records.</p>
                </div>
                <span className="verified-badge">
                  <CheckCircle2 size={14} /> Updated today
                </span>
              </div>
              <div className="snapshot-grid">
                <div>
                  <span>Attendance</span>
                  <strong
                    className={
                      student.attendance !== null &&
                      student.attendance < settings.attendanceThreshold
                        ? 'text-danger'
                        : ''
                    }
                  >
                    {student.attendance !== null ? `${student.attendance}%` : 'N/A'}
                  </strong>
                  <small>Threshold: {settings.attendanceThreshold}%</small>
                </div>
                <div>
                  <span>Avg. assessment</span>
                  <strong>{student.academic}%</strong>
                  <small>Across {student.academicRecords.length} records</small>
                </div>
                <div>
                  <span>Course completion</span>
                  <strong>{completionPct}%</strong>
                  <small>
                    {completedModules} of {totalModules} modules completed
                  </small>
                </div>
                <div>
                  <span>Pending actions</span>
                  <strong>{student.nextActions.filter((a) => !a.completed).length}</strong>
                  <small>Next focus: {student.focus}</small>
                </div>
              </div>
            </section>

            <section className="card insight-card" style={{ marginTop: 15 }}>
              <div className="insight-heading">
                <span className="sparkle-icon">
                  <Sparkles size={17} />
                </span>
                <div>
                  <h2>AI student summary</h2>
                  <span>Google ADK + Gemini · Human review required</span>
                </div>
                <span className="simulated">{aiSummaryText ? 'Live AI' : 'On-demand'}</span>
              </div>
              {aiSummaryError && (
                <div className="sos-form-error" style={{ marginTop: 10 }}>
                  {aiSummaryError}
                </div>
              )}
              {aiSummaryText ? (
                <p style={{ whiteSpace: 'pre-line' }}>
                  {aiSummaryText.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '')}
                </p>
              ) : (
                <p>
                  {student.attendance === null
                    ? 'Attendance data is not yet recorded.'
                    : student.attendance < settings.attendanceThreshold
                    ? `Attendance (${student.attendance}%) is below the ${settings.attendanceThreshold}% threshold in available records.`
                    : `Attendance (${student.attendance}%) is currently above the ${settings.attendanceThreshold}% threshold.`}{' '}
                  Academic average is{' '}
                  {student.academic !== null ? `${student.academic}%` : 'unavailable'}. Recommended
                  focus: {student.focus}.
                </p>
              )}
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', paddingLeft: 38 }}>
                <button
                  type="button"
                  className="secondary-button small"
                  disabled={aiSummaryLoading || !student.uuid}
                  onClick={async () => {
                    if (!student.uuid) return;
                    setAiSummaryLoading(true);
                    setAiSummaryError('');
                    try {
                      const res = await getStudentRiskAnalysis(student.uuid);
                      setAiSummaryText(res.answer);
                    } catch (err) {
                      setAiSummaryError(
                        err instanceof Error ? err.message : 'Failed to generate AI summary'
                      );
                    } finally {
                      setAiSummaryLoading(false);
                    }
                  }}
                >
                  <Sparkles size={13} /> {aiSummaryLoading ? 'Generating...' : 'Generate AI Summary'}
                </button>
                <button
                  type="button"
                  className="secondary-button small"
                  disabled={aiSummaryLoading || !student.uuid}
                  onClick={async () => {
                    if (!student.uuid) return;
                    setAiSummaryLoading(true);
                    setAiSummaryError('');
                    try {
                      const res = await generateFollowUpPlan(student.uuid, student.focus);
                      setAiSummaryText(res.answer);
                    } catch (err) {
                      setAiSummaryError(
                        err instanceof Error ? err.message : 'Failed to generate follow-up plan'
                      );
                    } finally {
                      setAiSummaryLoading(false);
                    }
                  }}
                >
                  Generate Follow-up Plan
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setTab('Attendance')}
                >
                  View evidence <ArrowUpRight size={15} />
                </button>
              </div>
            </section>

            <section className="card" style={{ marginTop: 15 }}>
              <div className="card-heading">
                <div>
                  <h2>Evidence & coach notes</h2>
                  <p>Click an unverified badge to mark as verified.</p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setNoteModalOpen(true)}
                  aria-label="Add note"
                >
                  <MoreHorizontal size={17} />
                </button>
              </div>
              <div className="evidence-list">
                {student.attendanceObservations.map((obs) => (
                  <div key={obs.id}>
                    <span className="evidence-icon blue">
                      <FileImage size={15} />
                    </span>
                    <div>
                      <strong>
                        {obs.source} · Attendance {obs.attendance}%
                      </strong>
                      <small>Captured {obs.captured}</small>
                    </div>
                    <button
                      type="button"
                      className={`sos-badge-btn ${obs.verified ? 'verified' : 'unverified'}`}
                      onClick={() => verifyAttendanceObservation(student.id, obs.id)}
                    >
                      {obs.verified ? 'Verified' : 'Unverified · Click to verify'}
                    </button>
                  </div>
                ))}
                {student.notes.map((note) => (
                  <div key={note.id}>
                    <span className="evidence-icon orange">
                      <BookOpenCheck size={15} />
                    </span>
                    <div>
                      <strong>Coach note · {note.author}</strong>
                      <small>
                        {note.date} — {note.text}
                      </small>
                    </div>
                    <span className="verified">Recorded</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="profile-side">
            <section className="card">
              <div className="card-heading">
                <h2>Next best actions</h2>
                <span className="count-badge">
                  {student.nextActions.filter((a) => !a.completed).length}
                </span>
              </div>
              <div className="action-list">
                {student.nextActions.map((act) => (
                  <div
                    key={act.id}
                    className="sos-clickable-row"
                    onClick={() => toggleNextAction(student.id, act.id)}
                  >
                    <span
                      className={`action-check ${act.completed ? 'done' : ''}`}
                      style={
                        act.completed
                          ? { background: '#16a34a' }
                          : { background: '#e2e8f0', color: '#475569' }
                      }
                    >
                      <Check />
                    </span>
                    <div style={{ opacity: act.completed ? 0.55 : 1 }}>
                      <strong
                        style={{
                          textDecoration: act.completed ? 'line-through' : 'none',
                        }}
                      >
                        {act.title}
                      </strong>
                      <small>{act.detail}</small>
                    </div>
                    <ChevronDown size={16} />
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="secondary-button full-width"
                onClick={() => setActionModalOpen(true)}
              >
                <Plus size={15} /> Add action
              </button>
            </section>

            <section className="card contact-card">
              <div className="card-heading">
                <h2>Last interaction</h2>
                <span className="muted-label">{student.lastInteraction}</span>
              </div>
              <div className="contact-row">
                <span className="activity-icon navy">
                  <MessageSquare size={15} />
                </span>
                <div>
                  <strong>{studentComms[0]?.subject || 'Coach check-in'}</strong>
                  <small>
                    {studentComms[0]?.message.slice(0, 60) ||
                      'Discussed upcoming assessments and weekly rhythm'}
                  </small>
                </div>
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => setTab('Communication')}
              >
                View communication history <ArrowUpRight size={14} />
              </button>
            </section>
          </aside>
        </div>
      )}

      {tab === 'Attendance' && (
        <div className="profile-grid">
          <section className="card profile-main">
            <div className="card-heading">
              <div>
                <h2>Attendance overview</h2>
                <p>Source snapshots are preserved when figures differ.</p>
              </div>
              <button
                type="button"
                className="secondary-button small"
                onClick={() => setAttModalOpen(true)}
              >
                <Plus size={14} /> Add observation
              </button>
            </div>
            <div className="attendance-big">
              <strong>{student.attendance}%</strong>
              <span>Overall attendance</span>
              <div className="progress">
                <span style={{ width: `${student.attendance}%` }} />
              </div>
            </div>
            <div className="mini-table">
              <div className="mini-row header">
                <span>Source page</span>
                <span>Attendance</span>
                <span>Captured</span>
                <span>Status</span>
              </div>
              {student.attendanceObservations.map((obs) => (
                <div className="mini-row" key={obs.id}>
                  <span>{obs.source}</span>
                  <strong>{obs.attendance}%</strong>
                  <span>{obs.captured}</span>
                  <button
                    type="button"
                    className={`sos-badge-btn ${obs.verified ? 'verified' : 'unverified'}`}
                    onClick={() => verifyAttendanceObservation(student.id, obs.id)}
                  >
                    {obs.verified ? 'Verified' : 'Unverified'}
                  </button>
                </div>
              ))}
            </div>
          </section>
          <section className="card chart-card">
            <div className="card-heading">
              <div>
                <h2>Attendance trend</h2>
                <p>Available weekly observations</p>
              </div>
            </div>
            <AttendanceChart />
          </section>
        </div>
      )}

      {tab === 'Academics' && (
        <div className="profile-grid">
          <section className="card profile-main">
            <div className="card-heading">
              <div>
                <h2>Academic performance</h2>
                <p>Assessment records by course.</p>
              </div>
              <button
                type="button"
                className="select-button"
                onClick={() =>
                  setAcadFilter((prev) =>
                    prev === 'All' ? 'Assessment' : prev === 'Assessment' ? 'Assignment' : 'All'
                  )
                }
              >
                {acadFilter === 'All' ? 'All records' : `${acadFilter}s`}{' '}
                <ChevronDown size={14} />
              </button>
            </div>
            <div className="academic-list">
              {student.academicRecords
                .filter((r) => acadFilter === 'All' || r.kind === acadFilter)
                .map((rec) => (
                  <div className="academic-row" key={rec.id}>
                    <div>
                      <strong>{rec.course}</strong>
                      <small>
                        {rec.kind} · {rec.date}
                      </small>
                    </div>
                    <div className="score-bar">
                      <span style={{ width: `${rec.score}%` }} />
                    </div>
                    <strong>{rec.score}%</strong>
                  </div>
                ))}
            </div>
          </section>
          <section className="card">
            <div className="card-heading">
              <div>
                <h2>Coach focus</h2>
                <p>Suggested conversation starter.</p>
              </div>
            </div>
            <div className="focus-note">
              <AlertTriangle size={18} />
              <p>
                Ask what support would make the next assessment feel more manageable. Do not infer a
                personal cause from the score alone.
              </p>
            </div>
          </section>
        </div>
      )}

      {tab === 'Curriculum' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Curriculum progress</h2>
              <p>Click +1 module to update completion status.</p>
            </div>
          </div>
          <div className="curriculum-list">
            {student.curriculum.map((mod) => {
              const pct = mod.total > 0 ? Math.round((mod.completed / mod.total) * 100) : 0;
              return (
                <div className="curriculum-row" key={mod.id}>
                  <div className="course-icon">
                    <BookOpenCheck size={16} />
                  </div>
                  <div>
                    <strong>{mod.title}</strong>
                    <small>
                      {mod.completed} of {mod.total} modules completed
                    </small>
                  </div>
                  <div className="course-progress">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <strong>{pct}%</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                    <span
                      className={`course-status ${mod.status.toLowerCase().replace(' ', '-')}`}
                    >
                      {mod.status}
                    </span>
                    {mod.completed < mod.total && (
                      <button
                        type="button"
                        className="secondary-button small"
                        onClick={() => advanceCurriculumModule(student.id, mod.id)}
                      >
                        +1
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'Engagement' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Verified engagement</h2>
              <p>Only recorded observations are shown here.</p>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => setEngModalOpen(true)}
            >
              <Plus size={15} /> Add observation
            </button>
          </div>
          <div className="mini-table">
            <div className="mini-row header">
              <span>Record type</span>
              <span>Description</span>
              <span>Recorded date</span>
              <span>Verification</span>
            </div>
            {studentEngagement.length === 0 ? (
              <div style={{ padding: '18px 0', color: '#94a3b8', fontSize: 11 }}>
                No engagement records logged for {student.name} yet.
              </div>
            ) : (
              studentEngagement.map((item) => (
                <div className="mini-row" key={item.id}>
                  <span>{item.type}</span>
                  <span>{item.description}</span>
                  <span>{item.date}</span>
                  <span className={item.verified ? 'verified' : 'unverified'}>
                    {item.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {tab === 'Communication' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Communication history</h2>
              <p>Student and parent conversations for this profile.</p>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => setCommModalOpen(true)}
            >
              <Plus size={15} /> Add interaction
            </button>
          </div>
          <div className="timeline">
            {studentComms.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: 11 }}>No communication logged yet.</p>
            ) : (
              studentComms.map((comm) => (
                <div key={comm.id}>
                  <span
                    className={`timeline-dot ${comm.channel === 'Email' ? 'green' : 'blue'}`}
                  />
                  <div>
                    <strong>
                      {comm.channel} · {comm.recipient} — {comm.subject}
                    </strong>
                    <p>{comm.message}</p>
                    <small>
                      {comm.date} · {comm.author}
                    </small>
                  </div>
                  {comm.followUpDate && (
                    <span className="followup">Follow-up {comm.followUpDate}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {tab === 'Support' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Student support cases</h2>
              <p>Confidential cases for {student.name}.</p>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                closeStudentProfile();
                changeView('support');
              }}
            >
              <HeartHandshake size={15} /> Open Support Workspace
            </button>
          </div>
          <div className="mini-table">
            <div className="mini-row header">
              <span>Case ID</span>
              <span>Title</span>
              <span>Category</span>
              <span>Status</span>
            </div>
            {studentSupport.length === 0 ? (
              <div style={{ padding: '18px 0', color: '#94a3b8', fontSize: 11 }}>
                No support cases recorded for {student.name}.
              </div>
            ) : (
              studentSupport.map((c) => (
                <div className="mini-row" key={c.id}>
                  <strong>{c.id}</strong>
                  <span>{c.title}</span>
                  <span>{c.category}</span>
                  <span className={c.status === 'Resolved' ? 'verified' : 'unverified'}>
                    {c.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {tab === 'Career' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Career & placement readiness</h2>
              <p>Skills, resume status, and placement milestones.</p>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                closeStudentProfile();
                changeView('career');
              }}
            >
              <Briefcase size={15} /> Open Career Workspace
            </button>
          </div>
          {studentCareer ? (
            <div className="snapshot-grid" style={{ marginTop: 16 }}>
              <div>
                <span>Target role</span>
                <strong style={{ fontSize: 15 }}>{studentCareer.targetRole}</strong>
                <small>{studentCareer.program}</small>
              </div>
              <div>
                <span>Resume status</span>
                <strong style={{ fontSize: 15 }}>{studentCareer.resumeStatus}</strong>
                <small>Updated {studentCareer.updatedAt}</small>
              </div>
              <div>
                <span>Mock interviews</span>
                <strong>{studentCareer.mockInterviews}</strong>
                <small>Coding: {studentCareer.codingProgress}%</small>
              </div>
              <div>
                <span>Placement status</span>
                <strong style={{ fontSize: 15 }}>{studentCareer.placementStatus}</strong>
                <small>{studentCareer.nextMilestone}</small>
              </div>
            </div>
          ) : (
            <div style={{ padding: '18px 0', color: '#94a3b8', fontSize: 11 }}>
              No career record initialized yet. Visit Career & Placement to add one.
            </div>
          )}
        </section>
      )}

      <Modal
        open={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title={`Add coach note · ${student.name}`}
      >
        <form className="sos-form" onSubmit={handleAddNote}>
          <label>
            Observation / note *
            <textarea
              rows={4}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a factual coach observation..."
              required
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setNoteModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save note
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={actionModalOpen}
        onClose={() => setActionModalOpen(false)}
        title="Add next best action"
      >
        <form className="sos-form" onSubmit={handleAddAction}>
          <label>
            Action title *
            <input
              value={actionTitle}
              onChange={(e) => setActionTitle(e.target.value)}
              placeholder="e.g., Review SQL assignment"
              required
            />
          </label>
          <label>
            Details
            <input
              value={actionDetail}
              onChange={(e) => setActionDetail(e.target.value)}
              placeholder="Optional helper context"
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setActionModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Add action
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={attModalOpen}
        onClose={() => setAttModalOpen(false)}
        title="Add attendance observation"
      >
        <form className="sos-form" onSubmit={handleAddAttendance}>
          <label>
            Source
            <select value={attSource} onChange={(e) => setAttSource(e.target.value)}>
              <option>SPI screenshot</option>
              <option>Home snapshot</option>
              <option>Live session log</option>
            </select>
          </label>
          <label>
            Attendance (%) *
            <input
              type="number"
              min={0}
              max={100}
              value={attVal}
              onChange={(e) => setAttVal(e.target.value)}
              required
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setAttModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save observation
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={engModalOpen}
        onClose={() => setEngModalOpen(false)}
        title="Log engagement observation"
      >
        <form className="sos-form" onSubmit={handleAddEngagement}>
          <label>
            Record type
            <select
              value={engType}
              onChange={(e) => setEngType(e.target.value as typeof engType)}
            >
              <option>Live class participation</option>
              <option>GRIT progress</option>
              <option>Coach observation</option>
            </select>
          </label>
          <label>
            Description *
            <textarea
              rows={3}
              value={engDesc}
              onChange={(e) => setEngDesc(e.target.value)}
              placeholder="Describe what was observed..."
              required
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setEngModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save observation
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={commModalOpen}
        onClose={() => setCommModalOpen(false)}
        title={`Log interaction · ${student.name}`}
      >
        <form className="sos-form" onSubmit={handleAddComm}>
          <label>
            Subject *
            <input
              value={commSubject}
              onChange={(e) => setCommSubject(e.target.value)}
              placeholder="e.g., Mid-week check-in call"
              required
            />
          </label>
          <label>
            Summary *
            <textarea
              rows={3}
              value={commMsg}
              onChange={(e) => setCommMsg(e.target.value)}
              placeholder="Notes from the interaction..."
              required
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setCommModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save interaction
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit student · ${student.name}`}
        subtitle={`Updates ${student.id} in Supabase`}
      >
        <form
          className="sos-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setEditSaving(true);
            try {
              await updateStudentRecord(student.id, {
                status: editStatus,
                focus_area: editFocus.trim() || null,
                attendance_pct: editAtt.trim() === '' ? null : Number(editAtt),
                academic_pct: editAcad.trim() === '' ? null : Number(editAcad),
              });
              setEditOpen(false);
            } finally {
              setEditSaving(false);
            }
          }}
        >
          <div className="sos-form-grid">
            <label>
              Status
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as typeof editStatus)}
              >
                <option value="On track">On track</option>
                <option value="Improving">Improving</option>
                <option value="Needs attention">Needs attention</option>
                <option value="Critical">Critical</option>
              </select>
            </label>
            <label>
              Focus area
              <input value={editFocus} onChange={(e) => setEditFocus(e.target.value)} />
            </label>
          </div>
          <div className="sos-form-grid">
            <label>
              Attendance (%)
              <input
                type="number"
                min={0}
                max={100}
                value={editAtt}
                onChange={(e) => setEditAtt(e.target.value)}
              />
            </label>
            <label>
              Academic (%)
              <input
                type="number"
                min={0}
                max={100}
                value={editAcad}
                onChange={(e) => setEditAcad(e.target.value)}
              />
            </label>
          </div>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setEditOpen(false)}
              disabled={editSaving}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={editSaving}>
              {editSaving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
