import React from 'react';

export default function StickySummaryBar({ totalText, timeText, onViewRecipe }) {
  return (
    <div className="sticky-summary-bar no-print">
      <div className="sticky-summary-info">
        <strong>{totalText}</strong>
        <span>Thời gian: {timeText}</span>
      </div>
      <button type="button" className="sticky-summary-btn" onClick={onViewRecipe}>
        Xem công thức &rarr;
      </button>
    </div>
  );
}
