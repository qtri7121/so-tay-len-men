import React from 'react';

export default function TankVisual({ title, layers }) {
  return (
    <div className="tank-wrap">
      <div className="tank-jar" title="Minh họa cấu trúc bình ủ (chừa ~25% thoáng khí)">
        {layers.map((layer, idx) => (
          <div
            key={idx}
            className="tank-layer"
            style={{
              height: `${Math.max(0, layer.heightPct)}%`,
              background: layer.color
            }}
          />
        ))}
      </div>
      <div className="tank-legend">
        <strong>{title}</strong>
        {layers.map((layer, idx) => (
          <div key={idx} className="legend-item">
            <span
              className="dot"
              style={{
                background: layer.color,
                border: layer.border || 'none'
              }}
            />
            <span>{layer.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
