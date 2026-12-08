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
import {
  askSuccessOSAI,
  generateFollowUpPlan,
  getDailyCoachBriefing,
  runDailyAIAnalysis,
} from '@/lib/api/ai';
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
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiMeta, setAiMeta] = useState<{ model: string; tools: string[] } | null>(null);

  const [workflowTitle, setWorkflowTitle] = useState('');
  const [workflowOutput, setWorkflowOutput] = useState('');
  const [workflowMeta, setWorkflowMeta] = useState<{ model: string; tools: string[]; at: string } | null>(null);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [workflowError, setWorkflowError] = useState('');
  const [planStudentUuid, setPlanStudentUuid] = useState(students[0]?.uuid || '');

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

  const ask = async (event: FormEvent) => {
    event.preventDefault();
    const q = question.trim();
    if (!q) return;

    setAiLoading(true);
    setAiError('');
    setAnswer('');
    setAiMeta(null);

    try {
      const res = await askSuccessOSAI(q);
      setAnswer(res.answer);
      setAiMeta({ model: res.model, tools: res.tools_used });
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Failed to reach SuccessOS ADK AI service.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Operations · Simulated AI"
        title="AI student success agent"
        description="Clearly labelled simulated insights using local mock data. No real AI model is connected."
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="simulation-badge">
              <span /> Google ADK + Gemini
            </span>
            <button
              type="button"
              className="primary-button"
              disabled={workflowLoading}
              onClick={async () => {
                setWorkflowLoading(true);
                setWorkflowError('');
                setWorkflowTitle('Daily AI Analysis');
                try {
                  const res = await runDailyAIAnalysis();
                  setWorkflowOutput(res.answer);
                  setWorkflowMeta({
                    model: res.model,
                    tools: res.tools_used,
                    at: new Date().toLocaleTimeString(),
                  });
                } catch (err) {
                  setWorkflowError(
                    err instanceof Error ? err.message : 'Daily AI Analysis failed'
                  );
                } finally {
                  setWorkflowLoading(false);
                }
              }}
            >
              <Sparkles size={14} /> {workflowLoading && workflowTitle === 'Daily AI Analysis' ? 'Analyzing...' : 'Run Daily AI Analysis'}
            </button>
            <button
              type="button"
              className="secondary-button"
              disabled={workflowLoading}
              onClick={async () => {
                setWorkflowLoading(true);
                setWorkflowError('');
                setWorkflowTitle('Daily Coach Briefing');
                try {
                  const res = await getDailyCoachBriefing();
                  setWorkflowOutput(res.answer);
                  setWorkflowMeta({
                    model: res.model,
                    tools: res.tools_used,
                    at: new Date().toLocaleTimeString(),
                  });
                } catch (err) {
                  setWorkflowError(
                    err instanceof Error ? err.message : 'Daily Briefing failed'
                  );
                } finally {
                  setWorkflowLoading(false);
                }
              }}
            >
              Daily Briefing
            </button>
          </div>
        }
      />

      {(workflowLoading || workflowError || workflowOutput) && (
        <section className="card" style={{ padding: 18, marginBottom: 15 }}>
          <div className="card-heading">
            <div>
              <h2>{workflowTitle || 'AI Analysis'}</h2>
              <p>
                {workflowMeta
                  ? `Generated at ${workflowMeta.at} · Model: ${workflowMeta.model} · Tools: ${
                      workflowMeta.tools.join(', ') || 'None'
                    }`
                  : 'Retrieving live records via Google ADK...'}
              </p>
            </div>
          </div>
          {workflowError ? (
            <div className="sos-form-error" style={{ marginTop: 10 }}>
              {workflowError}
            </div>
          ) : workflowLoading ? (
            <p style={{ marginTop: 10, color: '#64748b', fontSize: 11 }}>
              Running multi-tool analysis against Supabase records...
            </p>
          ) : (
            <div style={{ marginTop: 10, whiteSpace: 'pre-line', fontSize: 11, lineHeight: 1.65 }}>
              {workflowOutput.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '')}
            </div>
          )}
        </section>
      )}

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
            disabled={aiLoading}
          />
          <button className="primary-button" type="submit" disabled={aiLoading}>
            <Send size={15} /> {aiLoading ? 'Thinking...' : 'Ask assistant'}
          </button>
        </form>
        {aiError && (
          <div className="sos-form-error" style={{ width: '100%' }}>
            {aiError}
          </div>
        )}
        {answer && (
          <div className="assistant-answer" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <CheckCircle2 size={16} style={{ marginTop: 2, flexShrink: 0 }} />
              <span style={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {answer.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '')}
              </span>
            </div>
            {aiMeta && (
              <small style={{ color: '#475569', paddingLeft: 24 }}>
                Model: {aiMeta.model} · Tools used:{' '}
                {aiMeta.tools.length > 0 ? aiMeta.tools.join(', ') : 'None'}
              </small>
            )}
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
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            paddingTop: 10,
            borderTop: '1px solid #eef2f6',
            flexWrap: 'wrap',
          }}
        >
          <strong style={{ fontSize: 10, color: '#475569' }}>Follow-up Plan:</strong>
          <select
            className="select-button"
            value={planStudentUuid || students[0]?.uuid || ''}
            onChange={(e) => setPlanStudentUuid(e.target.value)}
          >
            {students
              .filter((s) => Boolean(s.uuid))
              .map((s) => (
                <option key={s.id} value={s.uuid}>
                  {s.id} · {s.name}
                </option>
              ))}
          </select>
          <button
            type="button"
            className="secondary-button small"
            disabled={workflowLoading || (!planStudentUuid && !students[0]?.uuid)}
            onClick={async () => {
              const targetUuid = planStudentUuid || students[0]?.uuid;
              if (!targetUuid) return;
              setWorkflowLoading(true);
              setWorkflowError('');
              setWorkflowTitle('AI Follow-up Plan');
              try {
                const res = await generateFollowUpPlan(targetUuid);
                setWorkflowOutput(res.answer);
                setWorkflowMeta({
                  model: res.model,
                  tools: res.tools_used,
                  at: new Date().toLocaleTimeString(),
                });
              } catch (err) {
                setWorkflowError(
                  err instanceof Error ? err.message : 'Follow-up plan generation failed'
                );
              } finally {
                setWorkflowLoading(false);
              }
            }}
          >
            <Sparkles size={13} /> Generate Follow-up Plan
          </button>
        </div>
      </section>
    </>
  );
}
