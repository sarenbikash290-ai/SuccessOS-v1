'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  HeartHandshake,
  Lock,
  Plus,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { Priority, SupportCase, SupportCaseStatus, SupportCategory } from '@/lib/types';
import { EmptyState, MetricCard, Modal, PageHeader } from './SharedUI';

export function SupportView() {
  const { students, supportCases, createSupportCase, updateSupportCaseStatus, openStudentProfile } =
    useSuccessOS();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | SupportCaseStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SupportCategory>('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [category, setCategory] = useState<SupportCategory>('Academic stress');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [confidential, setConfidential] = useState(true);
  const [error, setError] = useState('');

  const [activeCase, setActiveCase] = useState<SupportCase | null>(null);
  const [nextStatus, setNextStatus] = useState<SupportCaseStatus>('In progress');
  const [updateNote, setUpdateNote] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supportCases.filter((c) => {
      const matchQ =
        !q ||
        `${c.id} ${c.studentName} ${c.title} ${c.category}`.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchCat = categoryFilter === 'All' || c.category === categoryFilter;
      return matchQ && matchStatus && matchCat;
    });
  }, [supportCases, query, statusFilter, categoryFilter]);

  const openCount = supportCases.filter((c) => c.status === 'Open').length;
  const inProgressCount = supportCases.filter((c) => c.status === 'In progress').length;
  const resolvedCount = supportCases.filter((c) => c.status === 'Resolved').length;
  const highCount = supportCases.filter((c) => c.priority === 'High' && c.status !== 'Resolved').length;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === studentId);
    if (!student) {
      setError('Please select a student.');
      return;
    }
    if (!title.trim() || !summary.trim()) {
      setError('Case title and summary are required.');
      return;
    }
    createSupportCase({
      studentId: student.id,
      studentName: student.name,
      category,
      title: title.trim(),
      summary: summary.trim(),
      priority,
      status: 'Open',
      confidential,
    });
    setTitle('');
    setSummary('');
    setError('');
    setCreateOpen(false);
  };

  const handleUpdate = (e: FormEvent) => {
    e.preventDefault();
    if (!activeCase) return;
    updateSupportCaseStatus(activeCase.id, nextStatus, updateNote.trim() || undefined);
    setUpdateNote('');
    setActiveCase(null);
  };

  return (
    <>
      <PageHeader
        eyebrow="Student success"
        title="Student support"
        description="Handle confidential, coach-recorded support cases with care."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setStudentId(students[0]?.id || '');
              setError('');
              setCreateOpen(true);
            }}
          >
            <Plus size={16} /> Create support case
          </button>
        }
      />

      <div className="metric-grid four">
        <MetricCard
          label="Open cases"
          value={String(openCount)}
          helper="Awaiting initial action"
          icon={HeartHandshake}
          tone="orange"
        />
        <MetricCard
          label="In progress"
          value={String(inProgressCount)}
          helper="Active support"
          icon={Clock3}
          tone="blue"
        />
        <MetricCard
          label="High priority"
          value={String(highCount)}
          helper="Needs prompt review"
          icon={ShieldAlert}
          tone="navy"
        />
        <MetricCard
          label="Resolved"
          value={String(resolvedCount)}
          helper="Closed with notes"
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by case ID, student, or title..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
        >
          <option value="All">All statuses</option>
          <option value="Open">Open</option>
          <option value="In progress">In progress</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
        >
          <option value="All">All categories</option>
          <option value="Academic stress">Academic stress</option>
          <option value="Attendance barrier">Attendance barrier</option>
          <option value="Financial">Financial</option>
          <option value="Personal / Health">Personal / Health</option>
          <option value="Technical">Technical</option>
        </select>
        <span className="result-count">{filtered.length} cases</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No support cases found"
          description="Create a new support case or adjust your filters."
          action={
            <button
              type="button"
              className="primary-button"
              onClick={() => setCreateOpen(true)}
            >
              <Plus size={15} /> Create support case
            </button>
          }
        />
      ) : (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Support cases</h2>
              <p>Click any case to update status or add resolution notes.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Student</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => {
                      setActiveCase(c);
                      setNextStatus(c.status);
                      setUpdateNote('');
                    }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {c.confidential && <Lock size={12} color="#64748b" />}
                        <div>
                          <strong>
                            {c.id} · {c.title}
                          </strong>
                          <small style={{ display: 'block', color: '#94a3b8' }}>
                            {c.summary.slice(0, 64)}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        openStudentProfile(c.studentId);
                      }}
                    >
                      <strong style={{ color: '#2563eb' }}>{c.studentName}</strong>
                      <small style={{ display: 'block' }}>{c.studentId}</small>
                    </td>
                    <td>{c.category}</td>
                    <td>
                      <span className={`priority ${c.priority.toLowerCase()}`}>
                        <span />
                        {c.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`intervention-status ${
                          c.status === 'Resolved'
                            ? 'completed'
                            : c.status === 'In progress'
                            ? 'in-progress'
                            : 'pending-approval'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td>{c.updatedAt}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary-button small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCase(c);
                          setNextStatus(c.status);
                          setUpdateNote('');
                        }}
                      >
                        Update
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
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create support case"
        subtitle="Keep sensitive student support records separate from general cohort metrics."
      >
        <form className="sos-form" onSubmit={handleCreate}>
          {error && <div className="sos-form-error">{error}</div>}
          <div className="sos-form-grid">
            <label>
              Student *
              <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportCategory)}
              >
                <option value="Academic stress">Academic stress</option>
                <option value="Attendance barrier">Attendance barrier</option>
                <option value="Financial">Financial</option>
                <option value="Personal / Health">Personal / Health</option>
                <option value="Technical">Technical</option>
              </select>
            </label>
          </div>
          <label>
            Case title *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Temporary lab schedule conflict"
            />
          </label>
          <div className="sos-form-grid">
            <label>
              Priority
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>
            <label>
              Visibility
              <select
                value={confidential ? 'yes' : 'no'}
                onChange={(e) => setConfidential(e.target.value === 'yes')}
              >
                <option value="yes">Confidential (Coach only)</option>
                <option value="no">Standard support team</option>
              </select>
            </label>
          </div>
          <label>
            Case summary *
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the support need and agreed next steps..."
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Create case
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(activeCase)}
        onClose={() => setActiveCase(null)}
        title={activeCase ? `${activeCase.id} · ${activeCase.title}` : 'Update support case'}
        subtitle={activeCase ? `${activeCase.studentName} · ${activeCase.category}` : ''}
      >
        {activeCase && (
          <form className="sos-form" onSubmit={handleUpdate}>
            <div className="sos-preview-box" style={{ marginTop: 0 }}>
              <div className="sos-preview-body" style={{ whiteSpace: 'pre-line' }}>
                {activeCase.summary}
              </div>
            </div>
            <label>
              Update status
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value as SupportCaseStatus)}
              >
                <option value="Open">Open</option>
                <option value="In progress">In progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </label>
            <label>
              Add progress / resolution note
              <textarea
                rows={3}
                value={updateNote}
                onChange={(e) => setUpdateNote(e.target.value)}
                placeholder="Optional note appended to case summary..."
              />
            </label>
            <div className="sos-modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setActiveCase(null)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                Save update
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
