'use client';

import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  History,
  MessageSquare,
  Search,
  Sparkles,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { ActivityCategory } from '@/lib/types';
import { EmptyState, PageHeader } from './SharedUI';

export function ActivityView() {
  const { activities } = useSuccessOS();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ActivityCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((a) => {
      const matchQ = !q || `${a.title} ${a.detail} ${a.category}`.toLowerCase().includes(q);
      const matchCat = category === 'All' || a.category === category;
      return matchQ && matchCat;
    });
  }, [activities, query, category]);

  const iconFor = (cat: ActivityCategory) => {
    if (cat === 'Imports') return Upload;
    if (cat === 'Interventions') return ClipboardList;
    if (cat === 'Communication') return MessageSquare;
    if (cat === 'AI Simulation') return Sparkles;
    return TrendingUp;
  };

  return (
    <>
      <PageHeader
        eyebrow="Operations"
        title="Activity logs"
        description="A transparent record of coach actions, simulated AI runs, and data imports."
      />

      <div className="filter-bar">
        <div className="input-wrap">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activity title or student ID..."
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
        >
          <option value="All">All categories</option>
          <option value="Students">Students</option>
          <option value="Interventions">Interventions</option>
          <option value="Engagement">Engagement</option>
          <option value="Communication">Communication</option>
          <option value="Support">Support</option>
          <option value="Career">Career</option>
          <option value="Imports">Imports</option>
          <option value="AI Simulation">AI Simulation</option>
        </select>
        <span className="result-count">{filtered.length} events</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No matching activity logs"
          description="Try clearing your search or category filter."
        />
      ) : (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Workspace audit trail</h2>
              <p>Includes mock baseline events and every action taken in this session.</p>
            </div>
          </div>
          <div className="activity-list">
            {filtered.map((item) => {
              const Icon = iconFor(item.category);
              return (
                <div className="activity-item" key={item.id}>
                  <span className={`activity-icon ${item.tone}`}>
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>
                      {item.category} · {item.detail}
                    </small>
                  </div>
                  <time>{item.time}</time>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
