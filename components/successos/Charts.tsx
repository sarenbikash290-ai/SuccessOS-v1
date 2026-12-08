'use client';

import React from 'react';

export function AttendanceChart({
  timeframe = 'Weekly',
}: {
  timeframe?: 'Weekly' | 'Monthly' | 'This term';
}) {
  const series =
    timeframe === 'Monthly'
      ? {
          points: '0,68 46,56 92,52 138,44 184,38 230,30 276,24 324,18',
          labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
          dotX: 276,
          dotY: 24,
        }
      : timeframe === 'This term'
      ? {
          points: '0,76 54,68 108,60 162,48 216,35 270,29 324,20',
          labels: ['Wk 1', 'Wk 3', 'Wk 5', 'Wk 7', 'Wk 9', 'Wk 11'],
          dotX: 270,
          dotY: 29,
        }
      : {
          points: '0,72 36,61 72,65 108,44 144,48 180,34 216,39 252,21 288,26 324,15',
          labels: ['Oct 02', 'Oct 09', 'Oct 16', 'Oct 23', 'Oct 30', 'Nov 06'],
          dotX: 252,
          dotY: 21,
        };

  return (
    <div className="chart-shell">
      <div className="chart-labels">
        <span>90%</span>
        <span>80%</span>
        <span>70%</span>
        <span>60%</span>
      </div>
      <svg
        className="line-chart"
        viewBox="0 0 324 96"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${timeframe} attendance trend`}
      >
        <defs>
          <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity=".2" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[16, 40, 64, 88].map((y) => (
          <line
            key={y}
            x1="0"
            x2="324"
            y1={y}
            y2={y}
            stroke="#e7edf5"
            strokeDasharray="3 4"
          />
        ))}
        <polyline points={`0,96 ${series.points} 324,96`} fill="url(#areaFill)" stroke="none" />
        <polyline
          points={series.points}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={series.dotX} cy={series.dotY} r="4" fill="#fff" stroke="#2563eb" strokeWidth="2" />
      </svg>
      <div className="chart-x">
        {series.labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export function AcademicChart({
  timeframe = 'This term',
}: {
  timeframe?: 'This term' | 'Last 30 days' | 'All time';
}) {
  const data =
    timeframe === 'Last 30 days'
      ? [
          { name: 'FSD', value: 80, tone: 'blue' },
          { name: 'Data', value: 72, tone: 'green' },
          { name: 'Design', value: 86, tone: 'orange' },
          { name: 'PM', value: 79, tone: 'navy' },
        ]
      : timeframe === 'All time'
      ? [
          { name: 'FSD', value: 76, tone: 'blue' },
          { name: 'Data', value: 68, tone: 'green' },
          { name: 'Design', value: 82, tone: 'orange' },
          { name: 'PM', value: 74, tone: 'navy' },
        ]
      : [
          { name: 'FSD', value: 78, tone: 'blue' },
          { name: 'Data', value: 69, tone: 'green' },
          { name: 'Design', value: 84, tone: 'orange' },
          { name: 'PM', value: 75, tone: 'navy' },
        ];

  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-group" key={item.name}>
          <div className="bar-track">
            <div className={`bar-fill ${item.tone}`} style={{ height: `${item.value}%` }}>
              <span>{item.value}</span>
            </div>
          </div>
          <small>{item.name}</small>
        </div>
      ))}
    </div>
  );
}
