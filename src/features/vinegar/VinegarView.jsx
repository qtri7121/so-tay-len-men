import React, { useMemo, useState } from 'react';
import AppHeader from '../../components/shared/AppHeader';
import MobileSubTabs from '../../components/shared/MobileSubTabs';
import StickySummaryBar from '../../components/shared/StickySummaryBar';
import MetricsGrid from '../../components/shared/MetricsGrid';
import TankVisual from '../../components/shared/TankVisual';
import RecipeList from '../../components/shared/RecipeList';
import KnowledgeTabs from '../../components/shared/KnowledgeTabs';
import AffiliateSpotlight from '../../components/shared/AffiliateSpotlight';
import {
  NUTRIENT_OPTIONS,
  FERM_ENV_OPTIONS,
  YEAST_DOSE_OPTIONS,
  calculateVinegar,
  fmtMl
} from './vinegarCalc';
import { VINEGAR_KB_TABS } from './vinegarKB';

export default function VinegarView({ onCopy, onCreateReminder }) {
  const [subTab, setSubTab] = useState('setup');
  const [mode, setMode] = useState('total');
  const [totalLiters, setTotalLiters] = useState('1.0');
  const [haveStarterL, setHaveStarterL] = useState('1.4');
  const [reserveL, setReserveL] = useState('0.2');
  const [starterPct, setStarterPct] = useState(20);
  const [targetAbv, setTargetAbv] = useState(6.2);
  const [stockAbv, setStockAbv] = useState('96');
  const [fermEnv, setFermEnv] = useState('air_warm');
  const [nutrient, setNutrient] = useState('yeast_sugar');
  const [yeastDose, setYeastDose] = useState(3.5);
  const [twoStageEthanol, setTwoStageEthanol] = useState(true);
  const [activeKB, setActiveKB] = useState('kb-swap');

  const calc = useMemo(
    () =>
      calculateVinegar({
        mode,
        totalLiters,
        haveStarterL,
        reserveL,
        starterPct,
        targetAbv,
        stockAbv,
        fermEnv,
        nutrient,
        yeastDose,
        twoStageEthanol
      }),
    [
      mode,
      totalLiters,
      haveStarterL,
      reserveL,
      starterPct,
      targetAbv,
      stockAbv,
      fermEnv,
      nutrient,
      yeastDose,
      twoStageEthanol
    ]
  );

  const applyCase4L = () => {
    setHaveStarterL('1.4');
    setReserveL('0.2');
    setStarterPct(30);
    setTargetAbv(5.8);
    setTwoStageEthanol(true);
  };

  const applyCase15L = () => {
    setHaveStarterL('1.4');
    setReserveL('0.75');
    setStarterPct(54);
    setTargetAbv(5.2);
    setTwoStageEthanol(false);
  };

  const currentKB = VINEGAR_KB_TABS.find((t) => t.id === activeKB) || VINEGAR_KB_TABS[0];

  const metrics = [
    { label: 'Tổng dịch lên men (V tổng)', value: fmtMl(calc.totalMl) },
    { label: 'Bình chứa tối thiểu (trống 25%)', value: `≥ ${calc.minJarL} L` },
    { label: 'Thời gian dự kiến hoàn thành', value: calc.estTime },
    { label: 'Độ chua thành phẩm ước tính', value: calc.estAcid }
  ];

  const handleOpenRecipe = () => {
    setSubTab('recipe');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container">
      <AppHeader
        title="Công Cụ Tính & Nuôi Giấm Nhanh Từ Ethanol 96%"
        subtitle="Tối ưu hóa vi khuẩn Acetobacter — từ phòng bếp tại nhà đến mô hình bán liên tục"
        pill="C₂H₅OH + O₂ → CH₃COOH + H₂O | Nhiệt độ vàng: 28–32°C | Cồn an toàn: 5–7% v/v"
      />

      <div className="safety-banner">
        <strong>⚠️ Bắt buộc về An toàn Thực phẩm:</strong> Chỉ dùng <strong>Ethanol thực phẩm 96%</strong> từ tinh bột/mía đạt chuẩn (QCVN 6-3:2010/BYT, không chất biến tính). <strong>Tuyệt đối không</strong> dùng cồn công nghiệp, cồn sát khuẩn pha methanol/isopropanol/MEK. Chỉ đựng trong <strong>thủy tinh, sành sứ hoặc inox 304/316</strong> (tránh nhôm, sắt, đồng, nhựa PET dùng lâu).
      </div>

      <MobileSubTabs activeSubTab={subTab} onChange={setSubTab} />

      <div className="main-grid">
        {/* LEFT: INPUTS */}
        <div className={`card no-print ${subTab !== 'setup' ? 'mobile-hidden' : ''}`}>
          <h2>1. Thiết lập thông số mẻ giấm</h2>

          <div className="mode-tabs">
            <button
              type="button"
              className={`mode-tab ${mode === 'total' ? 'active' : ''}`}
              onClick={() => setMode('total')}
            >
              Tính theo Tổng Lít muốn làm
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'propagate' ? 'active' : ''}`}
              onClick={() => setMode('propagate')}
            >
              Nhân giống từ Giấm sẵn có
            </button>
          </div>

          {mode === 'total' ? (
            <div className="form-group">
              <div className="form-label">
                <span>Tổng thể tích mẻ giấm muốn làm (Lít)</span>
                <span className="val-badge">{(parseFloat(totalLiters) || 1).toFixed(1)} L</span>
              </div>
              <input
                type="number"
                min="0.2"
                max="500"
                step="0.1"
                value={totalLiters}
                onChange={(e) => setTotalLiters(e.target.value)}
              />
              <div className="preset-row">
                {[
                  { v: '1', l: '1 L' },
                  { v: '1.2', l: '1.2 L (chai 1.5L)' },
                  { v: '2', l: '2 L' },
                  { v: '4', l: '4 L (bình 5L)' },
                  { v: '10', l: '10 L' },
                  { v: '20', l: '20 L' }
                ].map((p) => (
                  <button
                    key={p.v}
                    type="button"
                    className={`preset-btn ${Number(totalLiters) === Number(p.v) ? 'active' : ''}`}
                    onClick={() => setTotalLiters(p.v)}
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Giấm sống đang có (Lít)</span>
                  </div>
                  <input
                    type="number"
                    min="0.1"
                    max="100"
                    step="0.05"
                    value={haveStarterL}
                    onChange={(e) => setHaveStarterL(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <div className="form-label">
                    <span>Chắt riêng giữ lại ăn/dự phòng (Lít)</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.05"
                    value={reserveL}
                    onChange={(e) => setReserveL(e.target.value)}
                  />
                </div>
              </div>
              <div className="preset-row" style={{ marginTop: '-4px', marginBottom: '14px' }}>
                <button type="button" className="preset-btn" onClick={applyCase4L}>
                  Mẫu: 1.4L &rarr; giữ 0.2L, nhân ra 4L
                </button>
                <button type="button" className="preset-btn" onClick={applyCase15L}>
                  Mẫu: 1.4L &rarr; rút 0.75L, làm gọn chai 1.5L
                </button>
              </div>
            </div>
          )}

          <div className="inline-2">
            <div className="form-group">
              <div className="form-label">
                <span>Tỷ lệ Giấm cái sống (%)</span>
                <span className="val-badge">{starterPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                step="1"
                value={starterPct}
                onChange={(e) => setStarterPct(Number(e.target.value))}
              />
              <div className="preset-row">
                {[
                  { v: 10, l: '10% (Lab)' },
                  { v: 20, l: '20% (Chuẩn)' },
                  { v: 30, l: '30% (Nhân nhanh)' },
                  { v: 50, l: '50% (Gối đầu)' }
                ].map((p) => (
                  <button
                    key={p.v}
                    type="button"
                    className={`preset-btn ${starterPct === p.v ? 'active' : ''}`}
                    onClick={() => setStarterPct(p.v)}
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <div className="form-label">
                <span>Mục tiêu độ cồn dịch (% v/v)</span>
                <span className="val-badge">{targetAbv.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="4.5"
                max="8.5"
                step="0.1"
                value={targetAbv}
                onChange={(e) => setTargetAbv(Number(e.target.value))}
              />
              <div className="preset-row">
                {[
                  { v: 5.5, l: '5.5% (Êm, nhanh)' },
                  { v: 6.2, l: '6.2% (Chuẩn ~5.5% axit)' },
                  { v: 7.0, l: '7.0% (Chua gắt)' }
                ].map((p) => (
                  <button
                    key={p.v}
                    type="button"
                    className={`preset-btn ${targetAbv === p.v ? 'active' : ''}`}
                    onClick={() => setTargetAbv(p.v)}
                  >
                    {p.l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="inline-2">
            <div className="form-group">
              <div className="form-label">
                <span>Độ cồn nguyên liệu (%)</span>
              </div>
              <input
                type="number"
                min="40"
                max="99.9"
                step="0.5"
                value={stockAbv}
                onChange={(e) => setStockAbv(e.target.value)}
              />
            </div>
            <div className="form-group">
              <div className="form-label">
                <span>Chế độ Oxy &amp; Nhiệt độ</span>
              </div>
              <select value={fermEnv} onChange={(e) => setFermEnv(e.target.value)}>
                {FERM_ENV_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <div className="form-label">
              <span>Chọn nguồn Dinh dưỡng thay thế (cho dịch mới)</span>
            </div>
            <div className="nutrient-grid">
              {NUTRIENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`nut-option ${nutrient === opt.id ? 'selected' : ''}`}
                  onClick={() => setNutrient(opt.id)}
                >
                  <div className="nut-title">{opt.title}</div>
                  <div className="nut-sub">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {nutrient === 'yeast_sugar' && (
            <div className="form-group">
              <div className="form-label">
                <span>Mức liều men bánh mì khô</span>
              </div>
              <select value={yeastDose} onChange={(e) => setYeastDose(Number(e.target.value))}>
                {YEAST_DOSE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <label className="check-row">
            <input
              type="checkbox"
              checked={twoStageEthanol}
              onChange={(e) => setTwoStageEthanol(e.target.checked)}
            />
            <div>
              <strong>Châm cồn 2 nhịp (Fed-batch): Ngày 1 (~3% cồn) + Ngày 3–4 (phần còn lại)</strong>
              <br />
              <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                Giúp <em>Acetobacter</em> không bị sốc cồn, đánh thức giấm cũ cực nhanh.
              </span>
            </div>
          </label>
        </div>

        {/* RIGHT: OUTPUTS */}
        <div className={`card ${subTab !== 'recipe' ? 'mobile-hidden' : ''}`}>
          <h2>2. Công thức &amp; Định lượng chính xác</h2>

          <div>
            {calc.alerts.map((al, idx) => (
              <div key={idx} className={`alert alert-${al.type}`} dangerouslySetInnerHTML={{ __html: al.html }} />
            ))}
          </div>

          <MetricsGrid metrics={metrics} />

          <TankVisual
            title="Cấu trúc bình (chừa 25% trống chống trào bọt):"
            layers={calc.tankLayers}
          />

          <RecipeList
            headers={['Thành phần', 'Định lượng', 'Quy đổi dễ đong & Ghi chú']}
            rows={calc.rows}
          />

          <h3 className="steps-heading">Quy trình thực hiện từng bước</h3>
          <ol className="steps-list">
            {calc.steps.map((stepHtml, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: stepHtml }} />
            ))}
          </ol>

          <div className="action-bar no-print">
            <button type="button" className="btn btn-primary" onClick={() => onCopy(calc.plainTextRecipe)}>
              📋 Sao chép công thức
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                onCreateReminder({
                  title: `Giấm nhanh ${fmtMl(calc.totalMl)}`,
                  hours: twoStageEthanol ? 72 : 168,
                  note: twoStageEthanol
                    ? 'Kiểm tra & châm cồn nhịp 2 (Ngày 3–4)'
                    : `Kiểm tra thu hoạch giấm (${calc.estTime})`
                })
              }
            >
              ⏰ Đặt hẹn giờ
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              🖨️ In / Lưu PDF
            </button>
          </div>

          <AffiliateSpotlight productKey="rawSugar" />
        </div>
      </div>

      {/* KNOWLEDGE BASE */}
      <div className={`card ${subTab !== 'kb' ? 'mobile-hidden' : ''}`}>
        <h2>3. Cẩm nang khoa học &amp; Xử lý sự cố (Tổng hợp toàn phiên)</h2>
        <KnowledgeTabs tabs={VINEGAR_KB_TABS} activeId={activeKB} onChange={setActiveKB}>
          {currentKB.type === 'table' ? (
            <div className="table-scroll">
              <table className="recipe-table">
                <thead>
                  <tr>
                    {currentKB.headers.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentKB.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} dangerouslySetInnerHTML={{ __html: cell }} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            currentKB.sections.map((sec, sIdx) => (
              <div key={sIdx}>
                <h3>{sec.heading}</h3>
                <ul>
                  {sec.items.map((item, iIdx) => (
                    <li key={iIdx} dangerouslySetInnerHTML={{ __html: item }} />
                  ))}
                </ul>
              </div>
            ))
          )}
        </KnowledgeTabs>
      </div>

      {subTab === 'setup' && (
        <StickySummaryBar
          totalText={`Mẻ giấm: ${fmtMl(calc.totalMl)} (Bình ≥ ${calc.minJarL} L)`}
          timeText={calc.estTime}
          onViewRecipe={handleOpenRecipe}
        />
      )}
    </div>
  );
}
