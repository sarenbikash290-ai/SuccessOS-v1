'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  GraduationCap,
  HeartHandshake,
  History,
  LayoutDashboard,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Users,
} from 'lucide-react';
import { SuccessOSProvider, useSuccessOS } from '@/context/SuccessOSContext';
import { View } from '@/lib/types';
import { AIInsightsView } from './AIInsightsView';
import { ActivityView } from './ActivityView';
import { AnalyticsView } from './AnalyticsView';
import { CareerView } from './CareerView';
import { CommunicationView } from './CommunicationView';
import { DashboardView } from './DashboardView';
import { EngagementView } from './EngagementView';
import { GlobalModals } from './GlobalModals';
import { ImportsView } from './ImportsView';
import { InterventionsView } from './InterventionsView';
import { SettingsView } from './SettingsView';
import { Modal, ToastBanner } from './SharedUI';
import { StudentProfileView } from './StudentProfileView';
import { StudentsView } from './StudentsView';
import { SupportView } from './SupportView';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { id: 'overview' as View, label: 'Overview', icon: LayoutDashboard },
      { id: 'students' as View, label: 'Students', icon: Users },
      { id: 'analytics' as View, label: 'Attendance & Academics', icon: BarChart3 },
    ],
  },
  {
    label: 'Student success',
    items: [
      { id: 'engagement' as View, label: 'Engagement & Discipline', icon: ShieldCheck },
      { id: 'communication' as View, label: 'Communication', icon: MessageSquare },
      { id: 'support' as View, label: 'Student Support', icon: HeartHandshake },
      { id: 'career' as View, label: 'Career & Placement', icon: Briefcase },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'ai' as View, label: 'AI Insights', icon: Sparkles },
      { id: 'interventions' as View, label: 'Interventions', icon: ClipboardCheck },
      { id: 'imports' as View, label: 'Data Import Center', icon: UploadCloud },
      { id: 'activity' as View, label: 'Activity Logs', icon: History },
      { id: 'settings' as View, label: 'Settings', icon: Settings },
    ],
  },
];

const WORKSPACES = ['NIAT Cohort', 'FSD Batch 2024', 'Data Science Cohort'];

