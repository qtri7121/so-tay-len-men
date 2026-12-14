import React from 'react';

const SUB_TABS = [
  { id: 'setup', label: '1. Thiết lập' },
  { id: 'recipe', label: '2. Công thức' },
  { id: 'kb', label: '3. Cẩm nang' }
];

export default function MobileSubTabs({ activeSubTab, onChange }) {
  return (
    <div className="mobile-subtabs no-print" role="tablist" aria-label="Phân mục">
      {SUB_TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={activeSubTab === t.id}
          className={`subtab-btn ${activeSubTab === t.id ? 'active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
