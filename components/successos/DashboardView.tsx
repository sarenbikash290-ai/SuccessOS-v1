'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { AcademicChart, AttendanceChart } from './Charts';
import { MetricCard, PageHeader, StatusPill } from './SharedUI';

export function DashboardView() {
  const {
    students,
    interventions,
    activities,
    settings,
    changeView,
    openStudentProfile,
    openInterventionModal,
  } = useSuccessOS();

  const [attTimeframe, setAttTimeframe] = useState<'Weekly' | 'Monthly' | 'This term'>('Weekly');
  const [acadTimeframe, setAcadTimeframe] = useState<'This term' | 'Last 30 days' | 'All time'>('This term');

  const stats = useMemo(() => {
    const total = students.length;
    const attention = students.filter(
      (s) => s.status === 'Critical' || s.status === 'Needs attention'
    );
    const improving = students.filter((s) => s.status === 'Improving').length;
    const attStudents = students.filter((s) => s.attendance !== null);
    const acadStudents = students.filter((s) => s.academic !== null);
    const avgAtt =
      attStudents.length > 0
        ? (
            attStudents.reduce((sum, s) => sum + (s.attendance ?? 0), 0) / attStudents.length
          ).toFixed(1)
        : '0.0';
    const avgAcad =
      acadStudents.length > 0
        ? (
            acadStudents.reduce((sum, s) => sum + (s.academic ?? 0), 0) / acadStudents.length
          ).toFixed(1)
        : '0.0';
    const pendingFollowUps = interventions.filter((i) => i.status !== 'Completed').length;
    const multiSignal = students.filter(
      (s) =>
        s.attendance !== null &&
        s.academic !== null &&
        s.attendance < settings.attendanceThreshold &&
        s.academic < settings.academicThreshold
    ).length;

    return { total, attention, improving, avgAtt, avgAcad, pendingFollowUps, multiSignal };
  }, [students, interventions, settings]);

  const attentionRows = useMemo(() => {
    const prioritized = [...students].sort((a, b) => {
      const rank = { Critical: 0, 'Needs attention': 1, Improving: 2, 'On track': 3 };
      return rank[a.status] - rank[b.status];
    });
    return prioritized.slice(0, 5);
  }, [students]);

  const cycleAttTimeframe = () => {
    setAttTimeframe((prev) =>
      prev === 'Weekly' ? 'Monthly' : prev === 'Monthly' ? 'This term' : 'Weekly'
    );
  };

  const cycleAcadTimeframe = () => {
    setAcadTimeframe((prev) =>
      prev === 'This term' ? 'Last 30 days' : prev === 'Last 30 days' ? 'All time' : 'This term'
    );
  };

  const activityIcon = (category: string) => {
    if (category === 'Imports') return Upload;
    if (category === 'Interventions') return ClipboardList;
    if (category === 'Communication') return MessageSquare;
    if (category === 'AI Simulation') return Sparkles;
    return TrendingUp;
  };

  const firstName = settings.coachName.split(' ')[0] || 'Coach';

  return (
    <>
      <PageHeader
        eyebrow="Tuesday, November 07, 2023"
        title={`Good morning, ${firstName}`}
        description="Here is what is happening across your student cohort today."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => openInterventionModal()}
          >
            <Plus size={16} /> New follow-up
          </button>
        }
      />

      <div className="metric-grid">
        <MetricCard
          label="Total students"
          value={String(stats.total)}
          helper="Assigned cohort"
          icon={Users}
          tone="blue"
        />
        <MetricCard
          label="Requires attention"
          value={String(stats.attention.length)}
          helper="Critical & needs attention"
          icon={AlertTriangle}
          tone="orange"
          trend="12%"
        />
        <MetricCard
          label="Average attendance"
          value={`${stats.avgAtt}%`}
          helper="Across all programs"
          icon={Calendar}
          tone="green"
          trend="3.2%"
        />
        <MetricCard
          label="Follow-ups pending"
          value={String(stats.pendingFollowUps)}
          helper="Active queue"
          icon={ClipboardCheck}
          tone="navy"
        />
        <MetricCard
          label="Students improving"
          value={String(stats.improving)}
          helper="This month"
          icon={TrendingUp}
          tone="mint"
          trend="8%"
        />
      </div>

      <div className="dashboard-grid">
        <section className="card attention-card">
          <div className="card-heading">
            <div>
              <h2>Students requiring attention</h2>
              <p>Prioritized using verified academic and attendance signals.</p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => changeView('students')}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Attendance</th>
                  <th>Academic</th>
                  <th>Engagement</th>
                  <th>Last interaction</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {attentionRows.map((student) => (
                  <tr key={student.id} onClick={() => openStudentProfile(student.id)}>
                    <td>
                      <div className="student-cell">
                        <span className="avatar" style={{ background: student.color }}>
                          {student.initials}
                        </span>
                        <div>
                          <strong>{student.name}</strong>
                          <small>{student.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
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
                    </td>
                    <td>
                      <strong>{student.academic !== null ? `${student.academic}%` : 'N/A'}</strong>
                    </td>
                    <td>
                      <span className={`engagement ${student.engagement.toLowerCase()}`}>
                        <span />
                        {student.engagement}
                      </span>
                    </td>
                    <td>{student.lastInteraction}</td>
                    <td>
                      <StatusPill status={student.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Create follow-up for ${student.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openInterventionModal(student.id, student.focus);
                        }}
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card briefing-card">
          <div className="briefing-top">
            <span className="sparkle-icon">
              <Sparkles size={17} />
            </span>
            <span>AI daily briefing</span>
            <span className="simulated">Simulation</span>
          </div>
          <h2>Focus on the signals that need a human conversation.</h2>
          <p>
            {stats.attention.length} students currently require attention. {stats.multiSignal}{' '}
            student(s) show low attendance alongside academic concerns. {stats.pendingFollowUps}{' '}
            follow-ups are pending.
          </p>
          <div className="briefing-stat">
            <span>
              <strong>{stats.multiSignal}</strong> multiple signals
            </span>
            <span>
              <strong>{stats.pendingFollowUps}</strong> open follow-ups
            </span>
          </div>
          <div className="briefing-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => changeView('ai')}
            >
              View recommendations
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => changeView('students')}
            >
              View students
            </button>
          </div>
        </section>
      </div>

      <div className="dashboard-grid lower-grid">
        <section className="card chart-card">
          <div className="card-heading">
            <div>
              <h2>Attendance trend</h2>
              <p>Cohort average · {attTimeframe}</p>
            </div>
            <button type="button" className="select-button" onClick={cycleAttTimeframe}>
              {attTimeframe} <ChevronDown size={14} />
            </button>
          </div>
          <div className="chart-value">
            <strong>{stats.avgAtt}%</strong>
            <span className="positive">
              <TrendingUp size={13} /> 3.2%
            </span>
          </div>
          <AttendanceChart timeframe={attTimeframe} />
        </section>

        <section className="card chart-card">
          <div className="card-heading">
            <div>
              <h2>Academic performance</h2>
              <p>Average score by program</p>
            </div>
            <button type="button" className="select-button" onClick={cycleAcadTimeframe}>
              {acadTimeframe} <ChevronDown size={14} />
            </button>
          </div>
          <div className="chart-value">
            <strong>{stats.avgAcad}%</strong>
            <span className="muted-label">Across programs</span>
          </div>
          <AcademicChart timeframe={acadTimeframe} />
        </section>

        <section className="card activity-card">
          <div className="card-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Latest changes in your workspace</p>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="View all activity logs"
              onClick={() => changeView('activity')}
            >
              <MoreHorizontal size={17} />
            </button>
          </div>
          <div className="activity-list">
            {activities.slice(0, 5).map((item) => {
              const Icon = activityIcon(item.category);
              return (
                <div className="activity-item" key={item.id}>
                  <span className={`activity-icon ${item.tone}`}>
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.detail}</small>
                  </div>
                  <time>{item.time}</time>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
