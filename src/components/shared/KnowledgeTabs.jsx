import React from 'react';

export default function KnowledgeTabs({ tabs, activeId, onChange, children }) {
  return (
    <>
      <div className="kb-tabs no-print">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`kb-tab ${activeId === tab.id ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="kb-panel">{children}</div>
    </>
  );
}
