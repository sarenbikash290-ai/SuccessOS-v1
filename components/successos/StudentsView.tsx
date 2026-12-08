'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Plus, Search, SlidersHorizontal, Users, X } from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { PROGRAMS } from '@/lib/mock-data';
import { EmptyState, PageHeader, StatusPill } from './SharedUI';

type SortOption =
  | 'name-asc'
  | 'attendance-asc'
  | 'attendance-desc'
  | 'academic-asc'
  | 'academic-desc';

export function StudentsView() {
  const {
    students,
    studentsLoading,
    studentsError,
    refreshStudents,
    openStudentProfile,
    setAddStudentOpen,
    settings,
  } = useSuccessOS();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [program, setProgram] = useState('All programs');
  const [engagement, setEngagement] = useState('All engagement');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = students.filter((student) => {
      const matchesQuery =
        !q ||
        `${student.name} ${student.id} ${student.program} ${student.focus}`
          .toLowerCase()
          .includes(q);
      const matchesStatus = status === 'All statuses' || student.status === status;
      const matchesProgram = program === 'All programs' || student.program === program;
      const matchesEngagement =
        engagement === 'All engagement' || student.engagement === engagement;
      return matchesQuery && matchesStatus && matchesProgram && matchesEngagement;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'attendance-asc') return (a.attendance ?? 999) - (b.attendance ?? 999);
      if (sortBy === 'attendance-desc') return (b.attendance ?? -1) - (a.attendance ?? -1);
      if (sortBy === 'academic-asc') return (a.academic ?? 999) - (b.academic ?? 999);
      if (sortBy === 'academic-desc') return (b.academic ?? -1) - (a.academic ?? -1);
      return a.name.localeCompare(b.name);
    });
  }, [students, query, status, program, engagement, sortBy]);

  const hasActiveFilters =
    query !== '' ||
    status !== 'All statuses' ||
    program !== 'All programs' ||
    engagement !== 'All engagement';

  const clearFilters = () => {
    setQuery('');
    setStatus('All statuses');
    setProgram('All programs');
    setEngagement('All engagement');
    setSortBy('name-asc');
  };

  return (
    <>
      <PageHeader
        eyebrow="Student success"
        title="Students"
        description="Monitor and manage your assigned student cohort."
        action={
          <button
            type="button"
            className="primary-button"
            onClick={() => setAddStudentOpen(true)}
          >
            <Plus size={16} /> Add student
          </button>
        }
      />

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, student ID, or program"
          />
          {query && (
            <button
              type="button"
              className="icon-button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>All statuses</option>
          <option>Critical</option>
          <option>Needs attention</option>
          <option>Improving</option>
          <option>On track</option>
        </select>
        <button
          type="button"
          className={`filter-button ${showMoreFilters ? 'active' : ''}`}
          onClick={() => setShowMoreFilters((prev) => !prev)}
        >
          <SlidersHorizontal size={16} /> More filters
        </button>
        <span className="result-count">{filtered.length} students</span>
      </div>

      {showMoreFilters && (
        <div className="card sos-subfilter-bar">
          <label>
            Program
            <select value={program} onChange={(e) => setProgram(e.target.value)}>
              <option>All programs</option>
              {PROGRAMS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Engagement
            <select value={engagement} onChange={(e) => setEngagement(e.target.value)}>
              <option>All engagement</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </label>
          <label>
            Sort by
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)}>
              <option value="name-asc">Name (A → Z)</option>
              <option value="attendance-asc">Attendance (Low → High)</option>
              <option value="attendance-desc">Attendance (High → Low)</option>
              <option value="academic-asc">Academic (Low → High)</option>
              <option value="academic-desc">Academic (High → Low)</option>
            </select>
          </label>
          {hasActiveFilters && (
            <button type="button" className="text-button" onClick={clearFilters}>
              Reset filters
            </button>
          )}
        </div>
      )}

      {studentsLoading ? (
        <div className="card empty-panel">
          <h2>Loading students...</h2>
          <p>Fetching cohort records from the SuccessOS backend.</p>
        </div>
      ) : studentsError ? (
        <EmptyState
          icon={Users}
          title="Unable to load students"
          description={studentsError}
          action={
            <button type="button" className="primary-button" onClick={() => void refreshStudents()}>
              Retry
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching students"
          description="Try adjusting your search query or status/program filters."
          action={
            <button type="button" className="secondary-button" onClick={clearFilters}>
              Clear all filters
            </button>
          }
        />
      ) : (
        <div className="student-grid">
          {filtered.map((student) => (
            <button
              type="button"
              className="student-card"
              key={student.id}
              onClick={() => openStudentProfile(student.id)}
            >
              <div className="student-card-top">
                <span className="avatar large" style={{ background: student.color }}>
                  {student.initials}
                </span>
                <StatusPill status={student.status} />
              </div>
              <div className="student-card-name">
                <strong>{student.name}</strong>
                <span>{student.id}</span>
              </div>
              <p>{student.program}</p>
              <div className="student-card-metrics">
                <div>
                  <span>Attendance</span>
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
                </div>
                <div>
                  <span>Academic</span>
                  <strong>{student.academic !== null ? `${student.academic}%` : 'N/A'}</strong>
                </div>
                <div>
                  <span>Engagement</span>
                  <strong className={`engagement-text ${student.engagement.toLowerCase()}`}>
                    {student.engagement}
                  </strong>
                </div>
              </div>
              <div className="student-card-footer">
                <span>
                  Last interaction <strong>{student.lastInteraction}</strong>
                </span>
                <ArrowUpRight size={16} />
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
