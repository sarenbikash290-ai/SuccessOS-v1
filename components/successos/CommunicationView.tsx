'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Mail,
  MessageSquare,
  Phone,
  Save,
  Send,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { CommunicationChannel, CommunicationRecipient } from '@/lib/types';
import { PageHeader } from './SharedUI';

const TEMPLATES = [
  {
    id: 'checkin',
    label: 'Weekly check-in',
    subject: 'Quick check-in on your weekly progress',
    body: 'Hi {{name}}, I noticed your current attendance is {{attendance}}% and academic average is {{academic}}%. Let us connect for a brief 15-minute check-in this week.',
  },
  {
    id: 'encouragement',
    label: 'Positive momentum',
    subject: 'Great momentum this week!',
    body: 'Hi {{name}}, wanted to recognize your consistency in {{program}}. Keep up the great work ahead of the next module!',
  },
  {
    id: 'parent',
    label: 'Parent update',
    subject: 'Student progress update for {{name}}',
    body: 'Hello, sharing a brief update on {{name}} ({{program}}). Current attendance is {{attendance}}% and our coaching team is supporting their focus on {{focus}}.',
  },
];

export function CommunicationView() {
  const { students, communications, sendCommunication, toggleFollowUpDone, openStudentProfile } =
    useSuccessOS();

  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [recipient, setRecipient] = useState<CommunicationRecipient>('Student');
  const [channel, setChannel] = useState<CommunicationChannel>('Email');
  const [subject, setSubject] = useState(TEMPLATES[0].subject);
  const [message, setMessage] = useState(TEMPLATES[0].body);
  const [followUpDate, setFollowUpDate] = useState('');
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [error, setError] = useState('');

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === studentId) || students[0],
    [students, studentId]
  );

  const interpolate = (text: string) => {
    if (!selectedStudent) return text;
    return text
      .replaceAll('{{name}}', selectedStudent.name)
      .replaceAll('{{attendance}}', String(selectedStudent.attendance))
      .replaceAll('{{academic}}', String(selectedStudent.academic))
      .replaceAll('{{program}}', selectedStudent.program)
      .replaceAll('{{focus}}', selectedStudent.focus);
  };

  const previewSubject = interpolate(subject);
  const previewBody = interpolate(message);

  const applyTemplate = (tplId: string) => {
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setSubject(tpl.subject);
    setMessage(tpl.body);
    if (tplId === 'parent') setRecipient('Parent');
  };

  const handleSubmit = (status: 'Sent' | 'Draft', e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedStudent) return;
    if (!subject.trim() || !message.trim()) {
      setError('Subject and message body are required.');
      return;
    }
    setError('');
    sendCommunication({
      studentId: selectedStudent.id,
      studentName: selectedStudent.name,
      recipient,
      channel,
      subject: previewSubject,
      message: previewBody,
      status,
      followUpDate: followUpDate.trim() || undefined,
      followUpDone: false,
    });
    if (status === 'Sent') {
      setFollowUpDate('');
    }
  };

  const filteredHistory = communications.filter(
    (c) => channelFilter === 'All' || c.channel === channelFilter
  );

  return (
    <>
      <PageHeader
        eyebrow="Student success"
        title="Communication"
        description="Compose, preview, and log human-approved student and parent messages."
        action={
          <span className="simulation-badge">
            <span /> Local simulation (no external email/SMS sent)
          </span>
        }
      />

      <div className="analytics-grid" style={{ marginBottom: 15 }}>
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Message composer</h2>
              <p>Use templates or customize your message before sending.</p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="secondary-button small"
                  onClick={() => applyTemplate(tpl.id)}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <form className="sos-form" style={{ marginTop: 14 }} onSubmit={(e) => handleSubmit('Sent', e)}>
            {error && <div className="sos-form-error">{error}</div>}
            <div className="sos-form-grid three">
              <label>
                Student
                <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} · {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Recipient
                <select
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value as CommunicationRecipient)}
                >
                  <option value="Student">Student</option>
                  <option value="Parent">Parent / Guardian</option>
                </select>
              </label>
              <label>
                Channel
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as CommunicationChannel)}
                >
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="SMS">SMS</option>
                  <option value="Call log">Call log</option>
                </select>
              </label>
            </div>

            <div className="sos-form-grid">
              <label>
                Subject *
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Message subject..."
                />
              </label>
              <label>
                Follow-up date (optional)
                <input
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  placeholder="e.g., Nov 14, 2023"
                />
              </label>
            </div>

            <label>
              Message body *
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write message... Supports {{name}}, {{attendance}}, {{academic}}, {{program}}"
              />
            </label>

            <div className="sos-modal-actions" style={{ justifyContent: 'flex-start' }}>
              <button type="submit" className="primary-button">
                <Send size={14} /> Send message (simulated)
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => handleSubmit('Draft')}
              >
                <Save size={14} /> Save draft
              </button>
            </div>
          </form>
        </section>

        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Live message preview</h2>
              <p>Rendered with {selectedStudent?.name || 'student'}&apos;s current data</p>
            </div>
            <span className="verified-badge">
              <Eye size={13} /> Preview
            </span>
          </div>

          <div className="sos-preview-box">
            <div className="sos-preview-meta">
              <span>
                <strong>To:</strong> {selectedStudent?.name} ({recipient})
              </span>
              <span>
                <strong>Channel:</strong> {channel}
              </span>
              <span>
                <strong>Subject:</strong> {previewSubject || '(No subject)'}
              </span>
            </div>
            <div className="sos-preview-body">{previewBody || 'Start typing to preview message...'}</div>
          </div>
        </section>
      </div>

      <section className="card" style={{ padding: 18 }}>
        <div className="card-heading">
          <div>
            <h2>Communication history</h2>
            <p>All logged outreach, drafts, and follow-up reminders.</p>
          </div>
          <select
            className="select-button"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
          >
            <option value="All">All channels</option>
            <option value="Email">Email</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="SMS">SMS</option>
            <option value="Call log">Call log</option>
          </select>
        </div>

        <div className="timeline">
          {filteredHistory.map((item) => (
            <div key={item.id}>
              <span className={`timeline-dot ${item.status === 'Draft' ? '' : 'green'}`} />
              <div>
                <strong
                  style={{ cursor: 'pointer' }}
                  onClick={() => openStudentProfile(item.studentId)}
                >
                  {item.channel === 'Email' ? (
                    <Mail size={12} style={{ display: 'inline', marginRight: 5 }} />
                  ) : item.channel === 'Call log' ? (
                    <Phone size={12} style={{ display: 'inline', marginRight: 5 }} />
                  ) : (
                    <MessageSquare size={12} style={{ display: 'inline', marginRight: 5 }} />
                  )}
                  {item.studentName} · {item.recipient} ({item.channel}) — {item.subject}
                </strong>
                <p>{item.message}</p>
                <small>
                  {item.date} · {item.author} · Status: {item.status}
                </small>
              </div>
              {item.followUpDate && (
                <button
                  type="button"
                  className={`sos-badge-btn ${item.followUpDone ? 'verified' : 'unverified'}`}
                  onClick={() => toggleFollowUpDone(item.id)}
                >
                  <CheckCircle2 size={11} />
                  {item.followUpDone ? 'Follow-up done' : `Due ${item.followUpDate}`}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
