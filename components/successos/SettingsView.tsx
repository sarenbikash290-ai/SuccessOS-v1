'use client';

import React, { FormEvent, useState } from 'react';
import { Save } from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PageHeader } from './SharedUI';

export function SettingsView() {
  const { settings, updateSettings } = useSuccessOS();

  const [workspaceName, setWorkspaceName] = useState(settings.workspaceName);
  const [coachName, setCoachName] = useState(settings.coachName);
  const [coachRole, setCoachRole] = useState(settings.coachRole);
  const [attendanceThreshold, setAttendanceThreshold] = useState(
    String(settings.attendanceThreshold)
  );
  const [academicThreshold, setAcademicThreshold] = useState(String(settings.academicThreshold));
  const [dailyBriefingEnabled, setDailyBriefingEnabled] = useState(settings.dailyBriefingEnabled);
  const [followUpReminders, setFollowUpReminders] = useState(settings.followUpReminders);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const parts = coachName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');

    updateSettings({
      workspaceName: workspaceName.trim() || 'NIAT Cohort',
      coachName: coachName.trim() || 'Taylor Morgan',
      coachRole: coachRole.trim() || 'Success Coach',
      coachInitials: initials || 'TM',
      attendanceThreshold: Math.min(100, Math.max(0, Number(attendanceThreshold) || 60)),
      academicThreshold: Math.min(100, Math.max(0, Number(academicThreshold) || 60)),
      dailyBriefingEnabled,
      followUpReminders,
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Tune your demonstration workspace for the way you coach."
      />

      <section className="card" style={{ padding: 20, maxWidth: 720 }}>
        <form className="sos-form" onSubmit={handleSave}>
          <div className="sos-form-grid">
            <label>
              Active workspace / cohort name
              <input
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
              />
            </label>
            <label>
              Coach display name
              <input value={coachName} onChange={(e) => setCoachName(e.target.value)} />
            </label>
          </div>
          <div className="sos-form-grid three">
            <label>
              Role title
              <input value={coachRole} onChange={(e) => setCoachRole(e.target.value)} />
            </label>
            <label>
              Attendance threshold (%)
              <input
                type="number"
                min={0}
                max={100}
                value={attendanceThreshold}
                onChange={(e) => setAttendanceThreshold(e.target.value)}
              />
            </label>
            <label>
              Academic threshold (%)
              <input
                type="number"
                min={0}
                max={100}
                value={academicThreshold}
                onChange={(e) => setAcademicThreshold(e.target.value)}
              />
            </label>
          </div>
          <div className="sos-checkbox-row">
            <label className="sos-checkbox">
              <input
                type="checkbox"
                checked={dailyBriefingEnabled}
                onChange={(e) => setDailyBriefingEnabled(e.target.checked)}
              />
              <span>Show simulated AI daily briefing on overview</span>
            </label>
            <label className="sos-checkbox">
              <input
                type="checkbox"
                checked={followUpReminders}
                onChange={(e) => setFollowUpReminders(e.target.checked)}
              />
              <span>Enable follow-up reminder badges</span>
            </label>
          </div>
          <div className="sos-modal-actions" style={{ justifyContent: 'flex-start' }}>
            <button type="submit" className="primary-button">
              <Save size={15} /> Save settings
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
