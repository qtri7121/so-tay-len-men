import React from 'react';

export default function AppHeader({ title, subtitle, pill }) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
      <div className="app-header-sub">{subtitle}</div>
      {pill && <div className="chem-pill">{pill}</div>}
    </header>
  );
}
