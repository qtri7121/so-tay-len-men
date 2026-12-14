import React from 'react';

const NAV_ITEMS = [
  { id: 'vinegar', label: 'Giấm Nhanh', icon: '🍶' },
  { id: 'kefir', label: 'Nấm Kefir', icon: '🥛' },
  { id: 'reminders', label: 'Hẹn Giờ', icon: '⏰' }
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav className="bottom-nav no-print" aria-label="Điều hướng chính">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`bottom-nav-btn ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
          aria-current={activeTab === item.id ? 'page' : undefined}
        >
          <span className="bottom-nav-icon" aria-hidden="true">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
