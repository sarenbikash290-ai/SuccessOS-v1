'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Filter,
  MoreHorizontal,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PROGRAMS } from '@/lib/mock-data';
import { Student } from '@/lib/types';
import { MetricCard, Modal, PageHeader, StatusPill } from './SharedUI';

export function AnalyticsView() {
  const {
    students,
    settings,
    updateSettings,
    openStudentProfile,
    addAttendanceObservation,
    addAcademicRecord,
  } = useSuccessOS();

  const [programFilter, setProgramFilter] = useState<string>('All programs');
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'academics'>('overview');
  const [focusedStudent, setFocusedStudent] = useState<Student | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [thresholdInput, setThresholdInput] = useState(String(settings.attendanceThreshold));

  const [attModalOpen, setAttModalOpen] = useState(false);
  const [attStudentId, setAttStudentId] = useState('');
  const [attSource, setAttSource] = useState('SPI screenshot');
  const [attPct, setAttPct] = useState('80');
  const [attSaving, setAttSaving] = useState(false);

  const [acadModalOpen, setAcadModalOpen] = useState(false);
  const [acadStudentId, setAcadStudentId] = useState('');
  const [acadCourse, setAcadCourse] = useState('');
  const [acadType, setAcadType] = useState<'Assessment' | 'Assignment'>('Assessment');
  const [acadScore, setAcadScore] = useState('75');
  const [acadSaving, setAcadSaving] = useState(false);

  const filteredStudents = useMemo(() => {
    if (programFilter === 'All programs') return students;
    return students.filter((s) => s.program === programFilter);
  }, [students, programFilter]);

  const metrics = useMemo(() => {
    const count = filteredStudents.length;
    const attList = filteredStudents.filter((s) => s.attendance !== null);
    const avgAtt =
      attList.length > 0
        ? (attList.reduce((sum, s) => sum + (s.attendance ?? 0), 0) / attList.length).toFixed(1)
        : '0.0';
    const belowThreshold = filteredStudents.filter(
      (s) => s.attendance !== null && s.attendance < settings.attendanceThreshold
    ).length;
    const declining = filteredStudents.filter(
      (s) => s.academic !== null && s.academic < settings.academicThreshold
    ).length;
    const verifiedObs = filteredStudents.reduce(
      (sum, s) => sum + s.attendanceObservations.filter((o) => o.verified).length,
      0
    );
    const totalObs = filteredStudents.reduce(
      (sum, s) => sum + s.attendanceObservations.length,
      0
    );
    const reviewedPct = totalObs > 0 ? Math.round((verifiedObs / totalObs) * 100) : 100;
    return { count, avgAtt, belowThreshold, declining, reviewedPct };
  }, [filteredStudents, settings]);

  const programBreakdown = useMemo(() => {
    const tones = ['blue', 'green', 'orange', 'navy'];
    return PROGRAMS.map((prog, idx) => {
      const list = students.filter((s) => s.program === prog && s.attendance !== null);
      const avg =
        list.length > 0
          ? Math.round(list.reduce((sum, s) => sum + (s.attendance ?? 0), 0) / list.length)
          : 0;
      return { name: prog, value: avg, tone: tones[idx % tones.length] };
    });
  }, [students]);

  const cycleProgram = () => {
    const options = ['All programs', ...PROGRAMS];
    const idx = options.indexOf(programFilter);
    setProgramFilter(options[(idx + 1) % options.length]);
  };

  const saveThreshold = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(thresholdInput);
    if (Number.isNaN(num) || num < 0 || num > 100) return;
    updateSettings({ ...settings, attendanceThreshold: num });
    setConfigOpen(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Attendance & academics"
        description="Explore cohort signals without turning thresholds into automatic labels."
        action={
          <button
            type="button"
            className="filter-button"
            onClick={() => {
              setThresholdInput(String(settings.attendanceThreshold));
              setConfigOpen(true);
            }}
          >
            <Filter size={16} /> Configure view ({settings.attendanceThreshold}%)
          </button>
        }
      />

      <div className="metric-grid four">
        <MetricCard
          label="Average attendance"
          value={`${metrics.avgAtt}%`}
          helper={`${metrics.count} students`}
          icon={Calendar}
          tone="blue"
          trend="3.2%"
        />
        <MetricCard
          label={`Below ${settings.attendanceThreshold}%`}
          value={String(metrics.belowThreshold)}
          helper="Configurable view"
          icon={AlertTriangle}
          tone="orange"
        />
        <MetricCard
          label={`Academic < ${settings.academicThreshold}%`}
          value={String(metrics.declining)}
          helper="Needs review"
          icon={TrendingUp}
          tone="navy"
        />
        <MetricCard
          label="Records verified"
          value={`${metrics.reviewedPct}%`}
          helper="Across snapshots"
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      <div className="profile-tabs" style={{ marginBottom: 16 }}>
        <button
          type="button"
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          Correlation & Breakdown
        </button>
        <button
          type="button"
          className={activeTab === 'attendance' ? 'active' : ''}
          onClick={() => setActiveTab('attendance')}
        >
          Attendance Details
        </button>
        <button
          type="button"
          className={activeTab === 'academics' ? 'active' : ''}
          onClick={() => setActiveTab('academics')}
        >
          Academic Details
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="analytics-grid">
          <section className="card chart-card">
            <div className="card-heading">
              <div>
                <h2>Attendance versus academic performance</h2>
                <p>Click any student point to inspect details · Demonstration data</p>
              </div>
              <button type="button" className="select-button" onClick={cycleProgram}>
                {programFilter} <ChevronDown size={14} />
              </button>
            </div>
            <div className="scatter-placeholder">
              <div className="scatter-y">
                <span>100</span>
                <span>75</span>
                <span>50</span>
                <span>25</span>
                <span>0</span>
              </div>
              <div className="scatter-area">
                {filteredStudents.map((s) => {
                  const dotClass =
                    s.status === 'Critical' || s.status === 'Needs attention'
                      ? 'orange'
                      : s.status === 'On track'
                      ? 'green'
                      : '';
                  return (
                    <span
                      key={s.id}
                      role="button"
                      tabIndex={0}
                      title={`${s.name}: Attendance ${s.attendance}%, Academic ${s.academic}%`}
                      className={`${dotClass} sos-scatter-dot ${
                        focusedStudent?.id === s.id ? 'selected' : ''
                      }`}
                      style={{ left: `${s.attendance}%`, bottom: `${s.academic}%` }}
                      onClick={() => setFocusedStudent(s)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setFocusedStudent(s);
                      }}
                    />
                  );
                })}
                <div className="axis-x">
                  <span>0</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100</span>
                </div>
              </div>
            </div>

            {focusedStudent && (
              <div className="sos-inline-detail">
                <div className="student-cell">
                  <span className="avatar" style={{ background: focusedStudent.color }}>
                    {focusedStudent.initials}
                  </span>
                  <div>
                    <strong>
                      {focusedStudent.name} ({focusedStudent.id})
                    </strong>
                    <small>
                      {focusedStudent.program} · Attendance {focusedStudent.attendance}% · Academic{' '}
                      {focusedStudent.academic}%
                    </small>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <StatusPill status={focusedStudent.status} />
                  <button
                    type="button"
                    className="primary-button"
                    onClick={() => openStudentProfile(focusedStudent.id)}
                  >
                    Open profile <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-heading">
              <div>
                <h2>Program breakdown</h2>
                <p>Average attendance</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setProgramFilter('All programs')}
                aria-label="Reset program filter"
              >
                <MoreHorizontal size={17} />
              </button>
            </div>
            <div className="program-list">
              {programBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="sos-clickable-row-block"
                  onClick={() =>
                    setProgramFilter((prev) => (prev === item.name ? 'All programs' : item.name))
                  }
                >
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.value}%</span>
                  </div>
                  <div className="progress">
                    <span className={item.tone} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab !== 'overview' && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>
                {activeTab === 'attendance' ? 'Cohort attendance records' : 'Cohort academic scores'}
              </h2>
              <p>Click a student row to open their full profile.</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="secondary-button small"
                onClick={() => {
                  setAttStudentId(students[0]?.id || '');
                  setAttPct('80');
                  setAttModalOpen(true);
                }}
              >
                <Plus size={14} /> Add observation
              </button>
              <button
                type="button"
                className="secondary-button small"
                onClick={() => {
                  setAcadStudentId(students[0]?.id || '');
                  setAcadCourse('');
                  setAcadScore('75');
                  setAcadModalOpen(true);
                }}
              >
                <Plus size={14} /> Add academic record
              </button>
              <button type="button" className="select-button" onClick={cycleProgram}>
                {programFilter} <ChevronDown size={14} />
              </button>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Program</th>
                  <th>{activeTab === 'attendance' ? 'Attendance' : 'Academic avg'}</th>
                  <th>Observations</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id} onClick={() => openStudentProfile(s.id)}>
                    <td>
                      <div className="student-cell">
                        <span className="avatar" style={{ background: s.color }}>
                          {s.initials}
                        </span>
                        <div>
                          <strong>{s.name}</strong>
                          <small>{s.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{s.program}</td>
                    <td>
                      <strong
                        className={
                          activeTab === 'attendance' &&
                          s.attendance !== null &&
                          s.attendance < settings.attendanceThreshold
                            ? 'text-danger'
                            : ''
                        }
                      >
                        {activeTab === 'attendance'
                          ? s.attendance !== null
                            ? `${s.attendance}%`
                            : 'N/A'
                          : s.academic !== null
                          ? `${s.academic}%`
                          : 'N/A'}
                      </strong>
                    </td>
                    <td>
                      {activeTab === 'attendance'
                        ? `${s.attendanceObservations.length} snapshot(s)`
                        : `${s.academicRecords.length} assessment(s)`}
                    </td>
                    <td>
                      <StatusPill status={s.status} />
                    </td>
                    <td>
                      <ArrowUpRight size={15} color="#2563eb" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Configure analytics threshold"
        subtitle="Adjust the demonstration threshold for highlighting attendance signals."
      >
        <form className="sos-form" onSubmit={saveThreshold}>
          <label>
            Attendance alert threshold (%)
            <input
              type="number"
              min={0}
              max={100}
              value={thresholdInput}
              onChange={(e) => setThresholdInput(e.target.value)}
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setConfigOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Apply threshold
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        open={attModalOpen}
        onClose={() => setAttModalOpen(false)}
        title="Add attendance observation"
        subtitle="Saves to attendance_observations in Supabase without altering overall student %."
      >
        <form
          className="sos-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const pct = Number(attPct);
            if (!attStudentId || Number.isNaN(pct) || pct < 0 || pct > 100) return;
            setAttSaving(true);
            try {
              await addAttendanceObservation(attStudentId, attSource, pct);
              setAttModalOpen(false);
            } finally {
              setAttSaving(false);
            }
          }}
        >
          <label>
            Student
            <select value={attStudentId} onChange={(e) => setAttStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.name}
                </option>
              ))}
            </select>
          </label>
          <div className="sos-form-grid">
            <label>
              Source page
              <select value={attSource} onChange={(e) => setAttSource(e.target.value)}>
                <option>SPI screenshot</option>
                <option>Home snapshot</option>
                <option>Live session log</option>
              </select>
            </label>
            <label>
              Observed attendance (%)
              <input
                type="number"
                min={0}
                max={100}
                value={attPct}
                onChange={(e) => setAttPct(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setAttModalOpen(false)}
              disabled={attSaving}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={attSaving}>
              {attSaving ? 'Saving...' : 'Save observation'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={acadModalOpen}
        onClose={() => setAcadModalOpen(false)}
        title="Add academic record"
        subtitle="Saves to academic_records in Supabase."
      >
        <form
          className="sos-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const score = Number(acadScore);
            if (!acadStudentId || !acadCourse.trim() || Number.isNaN(score) || score < 0 || score > 100) return;
            setAcadSaving(true);
            try {
              await addAcademicRecord(acadStudentId, acadCourse.trim(), acadType, score);
              setAcadModalOpen(false);
            } finally {
              setAcadSaving(false);
            }
          }}
        >
          <label>
            Student
            <select value={acadStudentId} onChange={(e) => setAcadStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} · {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Course name *
            <input
              value={acadCourse}
              onChange={(e) => setAcadCourse(e.target.value)}
              placeholder="e.g., Data Structures"
              required
            />
          </label>
          <div className="sos-form-grid">
            <label>
              Record type
              <select
                value={acadType}
                onChange={(e) => setAcadType(e.target.value as 'Assessment' | 'Assignment')}
              >
                <option value="Assessment">Assessment</option>
                <option value="Assignment">Assignment</option>
              </select>
            </label>
            <label>
              Score (%)
              <input
                type="number"
                min={0}
                max={100}
                value={acadScore}
                onChange={(e) => setAcadScore(e.target.value)}
                required
              />
            </label>
          </div>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setAcadModalOpen(false)}
              disabled={acadSaving}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={acadSaving}>
              {acadSaving ? 'Saving...' : 'Save record'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
