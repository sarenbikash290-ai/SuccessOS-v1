'use client';

import React, { useEffect } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Info, Users, X } from 'lucide-react';
import { Status } from '@/lib/types';

export function statusStyle(status: Status) {
  if (status === 'Critical') return 'status-critical';
  if (status === 'Needs attention') return 'status-warning';
  if (status === 'Improving') return 'status-improving';
  return 'status-success';
}

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`status-pill ${statusStyle(status)}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  tone,
  trend,
}: {
  label: string;
  value: string;
  helper: string;
  icon: typeof Users;
  tone: string;
  trend?: string;
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={18} strokeWidth={2.2} />
      </div>
      <div className="metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{helper}</small>
      </div>
      {trend && (
        <span className="metric-trend">
          <ArrowUpRight size={13} /> {trend}
        </span>
      )}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <div className="eyebrow">{eyebrow || 'Workspace'}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = 520,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sos-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="sos-modal card"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sos-modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>
        <div className="sos-modal-body">{children}</div>
      </div>
    </div>
  );
}

export function ToastBanner({
  toast,
  onClose,
}: {
  toast: {
    tone: 'success' | 'error' | 'info';
    text: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  const Icon =
    toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;

  return (
    <div className={`sos-toast ${toast.tone}`} role="status" aria-live="polite">
      <Icon size={16} />
      <span>{toast.text}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          className="sos-toast-action"
          onClick={() => {
            toast.onAction?.();
            onClose();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
      <button type="button" className="icon-button" onClick={onClose} aria-label="Dismiss notification">
        <X size={14} />
      </button>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Users;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card empty-panel">
      <div className="empty-icon">
        <Icon size={20} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}
