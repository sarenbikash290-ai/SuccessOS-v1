'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PROGRAMS } from '@/lib/mock-data';
import { EngagementLevel, Priority, Status } from '@/lib/types';
import { Modal } from './SharedUI';

export function GlobalModals() {
  const {
    addStudentOpen,
    setAddStudentOpen,
    addStudent,
    openStudentProfile,
    showToast,
    interventionModal,
    closeInterventionModal,
    createIntervention,
    students,
  } = useSuccessOS();

  return (
    <>
      <AddStudentModal
        open={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        onCreated={(student) => {
          setAddStudentOpen(false);
          showToast(
            'success',
            `${student.name} (${student.id}) added to cohort`,
            'Open profile',
            () => openStudentProfile(student.id)
          );
        }}
        addStudent={addStudent}
      />
      <CreateInterventionModal
        open={interventionModal.open}
        defaultStudentId={interventionModal.studentId}
        defaultReason={interventionModal.defaultReason}
        students={students}
        onClose={closeInterventionModal}
        onCreate={(payload) => {
          createIntervention(payload);
          closeInterventionModal();
        }}
      />
    </>
  );
}

function AddStudentModal({
  open,
  onClose,
  onCreated,
  addStudent,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (student: Awaited<ReturnType<ReturnType<typeof useSuccessOS>['addStudent']>>) => void;
  addStudent: ReturnType<typeof useSuccessOS>['addStudent'];
}) {
  const [studentCode, setStudentCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [program, setProgram] = useState<string>(PROGRAMS[0]);
  const [attendance, setAttendance] = useState('82');
  const [academic, setAcademic] = useState('76');
  const [engagement, setEngagement] = useState<EngagementLevel>('Medium');
  const [status, setStatus] = useState<Status>('On track');
  const [focus, setFocus] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setStudentCode('');
      setName('');
      setEmail('');
      setProgram(PROGRAMS[0]);
      setAttendance('82');
      setAcademic('76');
      setEngagement('Medium');
      setStatus('On track');
      setFocus('');
      setError('');
      setSubmitting(false);
    }
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const attNum = attendance.trim() === '' ? null : Number(attendance);
    const acadNum = academic.trim() === '' ? null : Number(academic);

    if (!studentCode.trim()) {
      setError('Student code is required (e.g., STU-007).');
      return;
    }
    if (!name.trim()) {
      setError('Student full name is required.');
      return;
    }
    if (attNum !== null && (Number.isNaN(attNum) || attNum < 0 || attNum > 100)) {
      setError('Attendance must be a percentage between 0 and 100.');
      return;
    }
    if (acadNum !== null && (Number.isNaN(acadNum) || acadNum < 0 || acadNum > 100)) {
      setError('Academic score must be a percentage between 0 and 100.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await addStudent({
        student_code: studentCode.trim(),
        name,
        email,
        program,
        attendance: attNum,
        academic: acadNum,
        engagement,
        status,
        focus,
      });
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create student.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add student"
      subtitle="Create a new student record in Supabase."
    >
      <form className="sos-form" onSubmit={handleSubmit}>
        {error && <div className="sos-form-error">{error}</div>}
        <div className="sos-form-grid three">
          <label>
            Student code *
            <input
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="e.g., STU-007"
            />
          </label>
          <label>
            Full name *
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Priya Sharma"
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., priya@niat-demo.edu"
            />
          </label>
        </div>
        <div className="sos-form-grid">
          <label>
            Program *
            <select value={program} onChange={(e) => setProgram(e.target.value)}>
              {PROGRAMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label>
            Initial status
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              <option value="On track">On track</option>
              <option value="Improving">Improving</option>
              <option value="Needs attention">Needs attention</option>
              <option value="Critical">Critical</option>
            </select>
          </label>
        </div>
        <div className="sos-form-grid three">
          <label>
            Attendance (%) *
            <input
              type="number"
              min={0}
              max={100}
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
            />
          </label>
          <label>
            Academic (%) *
            <input
              type="number"
              min={0}
              max={100}
              value={academic}
              onChange={(e) => setAcademic(e.target.value)}
            />
          </label>
          <label>
            Engagement
            <select
              value={engagement}
              onChange={(e) => setEngagement(e.target.value as EngagementLevel)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
        </div>
        <label>
          Coach focus area
          <input
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            placeholder="e.g., Onboarding & weekly assessment rhythm"
          />
        </label>
        <div className="sos-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add student'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CreateInterventionModal({
  open,
  defaultStudentId,
  defaultReason,
  students,
  onClose,
  onCreate,
}: {
  open: boolean;
  defaultStudentId?: string;
  defaultReason?: string;
  students: ReturnType<typeof useSuccessOS>['students'];
  onClose: () => void;
  onCreate: (input: {
    studentId: string;
    type: string;
    reason: string;
    priority: Priority;
    dueDate: string;
    notes?: string;
  }) => void;
}) {
  const [studentId, setStudentId] = useState(defaultStudentId || students[0]?.id || '');
  const [type, setType] = useState('Schedule check-in');
  const [reason, setReason] = useState(defaultReason || '');
  const [priority, setPriority] = useState<Priority>('High');
  const [dueDate, setDueDate] = useState('Nov 12, 2023');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setStudentId(defaultStudentId || students[0]?.id || '');
      setType('Schedule check-in');
      setReason(defaultReason || '');
      setPriority('High');
      setDueDate('Nov 12, 2023');
      setNotes('');
      setError('');
    }
  }, [open, defaultStudentId, defaultReason, students]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      setError('Please select a student.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide a reason for this intervention.');
      return;
    }
    onCreate({ studentId, type, reason: reason.trim(), priority, dueDate, notes: notes.trim() });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create intervention"
      subtitle="Assign a coach-owned follow-up action."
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
            Intervention type *
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Schedule check-in</option>
              <option>Review assessment</option>
              <option>Discuss engagement</option>
              <option>Parent outreach</option>
              <option>Career guidance</option>
            </select>
          </label>
        </div>
        <label>
          Reason / signal *
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Attendance dropped below threshold"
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
            Due date
            <input
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="e.g., Nov 12, 2023"
            />
          </label>
        </div>
        <label>
          Coach notes
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional context for the conversation..."
          />
        </label>
        <div className="sos-modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            Create intervention
          </button>
        </div>
      </form>
    </Modal>
  );
}
