'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PROGRAMS } from '@/lib/mock-data';
import { CareerRecord, PlacementStatus } from '@/lib/types';
import { EmptyState, MetricCard, Modal, PageHeader } from './SharedUI';

export function CareerView() {
  const { students, careerRecords, updateCareerRecord, createCareerRecord, openStudentProfile } =
    useSuccessOS();

  const [query, setQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('All programs');
  const [statusFilter, setStatusFilter] = useState<'All' | PlacementStatus>('All');

  const [editing, setEditing] = useState<CareerRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [formStudentId, setFormStudentId] = useState(students[0]?.id || '');
  const [targetRole, setTargetRole] = useState('');
  const [resumeStatus, setResumeStatus] = useState<CareerRecord['resumeStatus']>('In review');
  const [codingProgress, setCodingProgress] = useState('70');
  const [mockInterviews, setMockInterviews] = useState('1');
  const [placementStatus, setPlacementStatus] = useState<PlacementStatus>('Preparing');
  const [nextMilestone, setNextMilestone] = useState('');
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return careerRecords.filter((r) => {
      const matchQ =
        !q ||
        `${r.studentName} ${r.studentId} ${r.targetRole} ${r.nextMilestone}`
          .toLowerCase()
          .includes(q);
      const matchProg = programFilter === 'All programs' || r.program === programFilter;
      const matchStatus = statusFilter === 'All' || r.placementStatus === statusFilter;
      return matchQ && matchProg && matchStatus;
    });
  }, [careerRecords, query, programFilter, statusFilter]);

  const resumeApproved = careerRecords.filter((r) => r.resumeStatus === 'Approved').length;
  const interviewing = careerRecords.filter((r) => r.placementStatus === 'Interviewing').length;
  const placed = careerRecords.filter((r) => r.placementStatus === 'Placed').length;

  const openEdit = (rec: CareerRecord) => {
    setEditing(rec);
    setTargetRole(rec.targetRole);
    setResumeStatus(rec.resumeStatus);
    setCodingProgress(String(rec.codingProgress));
    setMockInterviews(String(rec.mockInterviews));
    setPlacementStatus(rec.placementStatus);
    setNextMilestone(rec.nextMilestone);
    setError('');
  };

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!targetRole.trim()) {
      setError('Target role is required.');
      return;
    }
    updateCareerRecord(editing.id, {
      targetRole: targetRole.trim(),
      resumeStatus,
      codingProgress: Math.min(100, Math.max(0, Number(codingProgress) || 0)),
      mockInterviews: Math.max(0, Number(mockInterviews) || 0),
      placementStatus,
      nextMilestone: nextMilestone.trim() || 'Continue interview prep',
    });
    setEditing(null);
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === formStudentId);
    if (!student) {
      setError('Please select a student.');
      return;
    }
    if (!targetRole.trim()) {
      setError('Target role is required.');
      return;
    }
    createCareerRecord({
      studentId: student.id,
      studentName: student.name,
      program: student.program,
      targetRole: targetRole.trim(),
      resumeStatus,
      codingProgress: Math.min(100, Math.max(0, Number(codingProgress) || 0)),
      mockInterviews: Math.max(0, Number(mockInterviews) || 0),
      placementStatus,
      nextMilestone: nextMilestone.trim() || 'Complete resume review',
    });
    setCreateOpen(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Student success"
        title="Career & placement"
        description="Track skills, resumes, mock interviews, and placement readiness."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setFormStudentId(students[0]?.id || '');
              setTargetRole('');
              setResumeStatus('In review');
              setCodingProgress('65');
              setMockInterviews('1');
              setPlacementStatus('Preparing');
              setNextMilestone('');
              setError('');
              setCreateOpen(true);
            }}
          >
            <Plus size={16} /> Add career record
          </button>
        }
      />

      <div className="metric-grid four">
        <MetricCard
          label="Tracked profiles"
          value={String(careerRecords.length)}
          helper="Active career plans"
          icon={Users}
          tone="blue"
        />
        <MetricCard
          label="Resumes approved"
          value={String(resumeApproved)}
          helper="Placement ready"
          icon={FileCheck2}
          tone="green"
        />
        <MetricCard
          label="Interviewing"
          value={String(interviewing)}
          helper="Partner rounds"
          icon={Briefcase}
          tone="orange"
        />
        <MetricCard
          label="Placed"
          value={String(placed)}
          helper="Offers accepted"
          icon={Award}
          tone="mint"
        />
      </div>

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student or target role..."
          />
        </div>
        <select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)}>
          <option>All programs</option>
          {PROGRAMS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
        >
          <option value="All">All placement statuses</option>
          <option value="Preparing">Preparing</option>
          <option value="Resume Ready">Resume Ready</option>
          <option value="Interviewing">Interviewing</option>
          <option value="Placed">Placed</option>
        </select>
        <span className="result-count">{filtered.length} records</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No career records match your filters"
          description="Add a career milestone or clear filters."
        />
      ) : (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Placement readiness tracker</h2>
              <p>Update placement status inline or click Edit for full milestone updates.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Target role</th>
                  <th>Resume</th>
                  <th>Practice</th>
                  <th>Mocks</th>
                  <th>Placement status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => (
                  <tr key={rec.id} onClick={() => openEdit(rec)}>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        openStudentProfile(rec.studentId);
                      }}
                    >
                      <strong style={{ color: '#2563eb' }}>{rec.studentName}</strong>
                      <small style={{ display: 'block' }}>
                        {rec.studentId} · {rec.program}
                      </small>
                    </td>
                    <td>
                      <strong>{rec.targetRole}</strong>
                      <small style={{ display: 'block', color: '#94a3b8' }}>
                        {rec.nextMilestone}
                      </small>
                    </td>
                    <td>
                      <span
                        className={
                          rec.resumeStatus === 'Approved' ? 'verified' : 'unverified'
                        }
                      >
                        <CheckCircle2 size={12} /> {rec.resumeStatus}
                      </span>
                    </td>
                    <td>{rec.codingProgress}%</td>
                    <td>{rec.mockInterviews}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        className="select-button"
                        value={rec.placementStatus}
                        onChange={(e) =>
                          updateCareerRecord(rec.id, {
                            placementStatus: e.target.value as PlacementStatus,
                          })
                        }
                      >
                        <option value="Preparing">Preparing</option>
                        <option value="Resume Ready">Resume Ready</option>
                        <option value="Interviewing">Interviewing</option>
                        <option value="Placed">Placed</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary-button small"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(rec);
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={Boolean(editing) || createOpen}
        onClose={() => {
          setEditing(null);
          setCreateOpen(false);
        }}
        title={editing ? `Update career milestone · ${editing.studentName}` : 'Add career record'}
      >
        <form className="sos-form" onSubmit={editing ? handleEditSubmit : handleCreateSubmit}>
          {error && <div className="sos-form-error">{error}</div>}
          {!editing && (
            <label>
              Student *
              <select value={formStudentId} onChange={(e) => setFormStudentId(e.target.value)}>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="sos-form-grid">
            <label>
              Target role *
              <input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Frontend Engineer"
              />
            </label>
            <label>
              Resume status
              <select
                value={resumeStatus}
                onChange={(e) => setResumeStatus(e.target.value as CareerRecord['resumeStatus'])}
              >
                <option value="Not started">Not started</option>
                <option value="In review">In review</option>
                <option value="Approved">Approved</option>
              </select>
            </label>
          </div>
          <div className="sos-form-grid three">
            <label>
              Practice progress (%)
              <input
                type="number"
                min={0}
                max={100}
                value={codingProgress}
                onChange={(e) => setCodingProgress(e.target.value)}
              />
            </label>
            <label>
              Mock interviews
              <input
                type="number"
                min={0}
                value={mockInterviews}
                onChange={(e) => setMockInterviews(e.target.value)}
              />
            </label>
            <label>
              Placement status
              <select
                value={placementStatus}
                onChange={(e) => setPlacementStatus(e.target.value as PlacementStatus)}
              >
                <option value="Preparing">Preparing</option>
                <option value="Resume Ready">Resume Ready</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Placed">Placed</option>
              </select>
            </label>
          </div>
          <label>
            Next milestone
            <input
              value={nextMilestone}
              onChange={(e) => setNextMilestone(e.target.value)}
              placeholder="e.g., Complete portfolio case study"
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setEditing(null);
                setCreateOpen(false);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {editing ? 'Save changes' : 'Add record'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
