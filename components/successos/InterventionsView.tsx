'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import { Check, ChevronDown, Eye, Plus } from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { Intervention, InterventionStatus, Priority } from '@/lib/types';
import { EmptyState, Modal, PageHeader } from './SharedUI';

export function InterventionsView() {
  const {
    interventions,
    openInterventionModal,
    updateIntervention,
    openStudentProfile,
  } = useSuccessOS();

  const [statusFilter, setStatusFilter] = useState<'All statuses' | InterventionStatus>(
    'All statuses'
  );
  const [selected, setSelected] = useState<Intervention | null>(null);
  const [editStatus, setEditStatus] = useState<InterventionStatus>('Pending approval');
  const [editPriority, setEditPriority] = useState<Priority>('Medium');
  const [editDue, setEditDue] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const filtered = useMemo(() => {
    if (statusFilter === 'All statuses') return interventions;
    return interventions.filter((i) => i.status === statusFilter);
  }, [interventions, statusFilter]);

  const openCount = interventions.filter((i) => i.status !== 'Completed').length;
  const pendingCount = interventions.filter((i) => i.status === 'Pending approval').length;
  const inProgressCount = interventions.filter(
    (i) => i.status === 'Approved' || i.status === 'In progress'
  ).length;
  const completedCount = interventions.filter((i) => i.status === 'Completed').length;

  const cycleFilter = () => {
    const opts: (typeof statusFilter)[] = [
      'All statuses',
      'Pending approval',
      'Approved',
      'In progress',
      'Completed',
    ];
    setStatusFilter(opts[(opts.indexOf(statusFilter) + 1) % opts.length]);
  };

  const openDetail = (item: Intervention) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditPriority(item.priority);
    setEditDue(item.dueDate);
    setEditNotes(item.notes || '');
  };

  const handleSaveDetail = (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    updateIntervention(selected.id, {
      status: editStatus,
      priority: editPriority,
      dueDate: editDue,
      notes: editNotes,
    });
    setSelected(null);
  };

  const quickAdvance = (item: Intervention) => {
    const next: InterventionStatus =
      item.status === 'Pending approval'
        ? 'Approved'
        : item.status === 'Approved'
        ? 'In progress'
        : 'Completed';
    updateIntervention(item.id, { status: next });
  };

  return (
    <>
      <PageHeader
        eyebrow="Operations"
        title="Interventions"
        description="Turn recommendations into accountable, coach-owned next steps."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => openInterventionModal()}
          >
            <Plus size={16} /> Create intervention
          </button>
        }
      />

      <div className="intervention-summary">
        <div>
          <span>Open interventions</span>
          <strong>{openCount}</strong>
          <small>Across cohort</small>
        </div>
        <div>
          <span>Pending approval</span>
          <strong>{pendingCount}</strong>
          <small>Require your review</small>
        </div>
        <div>
          <span>Active / In progress</span>
          <strong>{inProgressCount}</strong>
          <small>Coach-owned</small>
        </div>
        <div>
          <span>Completed</span>
          <strong>{completedCount}</strong>
          <small>Closed with outcome</small>
        </div>
      </div>

      <section className="card" style={{ padding: 18 }}>
        <div className="card-heading">
          <div>
            <h2>Intervention queue</h2>
            <p>Click a row to view/edit details, or click the check icon to advance status.</p>
          </div>
          <div className="table-tools">
            <button type="button" className="select-button" onClick={cycleFilter}>
              {statusFilter} <ChevronDown size={14} />
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Check}
            title="No interventions in this status"
            description="Create a new intervention or switch the status filter."
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Intervention</th>
                  <th>Reason</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due date</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} onClick={() => openDetail(item)}>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        openStudentProfile(item.studentId);
                      }}
                    >
                      <div className="student-cell">
                        <span className="avatar small-avatar">
                          {item.studentName
                            .split(' ')
                            .map((part) => part[0])
                            .join('')}
                        </span>
                        <div>
                          <strong style={{ color: '#2563eb' }}>{item.studentName}</strong>
                          <small>{item.studentId}</small>
                        </div>
                      </div>
                    </td>
                    <td>{item.type}</td>
                    <td style={{ whiteSpace: 'normal', maxWidth: 260 }}>{item.reason}</td>
                    <td>
                      <span className={`priority ${item.priority.toLowerCase()}`}>
                        <span />
                        {item.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`intervention-status ${item.status
                          .toLowerCase()
                          .replace(' ', '-')}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>{item.dueDate}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => openDetail(item)}
                          aria-label="View intervention details"
                        >
                          <Eye size={15} />
                        </button>
                        {item.status !== 'Completed' && (
                          <button
                            type="button"
                            className="icon-button"
                            onClick={() => quickAdvance(item)}
                            aria-label="Advance intervention status"
                          >
                            <Check size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.id} · ${selected.type}` : 'Intervention details'}
        subtitle={selected ? `${selected.studentName} (${selected.studentId})` : ''}
      >
        {selected && (
          <form className="sos-form" onSubmit={handleSaveDetail}>
            <div className="sos-preview-box" style={{ marginTop: 0 }}>
              <div className="sos-preview-body">
                <strong>Signal / Reason:</strong> {selected.reason}
              </div>
            </div>
            <div className="sos-form-grid three">
              <label>
                Status
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as InterventionStatus)}
                >
                  <option value="Pending approval">Pending approval</option>
                  <option value="Approved">Approved</option>
                  <option value="In progress">In progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
              <label>
                Priority
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as Priority)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </label>
              <label>
                Due date
                <input value={editDue} onChange={(e) => setEditDue(e.target.value)} />
              </label>
            </div>
            <label>
              Coach notes
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add follow-up outcome or context..."
              />
            </label>
            <div className="sos-modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setSelected(null)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                Save changes
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
