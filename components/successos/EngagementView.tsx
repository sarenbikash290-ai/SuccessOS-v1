'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { EngagementRecordType } from '@/lib/types';
import { EmptyState, MetricCard, Modal, PageHeader } from './SharedUI';

export function EngagementView() {
  const {
    students,
    engagementRecords,
    addEngagementRecord,
    toggleEngagementVerification,
    openStudentProfile,
  } = useSuccessOS();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [verifyFilter, setVerifyFilter] = useState<'All' | 'Verified' | 'Pending'>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [recordType, setRecordType] = useState<EngagementRecordType>('Live class participation');
  const [severity, setSeverity] = useState<'Positive' | 'Neutral' | 'Flagged'>('Positive');
  const [description, setDescription] = useState('');
  const [verified, setVerified] = useState(true);
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return engagementRecords.filter((rec) => {
      const matchQ =
        !q ||
        `${rec.studentName} ${rec.studentId} ${rec.description} ${rec.type}`
          .toLowerCase()
          .includes(q);
      const matchType = typeFilter === 'All types' || rec.type === typeFilter;
      const matchVerify =
        verifyFilter === 'All' ||
        (verifyFilter === 'Verified' ? rec.verified : !rec.verified);
      return matchQ && matchType && matchVerify;
    });
  }, [engagementRecords, query, typeFilter, verifyFilter]);

  const verifiedCount = engagementRecords.filter((r) => r.verified).length;
  const flaggedCount = engagementRecords.filter((r) => r.severity === 'Flagged').length;
  const positiveCount = engagementRecords.filter((r) => r.severity === 'Positive').length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === studentId);
    if (!student) {
      setError('Please select a student.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter an observation description.');
      return;
    }
    addEngagementRecord({
      studentId: student.id,
      studentName: student.name,
      type: recordType,
      description: description.trim(),
      date: 'Today',
      verified,
      severity,
    });
    setDescription('');
    setError('');
    setModalOpen(false);
  };

  return (
    <>
      <PageHeader
        eyebrow="Student success"
        title="Engagement & discipline"
        description="Track verified participation and coach observations without making assumptions."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setStudentId(students[0]?.id || '');
              setError('');
              setModalOpen(true);
            }}
          >
            <Plus size={16} /> Log observation
          </button>
        }
      />

      <div className="metric-grid four">
        <MetricCard
          label="Total observations"
          value={String(engagementRecords.length)}
          helper="Recorded signals"
          icon={ShieldCheck}
          tone="blue"
        />
        <MetricCard
          label="Verified records"
          value={String(verifiedCount)}
          helper="Coach confirmed"
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          label="Positive milestones"
          value={String(positiveCount)}
          helper="GRIT & participation"
          icon={ClipboardCheck}
          tone="mint"
        />
        <MetricCard
          label="Flagged items"
          value={String(flaggedCount)}
          helper="Needs follow-up"
          icon={AlertTriangle}
          tone="orange"
        />
      </div>

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student or observation..."
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option>All types</option>
          <option>Live class participation</option>
          <option>GRIT progress</option>
          <option>Coach observation</option>
          <option>Discipline / Conduct</option>
        </select>
        <select
          value={verifyFilter}
          onChange={(e) => setVerifyFilter(e.target.value as typeof verifyFilter)}
        >
          <option value="All">All statuses</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending review</option>
        </select>
        <span className="result-count">{filtered.length} records</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No matching engagement records"
          description="Log a new observation or clear your filters."
          action={
            <button
              type="button"
              className="primary-button"
              onClick={() => setModalOpen(true)}
            >
              <Plus size={15} /> Log observation
            </button>
          }
        />
      ) : (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Verified engagement & conduct log</h2>
              <p>Click a verification badge to toggle verification status.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Record type</th>
                  <th>Observation</th>
                  <th>Signal</th>
                  <th>Date</th>
                  <th>Verification</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => (
                  <tr key={rec.id} onClick={() => openStudentProfile(rec.studentId)}>
                    <td>
                      <div className="student-cell">
                        <span className="avatar small-avatar">
                          {rec.studentName
                            .split(' ')
                            .map((p) => p[0])
                            .join('')}
                        </span>
                        <div>
                          <strong>{rec.studentName}</strong>
                          <small>{rec.studentId}</small>
                        </div>
                      </div>
                    </td>
                    <td>{rec.type}</td>
                    <td style={{ whiteSpace: 'normal', maxWidth: 320 }}>{rec.description}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          rec.severity === 'Flagged'
                            ? 'status-critical'
                            : rec.severity === 'Positive'
                            ? 'status-success'
                            : 'status-improving'
                        }`}
                      >
                        <span className="status-dot" />
                        {rec.severity}
                      </span>
                    </td>
                    <td>{rec.date}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className={`sos-badge-btn ${rec.verified ? 'verified' : 'unverified'}`}
                        onClick={() => toggleEngagementVerification(rec.id)}
                      >
                        <Check size={11} />
                        {rec.verified ? 'Verified' : 'Verify'}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log engagement or discipline observation"
        subtitle="Record a verified participation note or conduct observation."
      >
        <form className="sos-form" onSubmit={handleSubmit}>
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
              Record type
              <select
                value={recordType}
                onChange={(e) => setRecordType(e.target.value as EngagementRecordType)}
              >
                <option>Live class participation</option>
                <option>GRIT progress</option>
                <option>Coach observation</option>
                <option>Discipline / Conduct</option>
              </select>
            </label>
          </div>
          <div className="sos-form-grid">
            <label>
              Signal tone
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as typeof severity)}
              >
                <option value="Positive">Positive</option>
                <option value="Neutral">Neutral</option>
                <option value="Flagged">Flagged</option>
              </select>
            </label>
            <label>
              Verification status
              <select
                value={verified ? 'yes' : 'no'}
                onChange={(e) => setVerified(e.target.value === 'yes')}
              >
                <option value="yes">Verified by coach</option>
                <option value="no">Pending verification</option>
              </select>
            </label>
          </div>
          <label>
            Observation details *
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Factual description of participation, GRIT milestone, or conduct..."
            />
          </label>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="primary-button">
              Save observation
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