function ShellContent() {
  const {
    view,
    changeView,
    selectedStudent,
    openStudentProfile,
    students,
    interventions,
    supportCases,
    aiInsights,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    updateSettings,
    toast,
    clearToast,
    showToast,
  } = useSuccessOS();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const pendingAI = aiInsights.filter((a) => a.status === 'Pending review').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedStudents = students
      .filter((s) => `${s.name} ${s.id} ${s.program}`.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedInterventions = interventions
      .filter((i) => `${i.studentName} ${i.type} ${i.reason}`.toLowerCase().includes(q))
      .slice(0, 3);
    const matchedCases = supportCases
      .filter((c) => `${c.id} ${c.title} ${c.studentName}`.toLowerCase().includes(q))
      .slice(0, 2);
    return { matchedStudents, matchedInterventions, matchedCases };
  }, [globalSearch, students, interventions, supportCases]);

  const currentLabel = selectedStudent
    ? `${selectedStudent.name}`
    : NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === view)?.label || 'Overview';

  const handleNav = (next: View) => {
    changeView(next);
    setSidebarOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  };

  const renderPage = () => {
    if (selectedStudent) return <StudentProfileView student={selectedStudent} />;
    if (view === 'overview') return <DashboardView />;
    if (view === 'students') return <StudentsView />;
    if (view === 'analytics') return <AnalyticsView />;
    if (view === 'engagement') return <EngagementView />;
    if (view === 'communication') return <CommunicationView />;
    if (view === 'support') return <SupportView />;
    if (view === 'career') return <CareerView />;
    if (view === 'ai') return <AIInsightsView />;
    if (view === 'interventions') return <InterventionsView />;
    if (view === 'imports') return <ImportsView />;
    if (view === 'activity') return <ActivityView />;
    return <SettingsView />;
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand" onClick={() => handleNav('overview')} style={{ cursor: 'pointer' }}>
          <span className="brand-mark">
            <span />
          </span>
          <span>
            Success<span>OS</span>
          </span>
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="workspace-switcher sos-ws-btn"
            onClick={() => setWorkspaceMenuOpen((prev) => !prev)}
          >
            <span className="workspace-icon">
              <GraduationCap size={16} />
            </span>
            <div>
              <small>Workspace</small>
              <strong>{settings.workspaceName}</strong>
            </div>
            <ChevronDown size={14} />
          </button>

          {workspaceMenuOpen && (
            <div className="sos-dropdown sos-ws-dropdown">
              {WORKSPACES.map((ws) => (
                <button
                  type="button"
                  key={ws}
                  onClick={() => {
                    updateSettings({ ...settings, workspaceName: ws });
                    setWorkspaceMenuOpen(false);
                  }}
                >
                  <span>{ws}</span>
                  {settings.workspaceName === ws && <Check size={13} />}
                </button>
              ))}
            </div>
          )}
        </div>

        <nav>
          {NAV_GROUPS.map((group) => (
            <div className="nav-group" key={group.label}>
              <span className="nav-label">{group.label}</span>
              {group.items.map((item) => (
                <button
                  type="button"
                  className={view === item.id && !selectedStudent ? 'active' : ''}
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                >
                  <item.icon size={17} />
                  <span>{item.label}</span>
                  {item.id === 'ai' && pendingAI > 0 && (
                    <span className="nav-count">{pendingAI}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="help-button"
            onClick={() => setHelpOpen(true)}
          >
            <CircleHelp size={17} />
            <span>Help center</span>
          </button>
          <div
            className="coach-profile"
            onClick={() => handleNav('settings')}
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleNav('settings');
            }}
          >
            <span className="profile-mini">{settings.coachInitials}</span>
            <div>
              <strong>{settings.coachName}</strong>
              <small>{settings.coachRole}</small>
            </div>
            <MoreHorizontal size={16} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={19} />
            </button>
            <div className="breadcrumbs">
              <span onClick={() => handleNav('overview')} style={{ cursor: 'pointer' }}>
                SuccessOS
              </span>
              <span>/</span>
              <strong>{currentLabel}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="global-search" style={{ position: 'relative' }}>
              <Search size={16} />
              <input
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search students, records..."
              />
              {searchResults && (
                <div className="sos-search-popover card">
                  {searchResults.matchedStudents.length === 0 &&
                  searchResults.matchedInterventions.length === 0 &&
                  searchResults.matchedCases.length === 0 ? (
                    <div className="sos-search-empty">No matching records found.</div>
                  ) : (
                    <>
                      {searchResults.matchedStudents.map((s) => (
                        <button
                          type="button"
                          key={s.id}
                          className="sos-search-item"
                          onClick={() => {
                            openStudentProfile(s.id);
                            setGlobalSearch('');
                          }}
                        >
                          <strong>{s.name}</strong>
                          <small>
                            Student · {s.id} · {s.program}
                          </small>
                        </button>
                      ))}
                      {searchResults.matchedInterventions.map((i) => (
                        <button
                          type="button"
                          key={i.id}
                          className="sos-search-item"
                          onClick={() => {
                            handleNav('interventions');
                            setGlobalSearch('');
                          }}
                        >
                          <strong>{i.type}</strong>
                          <small>
                            Intervention · {i.studentName} · {i.status}
                          </small>
                        </button>
                      ))}
                      {searchResults.matchedCases.map((c) => (
                        <button
                          type="button"
                          key={c.id}
                          className="sos-search-item"
                          onClick={() => {
                            handleNav('support');
                            setGlobalSearch('');
                          }}
                        >
                          <strong>
                            {c.id} · {c.title}
                          </strong>
                          <small>
                            Support · {c.studentName} · {c.status}
                          </small>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="topbar-icon"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadNotifs > 0 && <span />}
              </button>

              {notifOpen && (
                <div className="sos-popover card">
                  <div className="sos-popover-head">
                    <strong>Notifications ({unreadNotifs})</strong>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        markAllNotificationsRead();
                        showToast('info', 'All notifications marked as read');
                      }}
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifications.map((n) => (
                    <button
                      type="button"
                      key={n.id}
                      className={`sos-notif-item ${n.read ? 'read' : ''}`}
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.studentId) {
                          openStudentProfile(n.studentId);
                        } else {
                          handleNav(n.targetView);
                        }
                      }}
                    >
                      <strong>{n.title}</strong>
                      <small>{n.detail}</small>
                      <time>{n.time}</time>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="topbar-profile"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
              >
                <span className="profile-mini">{settings.coachInitials}</span>
                <ChevronDown size={14} />
              </button>

              {profileMenuOpen && (
                <div className="sos-popover card" style={{ width: 200 }}>
                  <div className="sos-popover-head">
                    <div>
                      <strong>{settings.coachName}</strong>
                      <small style={{ display: 'block', color: '#94a3b8' }}>
                        {settings.coachRole}
                      </small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="sos-search-item"
                    onClick={() => handleNav('settings')}
                  >
                    <strong>Workspace settings</strong>
                    <small>Thresholds &amp; profile</small>
                  </button>
                  <button
                    type="button"
                    className="sos-search-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setHelpOpen(true);
                    }}
                  >
                    <strong>Help &amp; simulation info</strong>
                    <small>Frontend prototype guide</small>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <ToastBanner toast={toast} onClose={clearToast} />

        <div className="page-content">{renderPage()}</div>

        <div className="page-footer">
          <span>SuccessOS · Student success operations</span>
          <span>All data shown is fictional demonstration data · Frontend-only state</span>
        </div>
      </main>

      <GlobalModals />

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="SuccessOS Help Center"
        subtitle="Frontend demonstration & interactive workflow guide"
      >
        <div className="sos-help-copy">
          <p>
            All modules in this workspace run on shared React state initialized with centralized
            fictional mock data in <code>lib/mock-data.ts</code>.
          </p>
          <ul>
            <li>
              <strong>Students &amp; Profile:</strong> Add students with validation, search/filter/sort,
              verify observations, and log notes across all 8 profile tabs.
            </li>
            <li>
              <strong>AI Insights:</strong> Clearly labelled simulated insights using local mock
              thresholds. No external AI API is connected.
            </li>
            <li>
              <strong>Data Import Center:</strong> Select <code>.csv</code> files for instant local
              table preview, or <code>.xlsx</code>/images for local queue inspection. No files are
              uploaded to a backend.
            </li>
          </ul>
          <div className="sos-modal-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => setHelpOpen(false)}
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function SuccessOSApp() {
  return (
    <SuccessOSProvider>
      <ShellContent />
    </SuccessOSProvider>
  );
}
