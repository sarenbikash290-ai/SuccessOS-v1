'use client';

import React, { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileImage,
  ListFilter,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PageHeader, StatusPill } from './SharedUI';

export function AIInsightsView() {
  const {
    students,
    aiInsights,
    interventions,
    settings,
    openStudentProfile,
    openInterventionModal,
    updateAIInsightStatus,
    regenerateAISimulation,
  } = useSuccessOS();

  const [filter, setFilter] = useState<'All' | 'Pending review' | 'Actioned' | 'Dismissed'>('All');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const filteredInsights = useMemo(() => {
    if (filter === 'All') return aiInsights;
    return aiInsights.filter((i) => i.status === filter);
  }, [aiInsights, filter]);

  const pendingCount = aiInsights.filter((i) => i.status === 'Pending review').length;
  const concernsCount = students.filter(
    (s) => s.status === 'Critical' || s.status === 'Needs attention'
  ).length;

  const cycleFilter = () => {
    const order: (typeof filter)[] = ['All', 'Pending review', 'Actioned', 'Dismissed'];
    setFilter(order[(order.indexOf(filter) + 1) % order.length]);
  };

  const ask = (event: FormEvent) => {
    event.preventDefault();
    const q = question.trim().toLowerCase();
    if (!q) return;

    const matchedStudent = students.find(
      (s) => q.includes(s.name.toLowerCase()) || q.includes(s.id.toLowerCase())
    );
    if (matchedStudent) {
      setAnswer(
        `[Simulated mock summary] ${matchedStudent.name} (${matchedStudent.id}) has ${matchedStudent.attendance}% attendance and ${matchedStudent.academic}% academic average. Status: ${matchedStudent.status}. Focus: ${matchedStudent.focus}.`
      );
      return;
    }

    if (q.includes('improving')) {
      const improving = students.filter((s) => s.status === 'Improving');
      setAnswer(
        `[Simulated mock summary] ${improving.length} student(s) currently show improving movement: ${
          improving.map((s) => s.name).join(', ') || 'None in current filter'
        }.`
      );
    } else if (q.includes('pending') || q.includes('follow-up') || q.includes('intervention')) {
      const open = interventions.filter((i) => i.status !== 'Completed');
      setAnswer(
        `[Simulated mock summary] There are ${open.length} open interventions. ${
          open.filter((i) => i.status === 'Pending approval').length
        } await coach approval.`
      );
    } else {
      const attention = students.filter(
        (s) => s.status === 'Critical' || s.status === 'Needs attention'
      );
      setAnswer(
        `[Simulated mock summary] ${attention.length} student(s) need attention today (${attention
          .map((s) => s.name)
          .join(', ')}). Note: no real AI model is connected; responses are generated from local mock state.`
      );
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Operations · Simulated AI"
        title="AI student success agent"
        description="Clearly labelled simulated insights using local mock data. No real AI model is connected."
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="simulation-badge">
              <span /> Simulated AI (Mock Data)
            </span>
            <button
              type="button"
              className="secondary-button"
              onClick={regenerateAISimulation}
            >
              <RefreshCw size={14} /> Re-run simulation
            </button>
          </div>
        }
      />

      <div className="ai-metrics">
        <div>
          <span className="sparkle-icon">
            <Sparkles size={17} />
          </span>
          <strong>{students.length}</strong>
          <small>Students analyzed (mock)</small>
        </div>
        <div>
          <span className="orange-icon">
            <AlertTriangle size={17} />
          </span>
          <strong>{concernsCount}</strong>
          <small>Potential concerns</small>
        </div>
        <div>
          <span className="green-icon">
            <CheckCircle2 size={17} />
          </span>
          <strong>{aiInsights.length}</strong>
          <small>Simulated insights</small>
        </div>
        <div>
          <span className="navy-icon">
            <ClipboardCheck size={17} />
          </span>
          <strong>{pendingCount}</strong>
          <small>Pending review</small>
        </div>
      </div>

      <div className="ai-layout">
        <section className="card insight-feed">
          <div className="card-heading">
            <div>
              <h2>Simulated rule-based insights</h2>
              <p>Review source signals before taking action. Threshold: {settings.attendanceThreshold}%.</p>
            </div>
            <button type="button" className="filter-button" onClick={cycleFilter}>
              <ListFilter size={15} /> {filter}
            </button>
          </div>

          {filteredInsights.length === 0 ? (
            <div style={{ padding: '24px 0', color: '#94a3b8', fontSize: 11 }}>
              No insights in &ldquo;{filter}&rdquo;. Click the filter button to switch views.
            </div>
          ) : (
            filteredInsights.map((insight, idx) => (
              <div className={`ai-insight ${idx > 0 ? 'compact' : ''}`} key={insight.id}>
                <div className="ai-insight-head">
                  <span className="avatar" style={{ background: insight.studentColor }}>
                    {insight.studentInitials}
                  </span>
                  <div>
                    <strong>
                      {insight.studentName} <span>{insight.studentId}</span>
                    </strong>
                    <small>
                      {insight.signalLabel} · {insight.status}
                    </small>
                  </div>
                  <StatusPill
                    status={insight.severity === 'Critical' ? 'Critical' : 'Needs attention'}
                  />
                </div>
                <p>{insight.summary}</p>
                <div className="insight-evidence">
                  {insight.evidence.map((ev, eIdx) => (
                    <span key={ev}>
                      {eIdx === 0 ? <FileImage size={14} /> : <BookOpenCheck size={14} />} {ev}
                    </span>
                  ))}
                </div>
                <div className="insight-footer">
                  <span>
                    <Sparkles size={14} /> {insight.recommendation}
                  </span>
                  <div>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => openStudentProfile(insight.studentId)}
                    >
                      View student <ArrowUpRight size={14} />
                    </button>
                    {insight.status === 'Pending review' && (
                      <>
                        <button
                          type="button"
                          className="secondary-button small"
                          onClick={() => {
                            updateAIInsightStatus(insight.id, 'Actioned');
                            openInterventionModal(insight.studentId, insight.summary);
                          }}
                        >
                          Create follow-up
                        </button>
                        <button
                          type="button"
                          className="secondary-button small"
                          onClick={() => updateAIInsightStatus(insight.id, 'Dismissed')}
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="card trace-card">
          <div className="card-heading">
            <div>
              <h2>Simulated agent trace</h2>
              <p>Local rule engine · Mock run #SIM-0248</p>
            </div>
            <span className="trace-status">
              <span /> Simulation
            </span>
          </div>
          <div className="trace-list">
            {[
              'Loaded local mock cohort',
              'Checked attendance thresholds',
              'Checked academic averages',
              'Matched engagement signals',
              'Flagged multi-signal students',
              'Prepared coach explanations',
              'Queued human review items',
              'Awaiting coach approval',
            ].map((step, index) => (
              <div className="trace-step" key={step}>
                <span className={`trace-dot ${index === 7 ? 'current' : ''}`}>
                  {index < 7 ? <Check size={11} /> : <Clock3 size={11} />}
                </span>
                <div>
                  <strong>{step}</strong>
                  <small>
                    {index === 0
                      ? 'Local mock state · No LLM connected'
                      : index === 7
                      ? `${pendingCount} insight(s) awaiting coach review`
                      : 'Simulated step complete'}
                  </small>
                </div>
                <time>{index === 0 ? '0.1s' : `${(index + 1) * 0.1}s`}</time>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="card assistant-card">
        <div className="assistant-copy">
          <span className="assistant-icon">
            <Sparkles size={18} />
          </span>
          <div>
            <h2>Ask the simulated cohort assistant</h2>
            <p>Queries your local mock student & intervention state. Not connected to Gemini.</p>
          </div>
        </div>
        <form onSubmit={ask} className="assistant-form">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about a student, pending follow-ups, or who needs attention..."
          />
          <button className="primary-button" type="submit">
            <Send size={15} /> Ask assistant
          </button>
        </form>
        {answer && (
          <div className="assistant-answer">
            <CheckCircle2 size={16} />
            <span>{answer}</span>
          </div>
        )}
        <div className="question-chips">
          {[
            'Who needs attention today?',
            'Show pending follow-ups',
            'Who is improving?',
            'Aarav Mehta',
          ].map((item) => (
            <button type="button" key={item} onClick={() => setQuestion(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
