import React from 'react';

export default function MetricsGrid({ metrics }) {
  return (
    <div className="metrics-grid">
      {metrics.map((m, idx) => (
        <div key={idx} className="metric-box">
          <div className="metric-label">{m.label}</div>
          <div className="metric-val">{m.value}</div>
        </div>
      ))}
    </div>
  );
}
