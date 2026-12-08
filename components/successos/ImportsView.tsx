'use client';

import React, { ChangeEvent, useState } from 'react';
import {
  Check,
  Download,
  FileImage,
  FileSpreadsheet,
  RefreshCw,
  ShieldAlert,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react';
import { useSuccessOS } from '@/context/SuccessOSContext';
import { ImportFileRecord } from '@/lib/types';
import { PageHeader } from './SharedUI';

function parseCsvPreview(text: string): { headers: string[]; rows: string[][]; totalRows: number } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [], totalRows: 0 };

  const splitLine = (line: string) =>
    line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));

  const headers = splitLine(lines[0]);
  const dataLines = lines.slice(1);
  const rows = dataLines.slice(0, 6).map(splitLine);
  return { headers, rows, totalRows: dataLines.length };
}

export function ImportsView() {
  const { students, importHistory, recordSimulatedImport } = useSuccessOS();

  const [queuedFiles, setQueuedFiles] = useState<ImportFileRecord[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'STU-001');
  const [category, setCategory] = useState('SPI');
  const [showWarning, setShowWarning] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(event.target.files || []);
    if (fileList.length === 0) return;
    setError('');

    const processed: ImportFileRecord[] = [];
    for (const file of fileList) {
      if (file.size > 10 * 1024 * 1024) {
        setError(`${file.name} exceeds the 10 MB limit.`);
        continue;
      }

      const lower = file.name.toLowerCase();
      const id = `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const sizeStr = `${Math.max(1, Math.round(file.size / 1024))} KB`;

      if (lower.endsWith('.csv')) {
        const text = await file.text();
        const parsed = parseCsvPreview(text);
        processed.push({
          id,
          name: file.name,
          size: sizeStr,
          kind: 'csv',
          studentId: selectedStudentId,
          category,
          status: 'Awaiting review',
          uploadedAt: 'Just now',
          previewHeaders: parsed.headers,
          previewRows: parsed.rows,
          totalRows: parsed.totalRows,
        });
      } else if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
        processed.push({
          id,
          name: file.name,
          size: sizeStr,
          kind: 'excel',
          studentId: selectedStudentId,
          category,
          status: 'Awaiting review',
          uploadedAt: 'Just now',
        });
      } else {
        const imageUrl = URL.createObjectURL(file);
        processed.push({
          id,
          name: file.name,
          size: sizeStr,
          kind: 'image',
          studentId: selectedStudentId,
          category,
          status: 'Awaiting review',
          uploadedAt: 'Just now',
          imageUrl,
        });
      }
    }

    if (processed.length > 0) {
      setQueuedFiles((prev) => [...processed, ...prev]);
      setActivePreviewId(processed[0].id);
    }
    event.target.value = '';
  };

  const removeQueued = (id: string) => {
    setQueuedFiles((prev) => prev.filter((f) => f.id !== id));
    if (activePreviewId === id) setActivePreviewId(null);
  };

  const simulateApprove = () => {
    if (queuedFiles.length === 0) return;
    recordSimulatedImport(queuedFiles);
    setQueuedFiles([]);
    setActivePreviewId(null);
  };

  const activePreview =
    queuedFiles.find((f) => f.id === activePreviewId) || queuedFiles[0] || null;

  const stepStage = queuedFiles.length === 0 ? 0 : 4;

  return (
    <>
      <PageHeader
        eyebrow="Operations"
        title="Data import center"
        description="Preview CSV/Excel spreadsheets and LMS screenshots locally before any backend upload."
        action={
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowHistory((prev) => !prev)}
          >
            <Download size={15} /> {showHistory ? 'Hide history' : `Import history (${importHistory.length})`}
          </button>
        }
      />

      {showWarning && (
        <div className="import-warning">
          <ShieldAlert size={18} />
          <div>
            <strong>Frontend simulation — no backend upload</strong>
            <p>
              CSV files are parsed locally in your browser for preview. Files are not uploaded to a
              server or Supabase yet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowWarning(false)}
            aria-label="Dismiss simulation notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && <div className="sos-form-error" style={{ marginBottom: 15 }}>{error}</div>}

      <div className="import-grid">
        <section className="card upload-card">
          <div className="upload-zone">
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.png,.jpg,.jpeg"
              multiple
              onChange={handleFiles}
            />
            <span className="upload-icon">
              <UploadCloud size={24} />
            </span>
            <h2>Select CSV, Excel, or LMS screenshots</h2>
            <p>Drag and drop or browse CSV, XLSX, XLS, PNG, JPG, and JPEG files.</p>
            <span className="upload-limit">Maximum 10 MB per file · Local preview only</span>
            <span className="primary-button">
              <Upload size={15} /> Choose files
            </span>
          </div>
          <div className="import-fields">
            <label>
              Assign to student
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Import category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>SPI</option>
                <option>Attendance CSV</option>
                <option>Assessment Export</option>
                <option>Home</option>
                <option>Curriculum</option>
                <option>GRIT</option>
                <option>Live Classes</option>
              </select>
            </label>
          </div>
        </section>

        <section className="card workflow-card">
          <div className="card-heading">
            <div>
              <h2>Import workflow</h2>
              <p>Source files move through local preview and coach review.</p>
            </div>
            <span className="simulated">Simulation</span>
          </div>
          <div className="workflow-steps">
            {[
              'File selected locally',
              'Format validated',
              'Local preview generated',
              'Mapped to cohort schema',
              'Ready for coach review',
              'Simulated import complete',
            ].map((step, index) => {
              const isDone = index < stepStage;
              const isCurrent = index === stepStage && queuedFiles.length > 0;
              return (
                <div
                  className={isDone ? 'done' : isCurrent ? 'current' : ''}
                  key={step}
                >
                  <span>
                    {isDone ? (
                      <Check size={13} />
                    ) : isCurrent ? (
                      <RefreshCw size={13} />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <strong>{step}</strong>
                  <small>{isDone ? 'Complete' : isCurrent ? 'In review' : 'Waiting'}</small>
                </div>
              );
            })}
          </div>
          {queuedFiles.length > 0 && (
            <button
              type="button"
              className="primary-button full-width"
              onClick={simulateApprove}
            >
              <Check size={15} /> Approve &amp; complete simulated import ({queuedFiles.length})
            </button>
          )}
        </section>
      </div>

      <section className="card" style={{ padding: 18, marginBottom: 15 }}>
        <div className="card-heading">
          <div>
            <h2>Queued files &amp; preview</h2>
            <p>Select a queued CSV or image to inspect its contents locally.</p>
          </div>
          <span className="count-badge">{queuedFiles.length}</span>
        </div>

        {queuedFiles.length === 0 ? (
          <div className="empty-inline">
            <FileSpreadsheet size={20} />
            <span>
              No files selected yet. Choose a CSV, Excel, or image file to begin a simulated review.
            </span>
          </div>
        ) : (
          <>
            <div className="file-list">
              {queuedFiles.map((file) => (
                <div
                  className={`file-row ${activePreview?.id === file.id ? 'sos-file-active' : ''}`}
                  key={file.id}
                  onClick={() => setActivePreviewId(file.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <span className="file-icon">
                    {file.kind === 'image' ? (
                      <FileImage size={17} />
                    ) : (
                      <FileSpreadsheet size={17} />
                    )}
                  </span>
                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {file.size} · {file.studentId} · {file.category}
                      {typeof file.totalRows === 'number' ? ` · ${file.totalRows} rows` : ''}
                    </small>
                  </div>
                  <span className="unverified">{file.status}</span>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeQueued(file.id);
                    }}
                    aria-label={`Remove ${file.name}`}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>

            {activePreview && (
              <div className="sos-preview-panel">
                <div className="card-heading" style={{ marginBottom: 10 }}>
                  <div>
                    <h2>Local preview: {activePreview.name}</h2>
                    <p>
                      {activePreview.kind === 'csv'
                        ? `Showing first ${activePreview.previewRows?.length || 0} of ${
                            activePreview.totalRows || 0
                          } rows`
                        : activePreview.kind === 'excel'
                        ? 'Excel spreadsheet detected (binary .xlsx/.xls preview requires backend parser; export as .csv for instant table preview)'
                        : 'Image snapshot preview'}
                    </p>
                  </div>
                </div>

                {activePreview.kind === 'csv' && activePreview.previewHeaders && (
                  <div className="table-wrap" style={{ margin: 0 }}>
                    <table>
                      <thead>
                        <tr>
                          {activePreview.previewHeaders.map((h, i) => (
                            <th key={`${h}-${i}`}>{h || `Column ${i + 1}`}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(activePreview.previewRows || []).map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activePreview.kind === 'image' && activePreview.imageUrl && (
                  <div style={{ marginTop: 8 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activePreview.imageUrl}
                      alt={activePreview.name}
                      style={{
                        maxHeight: 240,
                        borderRadius: 10,
                        border: '1px solid #e7edf5',
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {showHistory && (
        <section className="card" style={{ padding: 18 }}>
          <div className="card-heading">
            <div>
              <h2>Simulated import history</h2>
              <p>Previously reviewed imports in this session and demonstration log.</p>
            </div>
          </div>
          <div className="file-list">
            {importHistory.map((item) => (
              <div className="file-row" key={item.id}>
                <span className="file-icon">
                  <FileSpreadsheet size={17} />
                </span>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.size} · {item.studentId} · {item.category} · {item.uploadedAt}
                  </small>
                </div>
                <span className="verified">{item.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
