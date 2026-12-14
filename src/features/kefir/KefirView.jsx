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
  F1_FORMULAS,
  F2_PRESETS,
  calculateKefir
} from './kefirCalc';
import { KEFIR_KB_TABS } from './kefirKB';

export default function KefirView({ onCopy, onCreateReminder }) {
  const [subTab, setSubTab] = useState('setup');
  const [currentMode, setCurrentMode] = useState('f1_grains');

  // Mode 1: F1 Grains
  const [grainsGInput, setGrainsGInput] = useState('10');
  const [milkRatio, setMilkRatio] = useState(50);
  const [f1Env, setF1Env] = useState('split_fast');
  const [currentF1Formula, setCurrentF1Formula] = useState('m1_hybrid');
  const [m1FreshMilkInput, setM1FreshMilkInput] = useState('220');
  const [chkCandida, setChkCandida] = useState(false);
  const [chkWheyBoost, setChkWheyBoost] = useState(false);

  // Mode 2: F2 Cloning
  const [f1StarterInput, setF1StarterInput] = useState('200');
  const [f2FreshMilkInput, setF2FreshMilkInput] = useState('220');
  const [f2ProductType, setF2ProductType] = useState('spoon_no_fresh');
  const [f2SweetLevel, setF2SweetLevel] = useState('1.0');
  const [f2FatSource, setF2FatSource] = useState('nzmp');
  const [f2SweetSource, setF2SweetSource] = useState('condensed');

  // Mode 3: Business Plan
  const [bizStartInput, setBizStartInput] = useState('10');
  const [bizDoubleDays, setBizDoubleDays] = useState('8');
  const [bizKeepMotherInput, setBizKeepMotherInput] = useState('30');
  const [bizPricePer5gInput, setBizPricePer5gInput] = useState('45000');

  // Knowledge Base
  const [activeKB, setActiveKB] = useState('kb-diff');

  const setF1Preset = (g, ratio, formula) => {
    setGrainsGInput(String(g));
    setMilkRatio(ratio);
    if (formula === 'm1_hybrid') {
      const totalMl = g * ratio;
      const autoPouches = Math.max(1, Math.round(totalMl / 500));
      setM1FreshMilkInput(String(Math.min(totalMl, autoPouches * 220)));
    }
    setCurrentF1Formula(formula);
  };

  const applyF2Preset = (key) => {
    const p = F2_PRESETS[key];
    if (!p) return;
    setF1StarterInput(p.f1StarterInput);
    setF2FreshMilkInput(p.f2FreshMilkInput);
    setF2ProductType(p.f2ProductType);
    setF2SweetLevel(p.f2SweetLevel);
  };

  const calc = useMemo(
    () =>
      calculateKefir({
        currentMode,
        grainsGInput,
        milkRatio,
        f1Env,
        currentF1Formula,
        m1FreshMilkInput,
        chkCandida,
        chkWheyBoost,
        f1StarterInput,
        f2FreshMilkInput,
        f2ProductType,
        f2SweetLevel,
        f2FatSource,
        f2SweetSource,
        bizStartInput,
        bizDoubleDays,
        bizKeepMotherInput,
        bizPricePer5gInput
      }),
    [
      currentMode,
      grainsGInput,
      milkRatio,
      f1Env,
      currentF1Formula,
      m1FreshMilkInput,
      chkCandida,
      chkWheyBoost,
      f1StarterInput,
      f2FreshMilkInput,
      f2ProductType,
      f2SweetLevel,
      f2FatSource,
      f2SweetSource,
      bizStartInput,
      bizDoubleDays,
      bizKeepMotherInput,
      bizPricePer5gInput
    ]
  );

  const currentKB = KEFIR_KB_TABS.find((t) => t.id === activeKB) || KEFIR_KB_TABS[0];

  const metrics = [
    { label: calc.mLabel1, value: calc.outMetric1 },
    { label: calc.mLabel2, value: calc.outMetric2 },
    { label: calc.mLabel3, value: calc.outMetric3 },
    { label: calc.mLabel4, value: calc.outMetric4 }
  ];

  const handleOpenRecipe = () => {
    setSubTab('recipe');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const defaultReminderHours = currentMode === 'f1_grains' ? 14 : currentMode === 'f2_clone' ? 6 : 24;

  return (
    <div className="container">
      <AppHeader
        title="Công Cụ Tính, Làm Sữa Chua & Nhân Giống Nấm Kefir Sữa"
        subtitle="Hệ thống hóa quy trình F1 (Nuôi hạt ép đẻ), F2 (Nhân bản sữa chua úp ngược / Sữa chua uống) & Tối ưu kinh tế với Bột sữa New Zealand (NZMP)"
        pill="Lactose → Lactic Acid + CO₂ + Kefiran | Nhiệt độ vàng: 22–28°C | Tỷ lệ chuẩn: 1g nấm : 50mL sữa"
      />

      <div className="safety-banner">
        <strong>⚠️ 5 Nguyên tắc Sống Còn Bảo Vệ Con Giống Kefir:</strong>{' '}
        (1) <strong>Tuyệt đối không</strong> đổ nấm vào sữa nóng <strong>&gt; 32–35°C</strong> (luộc chín nấm).{' '}
        (2) <strong>Tránh kim loại phản ứng</strong> (nhôm, đồng, sắt, kẽm); rây nhựa hoặc <strong>Inox 304 chuẩn thực phẩm</strong> đều an toàn. Không rửa nấm bằng nước máy có Clo.{' '}
        (3) <strong>Không cho</strong> sữa đặc, đường cát, bột kem béo hay sữa có đường vào hũ đang ngâm hạt nấm gốc (F1).{' '}
        (4) Dùng <strong>hũ thủy tinh miệng rộng</strong> đậy khăn thoáng khí ở F1.{' '}
        (5) Với nấm phụ khoa <em>Candida</em>: <strong>Chỉ UỐNG</strong> (không bôi/thụt rửa), không thay thế thuốc đặc trị khi viêm cấp và làm ngọt bằng <strong>Cỏ ngọt Stevia / Inulin</strong>.
      </div>

      <MobileSubTabs activeSubTab={subTab} onChange={setSubTab} />

      <div className="main-grid">
        {/* LEFT COLUMN: INPUTS */}
        <div className={`card no-print ${subTab !== 'setup' ? 'mobile-hidden' : ''}`}>
          <h2>1. Thiết lập thông số mẻ Kefir</h2>

          <div className="mode-tabs mode-tabs-3">
            <button
              type="button"
              className={`mode-tab ${currentMode === 'f1_grains' ? 'active' : ''}`}
              onClick={() => setCurrentMode('f1_grains')}
            >
              1. Nuôi Hạt F1 &amp; Nhân Giống
            </button>
            <button
              type="button"
              className={`mode-tab ${currentMode === 'f2_clone' ? 'active' : ''}`}
              onClick={() => setCurrentMode('f2_clone')}
            >
              2. Nhân Bản F2 (Từ Sữa Cái)
            </button>
            <button
              type="button"
              className={`mode-tab ${currentMode === 'biz_plan' ? 'active' : ''}`}
              onClick={() => setCurrentMode('biz_plan')}
            >
              3. Dự Toán Đẻ Nhánh &amp; Bán Giống
            </button>
          </div>

          {currentMode === 'f1_grains' && (
            <div>
              <div className="form-group">
                <div className="form-label">
                  <span>Khối lượng hạt nấm Kefir đang có (Gram)</span>
                  <span className="val-badge">
                    {calc.grainsG} g (~{calc.tspGrains} thìa cà phê)
                  </span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="500"
                  step="0.5"
                  value={grainsGInput}
                  onChange={(e) => setGrainsGInput(e.target.value)}
                />
                <div className="preset-row">
                  <button type="button" className="preset-btn" onClick={() => setF1Preset(3, 60, 'm2_boost')}>
                    3g (1 hộp 180mL)
                  </button>
                  <button type="button" className="preset-btn" onClick={() => setF1Preset(5, 50, 'm2_boost')}>
                    5g (1 suất giống - 250mL)
                  </button>
                  <button type="button" className="preset-btn" onClick={() => setF1Preset(10, 50, 'm1_hybrid')}>
                    10g Tối ưu (1 bịch 220mL + NZMP = 500mL)
                  </button>
                  <button type="button" className="preset-btn" onClick={() => setF1Preset(20, 50, 'm1_hybrid')}>
                    20g (1 Lít sữa)
                  </button>
                  <button type="button" className="preset-btn" onClick={() => setF1Preset(30, 50, 'm3_nzmp')}>
                    30g (Lò đẻ giống 1.5L)
                  </button>
                </div>
              </div>

              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Tỷ lệ Sữa / 1g Nấm (mL/g)</span>
                    <span className="val-badge">1 : {milkRatio}</span>
                  </div>
                  <input
                    type="range"
                    min="25"
                    max="65"
                    step="5"
                    value={milkRatio}
                    onChange={(e) => setMilkRatio(Number(e.target.value))}
                  />
                  <div className="preset-row">
                    {[
                      { r: 35, l: '1:35 (Hồi sức)' },
                      { r: 50, l: '1:50 (Chuẩn vàng)' },
                      { r: 60, l: '1:60 (Ép đẻ/Mùa nóng)' }
                    ].map((p) => (
                      <button
                        key={p.r}
                        type="button"
                        className={`preset-btn ${milkRatio === p.r ? 'active' : ''}`}
                        onClick={() => setMilkRatio(p.r)}
                      >
                        {p.l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <div className="form-label">
                    <span>Nhiệt độ phòng &amp; Chế độ ủ</span>
                  </div>
                  <select value={f1Env} onChange={(e) => setF1Env(e.target.value)}>
                    <option value="split_fast">Tách dây chuyền 12–16h (Ép đẻ nhanh + Ít chua)</option>
                    <option value="std_warm">Ủ chuẩn 16–22h ở 25–28°C (Sánh đặc truyền thống)</option>
                    <option value="hot_summer">Mùa hè nóng 29–33°C (Đông cực nhanh 10–14h)</option>
                    <option value="cool_winter">Mùa lạnh / Phòng điều hòa 18–22°C (20–28h)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <div className="form-label">
                  <span>Chọn Công Thức Nền Sữa Nuôi Nấm (F1)</span>
                </div>
                <div className="nutrient-grid">
                  {F1_FORMULAS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`nut-option ${currentF1Formula === f.id ? 'selected' : ''}`}
                      onClick={() => setCurrentF1Formula(f.id)}
                    >
                      <div className="nut-title">{f.title}</div>
                      <div className="nut-sub">{f.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              {currentF1Formula === 'm1_hybrid' && (
                <div className="form-group form-box-highlight">
                  <div className="form-label">
                    <span>Số mL Sữa tươi không đường hiện có (Chế độ Tối ưu 10/10)</span>
                    <span className="val-badge">{calc.m1FreshHint}</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    step="10"
                    value={m1FreshMilkInput}
                    onChange={(e) => setM1FreshMilkInput(e.target.value)}
                  />
                  <div className="preset-row">
                    {[
                      { v: '0', l: '0 mL (Chỉ NZMP)' },
                      { v: '120', l: '120 mL' },
                      { v: '180', l: '180 mL (1 hộp)' },
                      { v: '220', l: '220 mL (1 bịch)' },
                      { v: '360', l: '360 mL (2 hộp)' },
                      { v: '440', l: '440 mL (2 bịch)' }
                    ].map((p) => (
                      <button
                        key={p.v}
                        type="button"
                        className={`preset-btn ${m1FreshMilkInput === p.v ? 'active' : ''}`}
                        onClick={() => setM1FreshMilkInput(p.v)}
                      >
                        {p.l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={chkCandida}
                  onChange={(e) => setChkCandida(e.target.checked)}
                />
                <div>
                  <strong>
                    Chế độ Hỗ trợ Nấm Phụ Khoa (<em>Candida</em>) — Làm ngọt GI = 0
                  </strong>
                  <br />
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.81rem' }}>
                    Tự động thêm hướng dẫn khử chua bằng Quế/Cam F2 và tạo ngọt bằng Cỏ ngọt Stevia / Bột Inulin / Sinh tố Bơ (không nạp đường đơn cho nấm Candida).
                  </span>
                </div>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={chkWheyBoost}
                  onChange={(e) => setChkWheyBoost(e.target.checked)}
                />
                <div>
                  <strong>Bổ sung 2% Whey Protein Isolate / Inulin (Tăng sinh khối tới 392% sau 30 ngày)</strong>
                  <br />
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.81rem' }}>
                    Định lượng chuẩn 2% w/v (20g/Lít) theo <em>Journal of Dairy Science (2011)</em> giúp tăng tốc dệt màng Kefiran.
                  </span>
                </div>
              </label>
            </div>
          )}

          {currentMode === 'f2_clone' && (
            <div>
              <div className="form-group">
                <div className="form-label">
                  <span>Chọn Mẫu Công Thức Nhân Bản F2 Nhanh (1 Chạm)</span>
                </div>
                <div className="preset-row" style={{ marginBottom: '12px' }}>
                  {Object.entries(F2_PRESETS).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      className="preset-btn"
                      onClick={() => applyF2Preset(key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Lượng Men Cái Kefir F1 đang có (mL)</span>
                    <span className="val-badge">{calc.f1Ml} mL (Quyết định tổng mẻ)</span>
                  </div>
                  <input
                    type="number"
                    min="30"
                    max="2000"
                    step="10"
                    value={f1StarterInput}
                    onChange={(e) => setF1StarterInput(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <div className="form-label">
                    <span>Sữa tươi không đường đang có (mL)</span>
                    <span className="val-badge">{calc.f2FreshBadge}</span>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    step="10"
                    value={f2FreshMilkInput}
                    onChange={(e) => setF2FreshMilkInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Loại thành phẩm F2 muốn làm</span>
                  </div>
                  <select value={f2ProductType} onChange={(e) => setF2ProductType(e.target.value)}>
                    <option value="spoon_no_fresh">Sữa chua ăn dẻo úp ngược (Chuẩn 1 Men F1 : 3 Nền sữa)</option>
                    <option value="spoon_fast_120">Sữa chua phô mai siêu tốc (Chuẩn 1 Men F1 : 1.2 Nền sữa)</option>
                    <option value="drink_yogurt">Sữa chua uống đóng chai (Chuẩn ~14–15% Men F1 / Tổng mẻ)</option>
                    <option value="direct_sweet">Pha ngọt ăn liền không cần ủ thêm (Trộn trực tiếp vào F1)</option>
                  </select>
                </div>
                <div className="form-group">
                  <div className="form-label">
                    <span>Mức độ ngọt mong muốn</span>
                    <span className="val-badge">{calc.f2SweetBadge}</span>
                  </div>
                  <select value={f2SweetLevel} onChange={(e) => setF2SweetLevel(e.target.value)}>
                    <option value="0.8">Ít ngọt (Dịu thanh)</option>
                    <option value="1.0">Ngọt vừa chuẩn vị (Khuyên dùng)</option>
                    <option value="1.25">Ngọt đậm đà (Trẻ em thích / Uống với đá)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <div className="form-label">
                  <span>Nguồn tạo béo &amp; độ sánh đặc (Thay thế Sữa bột NZMP)</span>
                  <span className="val-badge">{calc.f2FatSourceBadge}</span>
                </div>
                <select value={f2FatSource} onChange={(e) => setF2FatSource(e.target.value)}>
                  <option value="nzmp">
                    1. Dùng Bột sữa nguyên kem New Zealand (NZMP) — Chuẩn tạo khối Casein úp ngược
                  </option>
                  <option value="creamer_powder">
                    2. Thay sữa bột bằng Bột kem béo (B-One, MT35, Frima...) — Vị béo ngậy kiểu sữa chua túi
                  </option>
                  <option value="creamer_liquid">
                    3. Thay sữa bột bằng Sữa kem béo lỏng (Rich&apos;s lùn / Ice Hot / Whipping Cream) — Tự động trừ nước
                  </option>
                </select>
              </div>

              <div className="form-group">
                <div className="form-label">
                  <span>Nguồn tạo ngọt (Thay thế Sữa đặc)</span>
                  <span className="val-badge">{calc.f2SweetSourceBadge}</span>
                </div>
                <select value={f2SweetSource} onChange={(e) => setF2SweetSource(e.target.value)}>
                  <option value="condensed">1. Dùng Sữa đặc có đường (Ông Thọ - Công thức gốc tiện lợi)</option>
                  <option value="nzmp_sugar">
                    2. Thay Sữa đặc bằng Đường cát + Bù chất khô (theo nguồn sữa/kem béo đã chọn)
                  </option>
                  <option value="fresh_sugar">
                    3. Thay Sữa đặc bằng Sữa tươi nguyên kem (Lỏng) + Đường cát (Tự động trừ nước chống loãng)
                  </option>
                  <option value="stevia_inulin">
                    4. Không đường (GI = 0): Cỏ ngọt Stevia &amp; Bột Inulin (Kiêng đường / Keto / Hỗ trợ Candida)
                  </option>
                </select>
              </div>
            </div>
          )}

          {currentMode === 'biz_plan' && (
            <div>
              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Nấm giống khởi đầu (Gram)</span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    step="1"
                    value={bizStartInput}
                    onChange={(e) => setBizStartInput(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <div className="form-label">
                    <span>Tốc độ nhân đôi sinh khối (Ngày)</span>
                  </div>
                  <select value={bizDoubleDays} onChange={(e) => setBizDoubleDays(e.target.value)}>
                    <option value="8">8 ngày gấp đôi (Áp dụng đủ 5 kỹ thuật ép đẻ)</option>
                    <option value="10">10 ngày gấp đôi (Nuôi chuẩn Sữa tươi + Bột NZMP)</option>
                    <option value="14">14 ngày gấp đôi (Nuôi thông thường 24h/mẻ)</option>
                  </select>
                </div>
              </div>
              <div className="inline-2">
                <div className="form-group">
                  <div className="form-label">
                    <span>Số nấm mẹ giữ lại làm &quot;Lò đẻ&quot; (g)</span>
                  </div>
                  <input
                    type="number"
                    min="10"
                    max="200"
                    step="5"
                    value={bizKeepMotherInput}
                    onChange={(e) => setBizKeepMotherInput(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <div className="form-label">
                    <span>Giá bán 1 suất giống 5g (VNĐ)</span>
                  </div>
                  <input
                    type="number"
                    min="20000"
                    max="200000"
                    step="5000"
                    value={bizPricePer5gInput}
                    onChange={(e) => setBizPricePer5gInput(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: OUTPUTS */}
        <div className={`card ${subTab !== 'recipe' ? 'mobile-hidden' : ''}`}>
          <h2>2. Bảng Công Thức &amp; Định Lượng Chính Xác</h2>

          <div>
            {calc.alerts.map((al, idx) => (
              <div key={idx} className={`alert alert-${al.type}`} dangerouslySetInnerHTML={{ __html: al.html }} />
            ))}
          </div>

          <MetricsGrid metrics={metrics} />

          <TankVisual title={calc.tankTitle} layers={calc.tankLayers} />

          <RecipeList
            headers={['Thành phần nguyên liệu', 'Định lượng chuẩn', 'Quy đổi dễ đong & Ghi chú kỹ thuật']}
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
                  title:
                    currentMode === 'f1_grains'
                      ? `Lọc nấm Kefir F1 (${calc.outMetric1})`
                      : currentMode === 'f2_clone'
                        ? `Kiểm tra đông sữa chua F2 (${calc.outMetric1})`
                        : 'Kiểm tra tách giống Kefir',
                  hours: defaultReminderHours,
                  note: `${calc.mLabel3}: ${calc.outMetric3}`
                })
              }
            >
              ⏰ Đặt hẹn giờ
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              🖨️ In / Lưu PDF
            </button>
          </div>

          <AffiliateSpotlight productKey="nzmp" />
        </div>
      </div>

      {/* KNOWLEDGE BASE */}
      <div className={`card ${subTab !== 'kb' ? 'mobile-hidden' : ''}`}>
        <h2>3. Sổ Tay Khoa Học Toàn Tập (Đã rà soát đối chiếu tài liệu gốc)</h2>
        <KnowledgeTabs tabs={KEFIR_KB_TABS} activeId={activeKB} onChange={setActiveKB}>
          {currentKB.blocks.map((block, bIdx) =>
            block.type === 'table' ? (
              <div key={bIdx}>
                {block.heading && <h3>{block.heading}</h3>}
                <div className="table-scroll">
                  <table className="recipe-table">
                    <thead>
                      <tr>
                        {block.headers.map((h, i) => (
                          <th key={i}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} dangerouslySetInnerHTML={{ __html: cell }} />
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              block.sections.map((sec, sIdx) => (
                <div key={`${bIdx}-${sIdx}`}>
                  <h3>{sec.heading}</h3>
                  <ul>
                    {sec.items.map((item, iIdx) => (
                      <li key={iIdx} dangerouslySetInnerHTML={{ __html: item }} />
                    ))}
                  </ul>
                </div>
              ))
            )
          )}
        </KnowledgeTabs>
      </div>

      {subTab === 'setup' && (
        <StickySummaryBar
          totalText={`${calc.mLabel1.split('(')[0].trim()}: ${calc.outMetric1}`}
          timeText={calc.outMetric3}
          onViewRecipe={handleOpenRecipe}
        />
      )}
    </div>
  );
}
