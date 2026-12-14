export function fmtMl(ml) {
  if (ml >= 1000) return `${Math.round(ml).toLocaleString('vi-VN')} mL (${(ml / 1000).toFixed(2)} L)`;
  return `${Math.round(ml).toLocaleString('vi-VN')} mL`;
}

export function fmtG(g) {
  if (g < 10) return `${g.toFixed(1)} g`;
  return `${Math.round(g).toLocaleString('vi-VN')} g`;
}

export function fmtVnd(vnd) {
  return `${Math.round(vnd / 100) * 100}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
}

export function spoonNzmp(g) {
  const tbsp = g / 10.0;
  if (tbsp < 1) return `~${(g / 3.5).toFixed(1)} thìa cà phê đầy`;
  return `~${tbsp.toFixed(1)} muỗng canh gạt ngang`;
}

export function spoonCond(g) {
  const tbsp = g / 18.0;
  return `~${tbsp.toFixed(1)} muỗng canh ăn phở đầy`;
}

export function spoonSugar(g) {
  const tbsp = g / 12.0;
  if (tbsp < 1) return `~${(g / 4.0).toFixed(1)} thìa cà phê`;
  return `~${tbsp.toFixed(1)} muỗng canh đường cát`;
}

function stripTags(str) {
  return String(str).replace(/<[^>]+>/g, '');
}

export const F1_FORMULAS = [
  {
    id: 'm1_hybrid',
    title: '🏆 Tối Ưu 10/10: Sữa Tươi Bịch 220mL + Bột NZMP',
    sub: 'Hạ nhiệt tức thì, đặc mịn, chủ động lượng sữa tươi sẵn có'
  },
  {
    id: 'm2_boost',
    title: '🚀 Siêu Tăng Trọng: Sữa Tươi + Bột NZMP Bổ Sung',
    sub: 'Pha thêm ~15–20g bột NZMP/500mL sữa tươi để kích đẻ & đặc úp ngược'
  },
  {
    id: 'm3_nzmp',
    title: '💰 Siêu Tiết Kiệm: 100% Bột Sữa NZMP + Nước Ấm',
    sub: 'Rẻ số 1 (~22.8k/Lít), pha nước ấm 45–50°C nghỉ 20 phút khử bọt'
  },
  {
    id: 'm4_pure',
    title: '🥛 Thuần 100% Sữa Tươi Không Đường',
    sub: 'Nhanh gọn nhất (dùng hộp 180mL, bịch 220mL hoặc hộp 1L)'
  }
];

export const F2_PRESETS = {
  no_fresh_900: {
    label: 'Mẫu A: 200mL F1 → ~900mL Sữa chua dẻo (Không sữa tươi)',
    f1StarterInput: '200',
    f2FreshMilkInput: '0',
    f2ProductType: 'spoon_no_fresh',
    f2SweetLevel: '1.0'
  },
  with_120_fast: {
    label: 'Mẫu B: 100mL F1 + 120mL Sữa tươi (Ra ~250mL siêu tốc)',
    f1StarterInput: '100',
    f2FreshMilkInput: '120',
    f2ProductType: 'spoon_fast_120',
    f2SweetLevel: '1.0'
  },
  with_120_max: {
    label: 'Mẫu C: 100mL F1 + 120mL Sữa tươi + Bột/Kem (Ra ~450mL úp ngược)',
    f1StarterInput: '100',
    f2FreshMilkInput: '120',
    f2ProductType: 'spoon_no_fresh',
    f2SweetLevel: '1.0'
  },
  std_1000: {
    label: 'Mẫu D: 200mL F1 + 600mL Sữa tươi (Ra ~920mL = 9 hũ)',
    f1StarterInput: '200',
    f2FreshMilkInput: '600',
    f2ProductType: 'spoon_no_fresh',
    f2SweetLevel: '1.0'
  },
  drink_2200: {
    label: 'Mẫu E: 300mL F1 → ~2.1 Lít Sữa chua uống kinh doanh',
    f1StarterInput: '300',
    f2FreshMilkInput: '500',
    f2ProductType: 'drink_yogurt',
    f2SweetLevel: '1.0'
  }
};

export function calculateKefir({
  currentMode = 'f1_grains',
  grainsGInput = '10',
  milkRatio = 50,
  f1Env = 'split_fast',
  currentF1Formula = 'm1_hybrid',
  m1FreshMilkInput = '220',
  chkCandida = false,
  chkWheyBoost = false,
  f1StarterInput = '200',
  f2FreshMilkInput = '220',
  f2ProductType = 'spoon_no_fresh',
  f2SweetLevel = '1.0',
  f2FatSource = 'nzmp',
  f2SweetSource = 'condensed',
  bizStartInput = '10',
  bizDoubleDays = '8',
  bizKeepMotherInput = '30',
  bizPricePer5gInput = '45000'
} = {}) {
  const rows = [];
  const alerts = [];
  let steps = [];
  let mLabel1 = '', outMetric1 = '';
  let mLabel2 = '', outMetric2 = '';
  let mLabel3 = '', outMetric3 = '';
  let mLabel4 = '', outMetric4 = '';
  let tankTitle = '';
  let barGrainsH = 8, barCondH = 0, barMilkH = 32, barNzmpH = 35;
  let leg1 = '', leg2 = '', leg3 = '', leg4 = '', showLeg4 = false;

  const grainsG = Math.max(1, parseFloat(grainsGInput) || 10);
  const ratio = Number(milkRatio) || 50;
  const tspGrains = (grainsG / 5.0).toFixed(1);

  const rawM1Fresh = parseFloat(m1FreshMilkInput);
  const inputM1FreshMl = Number.isNaN(rawM1Fresh) ? 220 : Math.max(0, rawM1Fresh);
  let m1FreshHint = fmtMl(inputM1FreshMl);
  if (inputM1FreshMl === 0) m1FreshHint = '0 mL (100% Bột NZMP)';
  else if (inputM1FreshMl % 220 === 0) m1FreshHint = `${inputM1FreshMl} mL (${inputM1FreshMl / 220} bịch 220mL)`;
  else if (inputM1FreshMl % 180 === 0) m1FreshHint = `${inputM1FreshMl} mL (${inputM1FreshMl / 180} hộp 180mL)`;

  const f1Ml = Math.max(30, parseFloat(f1StarterInput) || 200);
  const rawF2Fresh = parseFloat(f2FreshMilkInput);
  const inputFreshMl = Number.isNaN(rawF2Fresh) ? 0 : Math.max(0, rawF2Fresh);
  const sweetMult = parseFloat(f2SweetLevel) || 1.0;

  let f2MaxMilkBaseMl = 0;
  if (f2ProductType === 'spoon_fast_120') f2MaxMilkBaseMl = Math.round(f1Ml * 1.2);
  else if (f2ProductType === 'spoon_no_fresh') f2MaxMilkBaseMl = Math.round(f1Ml * 3.0);
  else if (f2ProductType === 'drink_yogurt') f2MaxMilkBaseMl = Math.round(f1Ml * 5.33);

  const f2UsedFreshInit = Math.min(inputFreshMl, f2MaxMilkBaseMl);

  let totalOutMl = 0;
  let proteinPct = 0;

  if (currentMode === 'f1_grains') {
    const totalMilkMl = Math.round(grainsG * ratio);
    totalOutMl = totalMilkMl;

    rows.push({
      name: '1. Hạt nấm Kefir sữa tươi (Con giống F1)',
      amt: fmtG(grainsG),
      note: `Tương đương ~${tspGrains} thìa cà phê. Nếu có hạt to bằng đầu ngón tay, dùng 2 ngón tay sạch tách nhẹ đôi để nhân đôi diện tích bề mặt.`
    });

    let freshMilkMl = 0;
    let warmWaterMl = 0;
    let nzmpG = 0;
    let estCost = 0;
    let step1Html = '';

    if (currentF1Formula === 'm1_hybrid') {
      freshMilkMl = Math.min(totalMilkMl, inputM1FreshMl);
      const remMilkMl = Math.max(0, totalMilkMl - freshMilkMl);
      warmWaterMl = remMilkMl > 0 ? Math.max(1, Math.round(remMilkMl * 0.89)) : 0;
      nzmpG = remMilkMl > 0 ? Math.max(1, Math.round(remMilkMl * 0.16)) : 0;
      estCost = (freshMilkMl / 220) * 8850 + nzmpG * 160;

      let freshPackNote = `~${(freshMilkMl / 220).toFixed(1)} bịch 220mL`;
      if (freshMilkMl > 0 && freshMilkMl % 220 === 0) freshPackNote = `${freshMilkMl / 220} bịch 220mL`;
      else if (freshMilkMl > 0 && freshMilkMl % 180 === 0) freshPackNote = `${freshMilkMl / 180} hộp 180mL`;

      if (freshMilkMl > 0) {
        rows.push({
          name: '2. Sữa tươi tiệt trùng không đường (Hiện có)',
          amt: fmtMl(freshMilkMl),
          note: `${freshPackNote} (nên để mát nhẹ giúp hạ nhiệt nước ấm tức thì).`
        });
      }

      if (remMilkMl > 0) {
        const idxOffset = freshMilkMl > 0 ? 0 : -1;
        rows.push({
          name: `${3 + idxOffset}. Bột sữa nguyên kem New Zealand (NZMP)`,
          amt: fmtG(nzmpG),
          note: `${spoonNzmp(nzmpG)} — Bù phần thiếu (${fmtMl(remMilkMl)}), cung cấp 26% béo &amp; tăng chất khô chống tách nước.`
        });
        rows.push({
          name: `${4 + idxOffset}. Nước lọc ấm (45°C – 50°C, không Clo)`,
          amt: fmtMl(warmWaterMl),
          note: `Nhiệt độ tối ưu để hoàn nguyên ${fmtG(nzmpG)} bột sữa NZMP không làm biến tính đạm gây vón cục.`
        });
      }

      if (freshMilkMl > 0 && remMilkMl > 0) {
        step1Html = `Pha <strong>${fmtG(nzmpG)} bột sữa NZMP</strong> vào <strong>${fmtMl(warmWaterMl)} nước ấm (45–50°C)</strong> khuấy tan mịn. Đổ ngay <strong>${fmtMl(freshMilkMl)} sữa tươi không đường mát</strong> vào khuấy đều, nghỉ 5–10 phút cho tan bọt và kiểm tra hỗn hợp đã <strong>mát hoàn toàn (&lt; 28°C)</strong>.`;
      } else if (freshMilkMl === 0) {
        step1Html = `Hòa tan <strong>${fmtG(nzmpG)} bột sữa NZMP</strong> với <strong>${fmtMl(warmWaterMl)} nước ấm 45–50°C</strong>. Chờ nghỉ 15–20 phút cho hạt đạm ngậm nước, tan hết bọt và kiểm tra sữa đã <strong>mát hoàn toàn (&lt; 28°C)</strong>.`;
      } else {
        step1Html = `Đổ trực tiếp <strong>${fmtMl(freshMilkMl)} sữa tươi không đường</strong> (ở nhiệt độ phòng &lt; 28°C) vào hũ.`;
      }
    } else if (currentF1Formula === 'm2_boost') {
      freshMilkMl = totalMilkMl;
      nzmpG = Math.round((totalMilkMl / 500) * 18);
      estCost = (freshMilkMl / 1000) * 38000 + nzmpG * 160;
      const boxHint =
        totalMilkMl === 180
          ? 'Đúng 1 hộp 180mL'
          : totalMilkMl === 500
            ? '1/2 hộp 1 Lít (hoặc 2 bịch 220mL)'
            : `~${(totalMilkMl / 180).toFixed(1)} hộp 180mL`;
      rows.push({
        name: '2. Sữa tươi không đường (Thanh trùng / Tiệt trùng)',
        amt: fmtMl(freshMilkMl),
        note: `${boxHint} — Để ở nhiệt độ phòng.`
      });
      rows.push({
        name: '3. Bột sữa nguyên kem NZMP (Tăng cường)',
        amt: fmtG(nzmpG),
        note: `${spoonNzmp(nzmpG)} — Hòa tan thẳng vào sữa tươi giúp tăng 30% chất khô, sữa chua đặc úp ngược &amp; ép nấm đẻ nhanh.`
      });
      step1Html = `Đổ <strong>${fmtMl(freshMilkMl)} sữa tươi không đường</strong> vào hũ, cho thêm <strong>${fmtG(nzmpG)} bột sữa NZMP</strong> vào khuấy tan hoàn toàn (hoặc hòa bột với ít sữa ấm ~45°C trước rồi đổ chung).`;
    } else if (currentF1Formula === 'm3_nzmp') {
      warmWaterMl = Math.round(totalMilkMl * 0.89);
      nzmpG = Math.round(totalMilkMl * 0.145);
      estCost = nzmpG * 160;
      const warmW = Math.round(warmWaterMl * 0.45);
      const coolW = warmWaterMl - warmW;
      rows.push({
        name: '2. Bột sữa nguyên kem New Zealand (NZMP)',
        amt: fmtG(nzmpG),
        note: `${spoonNzmp(nzmpG)} — Chi phí siêu rẻ chỉ ${fmtVnd(estCost)} cho cả mẻ ${fmtMl(totalMilkMl)}!`
      });
      rows.push({
        name: '3. Nước lọc không Clo (Pha ấm 45–50°C)',
        amt: fmtMl(warmWaterMl),
        note: `Cách nhanh: Hòa bột sữa với <strong>${fmtMl(warmW)} nước ấm 45–50°C</strong> cho tan mịn (tránh nước &gt; 60°C làm vón vỏ protein), rồi đổ <strong>${fmtMl(coolW)} nước nguội</strong> vào, để nghỉ 15–20 phút cho hết bọt và mát hoàn toàn (&lt; 28°C).`
      });
      step1Html = `Hòa tan <strong>${fmtG(nzmpG)} bột sữa NZMP</strong> với <strong>${fmtMl(warmWaterMl)} nước ấm 45–50°C</strong> (hoặc pha ấm trước rồi châm nước nguội). <strong>Để nghỉ 15–20 phút</strong> cho hạt đạm ngậm nước, tan hết bọt khí và kiểm tra sữa đã <strong>mát hoàn toàn (&lt; 28°C)</strong>. <em>(Lưu ý: Cứ 2–3 mẻ dùng 100% sữa bột nên xen kẽ 1 mẻ có sữa tươi).</em>`;
    } else {
      freshMilkMl = totalMilkMl;
      estCost = (freshMilkMl / 1000) * 38000;
      rows.push({
        name: '2. Sữa tươi nguyên kem không đường 100%',
        amt: fmtMl(freshMilkMl),
        note: `Tương đương ~${(freshMilkMl / 180).toFixed(1)} hộp 180mL hoặc ${(freshMilkMl / 220).toFixed(1)} bịch 220mL.`
      });
      step1Html = `Đổ trực tiếp <strong>${fmtMl(freshMilkMl)} sữa tươi không đường</strong> (ở nhiệt độ phòng) vào hũ thủy tinh.`;
    }

    if (chkWheyBoost) {
      const wheyG = Math.max(2, (totalMilkMl / 1000) * 20);
      rows.push({
        name: '+ Gia tốc sinh khối (2% w/v): Whey Protein Isolate (WPI) hoặc Inulin',
        amt: fmtG(wheyG),
        note: 'Đúng tỷ lệ <strong>2% (20g/Lít)</strong> theo <em>Journal of Dairy Science (2011)</em>: dùng 2% WPI tăng tới <strong>392%</strong> sinh khối sau 30 ngày (2% Inulin / Whey biến tính tăng ~223%).'
      });
    }

    if (chkCandida) {
      const steviaDrops = Math.max(3, Math.round(totalMilkMl / 100));
      rows.push({
        name: '+ Tạo ngọt & Hỗ trợ chế độ ít đường (Chỉ dùng ở F2 sau khi vớt nấm)',
        amt: `1 thanh Quế + ${steviaDrops} giọt Cỏ ngọt Stevia`,
        note: 'Ủ F2 với thanh quế/vỏ cam 2–4h để khử mùi chua. Khi uống pha Cỏ ngọt Stevia hoặc 1 thìa cà phê bột Inulin (GI = 0, không nạp đường cho nấm Candida).'
      });
    }

    let timeStr = '12 – 16 giờ';
    if (f1Env === 'std_warm') timeStr = '16 – 22 giờ';
    else if (f1Env === 'hot_summer') timeStr = '10 – 14 giờ';
    else if (f1Env === 'cool_winter') timeStr = '20 – 28 giờ';

    const minJarMl = Math.round(totalMilkMl / 0.72);
    const gainLow = (grainsG * 0.10).toFixed(1);
    const gainHigh = (grainsG * 0.22).toFixed(1);

    mLabel1 = 'Tổng thể tích mẻ sữa (F1)';
    outMetric1 = fmtMl(totalMilkMl);
    mLabel2 = 'Hũ miệng rộng & Chi phí';
    outMetric2 = `≥ ${fmtMl(minJarMl)} (~${fmtVnd(estCost)})`;
    mLabel3 = 'Thời gian ủ & Chu kỳ';
    outMetric3 = timeStr;
    mLabel4 = 'Sinh khối nấm đẻ thêm/mẻ';
    outMetric4 = `+${gainLow} – ${gainHigh} g/mẻ`;

    tankTitle = 'Cấu trúc Hũ 1 (Miệng rộng, chừa 25% thoáng khí):';
    barGrainsH = 10;
    barCondH = 0;
    barMilkH = (freshMilkMl / totalMilkMl) * 65;
    barNzmpH = ((totalMilkMl - freshMilkMl) / totalMilkMl) * 65;
    leg1 = `Hạt nấm Kefir gốc: ${fmtG(grainsG)}`;
    leg2 = `Sữa tươi không đường: ${fmtMl(freshMilkMl)}`;
    leg3 = `Sữa từ Bột NZMP: ${fmtMl(totalMilkMl - freshMilkMl)} (${fmtG(nzmpG)} bột)`;
    showLeg4 = false;

    if (currentF1Formula === 'm1_hybrid' && inputM1FreshMl > totalMilkMl) {
      alerts.push({
        type: 'warn',
        html: `ℹ️ <strong>Lưu ý lượng sữa tươi:</strong> Bạn đang nhập <strong>${fmtMl(inputM1FreshMl)}</strong> sữa tươi, nhưng với ${fmtG(grainsG)} nấm (tỷ lệ 1:${ratio}) chỉ cần tổng <strong>${fmtMl(totalMilkMl)}</strong> sữa. Hệ thống chỉ dùng <strong>${fmtMl(freshMilkMl)}</strong> (còn dư ${fmtMl(inputM1FreshMl - totalMilkMl)} bạn cất tủ lạnh cho mẻ sau, hoặc kéo tỷ lệ sữa lên cao hơn).`
      });
    }

    if (ratio < 35) {
      alerts.push({
        type: 'warn',
        html: `ℹ️ <strong>Tỷ lệ 1:${ratio} (Nhiều nấm - Ít sữa):</strong> Rất tốt để hồi sức nấm mới nhận về trong 2 mẻ đầu, nhưng nếu muốn ép nấm đẻ nhanh ở các mẻ sau hãy kéo thanh trượt lên <strong>1:50 – 1:60</strong> để nấm không bị chật chội và sốc axit.`
      });
    } else {
      alerts.push({
        type: 'ok',
        html: `✅ <strong>Cấu hình Chuẩn Vàng (1:${ratio}):</strong> Mật độ thoáng giúp ${fmtG(grainsG)} nấm tiếp xúc tối đa Lactose và đẻ nhánh nhanh nhất. Chi phí chỉ <strong>${fmtVnd(estCost)}</strong> cho ${fmtMl(totalMilkMl)} sữa chua Kefir!`
      });
    }

    steps = [
      `<strong>Bước 1 – Pha nền sữa (&lt; 28°C):</strong> ${step1Html}`,
      `<strong>Bước 2 – Ủ F1 &amp; Kỹ thuật Lắc Xoay (Swirling):</strong> Cho <strong>${fmtG(grainsG)} nấm</strong> vào hũ miệng rộng, đậy khăn xô/khăn giấy buộc dây thun. Trong <strong>8–10 tiếng đầu</strong>, cầm hũ <strong>lắc xoay tròn nhẹ nhàng 2–3 lần</strong> (giúp nấm ăn đều sữa và đẻ nhanh). Trong <strong>4 tiếng cuối</strong>, để hũ <strong>đứng yên tuyệt đối</strong> cho sữa kết khối đặc.`,
      `<strong>Bước 3 – Lọc thu hoạch sớm (${timeStr}):</strong> Ngay khi nghiêng hũ thấy sữa vừa đông sánh như tàu hũ non (chưa tách nước chua loét), đổ qua <strong>rây nhựa hoặc rây Inox 304</strong>. Thả ngay hạt nấm vào mẻ sữa mới (không rửa nước máy có Clo).`,
      `<strong>Bước 4 – Ủ F2 khử chua &amp; Làm lạnh:</strong> Đổ ${fmtMl(totalMilkMl)} sữa Kefir vừa lọc vào bình kín, thêm 1 miếng vỏ cam vàng hoặc 1 thanh quế, ủ kín ở nhiệt độ phòng <strong>2 – 4 tiếng</strong> rồi cất vào ngăn mát tủ lạnh 4–6 tiếng cho đặc sánh lại.${chkCandida ? ' Khi uống pha thêm vài giọt <strong>Cỏ ngọt Stevia / Bột Inulin</strong> hoặc xay với <strong>1/4 quả Bơ sáp</strong>.' : ''}`
    ];
  } else if (currentMode === 'f2_clone') {
    const coreBaseMl = f1Ml + f2MaxMilkBaseMl;
    const usedFreshMl = f2UsedFreshInit;
    const excessFreshMl = Math.max(0, inputFreshMl - f2MaxMilkBaseMl);
    const missingBaseMl = Math.max(0, f2MaxMilkBaseMl - usedFreshMl);

    let baseHotWaterMl = 0;
    let baseCoolWaterMl = 0;
    let baseDryBoosterG = 0;
    let baseCondG = 0;
    let f2Time = '4 – 6 giờ';

    if (f2ProductType === 'direct_sweet') {
      baseHotWaterMl = 0;
      baseCoolWaterMl = 0;
      baseDryBoosterG = Math.round((f1Ml / 500) * 15);
      baseCondG = Math.round((f1Ml / 500) * 60 * sweetMult);
      f2Time = 'Ăn liền sau khi để lạnh 4h (hoặc ủ kín 1–2h tạo gas)';
    } else if (f2ProductType === 'spoon_fast_120') {
      const totalWaterForBase = Math.round(missingBaseMl * 0.89);
      baseHotWaterMl = totalWaterForBase > 0 ? Math.round(totalWaterForBase * 0.45) : 0;
      baseCoolWaterMl = Math.max(0, totalWaterForBase - baseHotWaterMl);
      baseDryBoosterG = Math.round(missingBaseMl * 0.145 + (coreBaseMl / 220) * 15);
      baseCondG = Math.round((coreBaseMl / 220) * 35 * sweetMult);
      f2Time = '3 – 5 giờ (Đông siêu tốc)';
    } else if (f2ProductType === 'spoon_no_fresh') {
      const totalWaterForBase = Math.round(missingBaseMl * 0.89);
      if (totalWaterForBase > 0) {
        baseHotWaterMl = Math.round(totalWaterForBase * 0.45);
        baseCoolWaterMl = Math.max(0, totalWaterForBase - baseHotWaterMl);
      } else {
        baseHotWaterMl = Math.round(f1Ml * 0.2);
        baseCoolWaterMl = 0;
      }
      baseDryBoosterG = Math.round(missingBaseMl * 0.145 + (coreBaseMl / 800) * 24);
      baseCondG = Math.round((coreBaseMl / 800) * 88 * sweetMult);
      f2Time = missingBaseMl === 0 ? '5 – 8 giờ (Nhiệt độ phòng)' : '4 – 6 giờ (Nhiệt độ phòng)';
    } else {
      const totalWaterForBase = Math.round(missingBaseMl * 0.94);
      baseHotWaterMl = totalWaterForBase > 0 ? Math.round(totalWaterForBase * 0.37) : Math.round(f1Ml * 0.3);
      baseCoolWaterMl = Math.max(0, totalWaterForBase - baseHotWaterMl);
      baseDryBoosterG = Math.round(missingBaseMl * 0.06 + (coreBaseMl / 1900) * 24);
      baseCondG = Math.round((coreBaseMl / 1900) * 190 * sweetMult);
      f2Time = '8 – 12 giờ (Nhiệt độ phòng)';
    }

    let finalFreshMl = usedFreshMl;
    let finalHotWaterMl = baseHotWaterMl;
    let finalCoolWaterMl = baseCoolWaterMl;
    let finalCondG = 0;
    let finalSugarG = 0;
    let finalInulinG = 0;
    let finalSteviaDrops = 0;
    let drySolidsFromSweetG = 0;
    let extraFreshFromSweetMl = 0;
    let waterReducedFromSweetMl = 0;

    if (f2SweetSource === 'condensed') {
      finalCondG = baseCondG;
    } else if (f2SweetSource === 'nzmp_sugar') {
      drySolidsFromSweetG = Math.round(baseCondG * 0.28);
      finalSugarG = Math.round(baseCondG * 0.45);
      const extraWater = Math.round(baseCondG * 0.27);
      if (f2ProductType === 'direct_sweet') {
        finalHotWaterMl = extraWater;
      } else {
        finalHotWaterMl = baseHotWaterMl + Math.round(extraWater * 0.45);
        finalCoolWaterMl = baseCoolWaterMl + (extraWater - Math.round(extraWater * 0.45));
      }
    } else if (f2SweetSource === 'fresh_sugar') {
      finalSugarG = Math.round(baseCondG * 0.45);
      const totalAvailWater = baseHotWaterMl + baseCoolWaterMl;
      const idealWaterReduction = Math.round(baseCondG * 1.60);

      if (f2ProductType === 'direct_sweet') {
        drySolidsFromSweetG = Math.round(baseCondG * 0.28);
        finalHotWaterMl = Math.round(baseCondG * 0.27);
      } else if (totalAvailWater >= idealWaterReduction) {
        waterReducedFromSweetMl = idealWaterReduction;
        extraFreshFromSweetMl = Math.round(baseCondG * 2.15);
        finalFreshMl = usedFreshMl + extraFreshFromSweetMl;
        const remWater = totalAvailWater - waterReducedFromSweetMl;
        finalHotWaterMl = Math.round(remWater * 0.45);
        finalCoolWaterMl = remWater - finalHotWaterMl;
      } else {
        waterReducedFromSweetMl = totalAvailWater;
        const condReplacedByWater = waterReducedFromSweetMl / 1.60;
        const remCond = Math.max(0, baseCondG - condReplacedByWater);
        extraFreshFromSweetMl = Math.round(condReplacedByWater * 2.15) + Math.round(remCond * 0.85);
        drySolidsFromSweetG = Math.round(remCond * 0.18);
        finalFreshMl = usedFreshMl + extraFreshFromSweetMl;
        finalHotWaterMl = 0;
        finalCoolWaterMl = 0;
      }
    } else if (f2SweetSource === 'stevia_inulin') {
      drySolidsFromSweetG = Math.round(baseCondG * 0.28);
      finalInulinG = Math.max(5, Math.round(baseCondG * 0.22));
      finalSteviaDrops = Math.max(4, Math.round(baseCondG * 0.15));
      const extraWater = Math.round(baseCondG * 0.27);
      if (f2ProductType !== 'direct_sweet') {
        finalHotWaterMl = baseHotWaterMl + Math.round(extraWater * 0.45);
        finalCoolWaterMl = baseCoolWaterMl + (extraWater - Math.round(extraWater * 0.45));
      }
    }

    const totalDryBoosterNeededG = baseDryBoosterG + drySolidsFromSweetG;
    let finalNzmpG = 0;
    let finalCreamerPowderG = 0;
    let finalCreamerLiquidMl = 0;
    let waterSavedByLiquidCreamerMl = 0;
    let freshReplacedByLiquidCreamerMl = 0;

    if (f2FatSource === 'nzmp') {
      finalNzmpG = totalDryBoosterNeededG;
    } else if (f2FatSource === 'creamer_powder') {
      finalCreamerPowderG = Math.round(totalDryBoosterNeededG * 1.15);
    } else {
      const maxSafeCreamerMl = Math.round((f2ProductType === 'direct_sweet' ? f1Ml : coreBaseMl) * 0.20);
      finalCreamerLiquidMl = Math.min(maxSafeCreamerMl, Math.max(10, Math.round(totalDryBoosterNeededG * 2.6)));
      const totalCurrWater = finalHotWaterMl + finalCoolWaterMl;

      if (f2ProductType === 'direct_sweet') {
        finalHotWaterMl = finalSugarG > 0 ? Math.max(12, Math.round(finalSugarG * 0.75)) : 0;
        finalCoolWaterMl = 0;
      } else if (totalCurrWater >= finalCreamerLiquidMl) {
        waterSavedByLiquidCreamerMl = finalCreamerLiquidMl;
        const remW = totalCurrWater - waterSavedByLiquidCreamerMl;
        const minHotNeeded = finalSugarG > 0 || finalCondG > 0 ? Math.min(remW, 40) : 0;
        finalHotWaterMl = Math.max(minHotNeeded, Math.round(remW * 0.45));
        finalCoolWaterMl = Math.max(0, remW - finalHotWaterMl);
      } else {
        waterSavedByLiquidCreamerMl = totalCurrWater;
        const remCreamer = finalCreamerLiquidMl - totalCurrWater;
        finalHotWaterMl = 0;
        finalCoolWaterMl = 0;
        if (finalFreshMl > 50) {
          freshReplacedByLiquidCreamerMl = Math.min(finalFreshMl - 50, remCreamer);
          finalFreshMl -= freshReplacedByLiquidCreamerMl;
        }
      }
    }

    const dryPowG = finalNzmpG + finalCreamerPowderG;
    if (f2ProductType === 'direct_sweet' && (dryPowG > 0 || finalSugarG > 0)) {
      const minPasteWater = Math.max(12, Math.round(dryPowG * 0.8 + finalSugarG * 0.6));
      finalHotWaterMl = Math.max(finalHotWaterMl, minPasteWater);
    }

    const drySolidsVolMl = Math.round((finalNzmpG + finalCreamerPowderG + finalCondG + finalSugarG + finalInulinG) * 0.72);
    totalOutMl = f1Ml + finalFreshMl + finalCreamerLiquidMl + finalHotWaterMl + finalCoolWaterMl + drySolidsVolMl;

    const totalProteinG =
      f1Ml * 0.033 +
      finalFreshMl * 0.032 +
      finalNzmpG * 0.245 +
      finalCreamerPowderG * 0.015 +
      finalCreamerLiquidMl * 0.012 +
      finalCondG * 0.050;
    proteinPct = (totalProteinG / Math.max(1, totalOutMl)) * 100;
    const addedSugarPct = ((finalSugarG + finalCondG * 0.45) / Math.max(1, totalOutMl)) * 100;

    const isNzmpPow = f2FatSource === 'nzmp' && finalNzmpG > 0;
    const isCreamerPow = f2FatSource === 'creamer_powder' && finalCreamerPowderG > 0;
    const waterTempLabel = isCreamerPow
      ? 'nước sôi nóng 80–85°C'
      : isNzmpPow
        ? 'nước ấm 50–55°C (nước đun sôi để ấm)'
        : 'nước nóng 70–80°C';

    rows.push({
      name: '1. Men cái Kefir F1 (Quyết định quy mô toàn mẻ)',
      amt: fmtMl(f1Ml),
      note:
        f2ProductType === 'drink_yogurt'
          ? 'Rót qua rây lọc cho mịn mượt (~14–15% tổng mẻ). Chỉ lấy F1 cấy 1 đời sang F2.'
          : f2ProductType === 'direct_sweet'
            ? 'Nên dùng F1 vừa lọc ở mốc 14–16h khi sữa vừa đông sánh, thơm dịu.'
            : `Tỷ lệ men cái ~${Math.round((f1Ml / totalOutMl) * 100)}% tổng mẻ — Chỉ dùng F1 cấy 1 đời sang F2, không lấy F2 cấy tiếp F3.`
    });

    if (f2FatSource === 'nzmp') {
      rows.push({
        name: '2. Bột sữa nguyên kem New Zealand (NZMP)',
        amt: fmtG(finalNzmpG),
        note:
          drySolidsFromSweetG > 0
            ? `${spoonNzmp(finalNzmpG)} — Đã gồm <strong>${fmtG(baseDryBoosterG)}</strong> gốc + <strong>${fmtG(drySolidsFromSweetG)}</strong> bù chất khô sữa thay cho ${fmtG(baseCondG)} sữa đặc.`
            : `${spoonNzmp(finalNzmpG)} — Giàu đạm Casein (24.5%) &amp; Lactose giúp tạo khối đặc úp ngược bền vững.`
      });
    } else if (f2FatSource === 'creamer_powder') {
      rows.push({
        name: '2. Bột kem béo thực vật (B-One, MT35, Frima...)',
        amt: fmtG(finalCreamerPowderG),
        note: `${spoonNzmp(finalCreamerPowderG)} — Thay thế hoàn toàn cho ${fmtG(totalDryBoosterNeededG)} bột sữa NZMP (tỷ lệ 1.15×). <strong>Bắt buộc hòa tan bằng nước sôi 80–85°C</strong> để nhũ hóa mịn lớp dầu thực vật.`
      });
    } else {
      const savedTotal = waterSavedByLiquidCreamerMl + freshReplacedByLiquidCreamerMl;
      rows.push({
        name: "2. Sữa kem béo lỏng (Rich's lùn / Ice Hot / Whipping Cream)",
        amt: fmtMl(finalCreamerLiquidMl),
        note: `Chiếm ~${Math.round((finalCreamerLiquidMl / totalOutMl) * 100)}% tổng mẻ (mức tối ưu không tách váng béo).${savedTotal > 0 ? ` Đã tự động trừ <strong>${fmtMl(savedTotal)}</strong> nước/sữa lỏng để mẻ không bị loãng.` : ''}`
      });
    }

    if (f2SweetSource === 'condensed') {
      rows.push({
        name: '3. Sữa đặc có đường (Ông Thọ)',
        amt: fmtG(finalCondG),
        note: `${spoonCond(finalCondG)} — Cung cấp ~45% đường Sucrose và ~28% chất khô sữa cô đặc.`
      });
    } else if (f2SweetSource === 'nzmp_sugar' || f2SweetSource === 'fresh_sugar') {
      rows.push({
        name: '3. Đường cát trắng / Đường mía (Thay cho Sữa đặc)',
        amt: fmtG(finalSugarG),
        note: `${spoonSugar(finalSugarG)} — Lượng đường tương đương chính xác 45% đường có trong ${fmtG(baseCondG)} sữa đặc.`
      });
    } else if (f2SweetSource === 'stevia_inulin') {
      rows.push({
        name: '3. Đường Cỏ Ngọt (Stevia) + Bột chất xơ Inulin (GI = 0)',
        amt: `${finalSteviaDrops} giọt Stevia + ${fmtG(finalInulinG)} Inulin`,
        note: `Tạo vị ngọt thanh và độ sánh mịn thay cho ${fmtG(baseCondG)} sữa đặc mà hoàn toàn không có đường Sucrose (An toàn tuyệt đối cho người kiêng đường / nấm Candida).`
      });
    }

    if (finalFreshMl > 0) {
      rows.push({
        name: '4. Sữa tươi nguyên kem không đường',
        amt: fmtMl(finalFreshMl),
        note:
          (extraFreshFromSweetMl > 0
            ? `Đã gồm <strong>${fmtMl(usedFreshMl)}</strong> nền + <strong>${fmtMl(extraFreshFromSweetMl)}</strong> bù thay sữa đặc (trừ bớt ${fmtMl(waterReducedFromSweetMl)} nước lọc).`
            : `Chiết dùng trong giới hạn tải của ${fmtMl(f1Ml)} men F1${freshReplacedByLiquidCreamerMl > 0 ? ` (đã trừ ${fmtMl(freshReplacedByLiquidCreamerMl)} nhường chỗ cho kem béo lỏng)` : ''}.`) +
          (f2FatSource !== 'nzmp' ? ' <strong>Rất quan trọng:</strong> Cung cấp đạm Casein &amp; Lactose để bù cho sữa kem béo!' : '')
      });
    }

    if (finalHotWaterMl + finalCoolWaterMl > 0) {
      const waterStepNum = finalFreshMl > 0 ? '5' : '4';
      if (f2ProductType === 'direct_sweet') {
        rows.push({
          name: `${waterStepNum}. Nước lọc (${isCreamerPow ? 'Sôi nóng 80–85°C' : isNzmpPow ? 'Ấm 50–55°C' : 'Nóng 70–80°C'})`,
          amt: fmtMl(finalHotWaterMl),
          note: isNzmpPow
            ? `Trộn khô ${finalSugarG > 0 ? `${fmtG(finalSugarG)} đường cát` : finalCondG > 0 ? 'sữa đặc' : 'chất ngọt'} với ${fmtG(finalNzmpG)} bột NZMP rồi rót ${fmtMl(finalHotWaterMl)} <strong>nước ấm 50–55°C</strong> khuấy mịn thành sốt sệt (nhiệt độ vàng giúp đạm sữa không bị vón cục), để nguội &lt; 28°C.`
            : `Hòa tan ${finalSugarG > 0 ? `${fmtG(finalSugarG)} đường cát` : finalCondG > 0 ? `${fmtG(finalCondG)} sữa đặc` : 'chất tạo ngọt'}${finalCreamerPowderG > 0 ? ` + ${fmtG(finalCreamerPowderG)} bột kem béo` : ''} với ${fmtMl(finalHotWaterMl)} <strong>${waterTempLabel}</strong> cho tan mịn, để nguội &lt; 28°C rồi trộn vào F1.`
        });
      } else {
        rows.push({
          name: `${waterStepNum}. Nước lọc (Chia 2 phần Ấm/Nóng + Nguội để khỏi chờ lâu)`,
          amt: `Tổng ${fmtMl(finalHotWaterMl + finalCoolWaterMl)}`,
          note:
            `• <strong>Phần 1 (${isCreamerPow ? 'Nước sôi 80–85°C' : isNzmpPow ? 'Nước ấm 50–55°C' : 'Nước nóng 70–85°C'}): ${fmtMl(finalHotWaterMl)}</strong> (${isNzmpPow ? 'trộn khô đường với bột NZMP rồi đánh tan mịn không vón màng đạm' : isCreamerPow ? 'hòa tan đường & nhũ hóa mịn bột kem béo' : 'hòa tan hoàn toàn sữa đặc/đường cát'})` +
            (finalCoolWaterMl > 0 ? `<br/>• <strong>Phần 2 (Nước đun sôi để nguội): ${fmtMl(finalCoolWaterMl)}</strong> (đổ vào sau để hạ nhiệt tức thì xuống &lt; 28°C)` : '')
        });
      }
    }

    const sweetMixHtml =
      f2SweetSource === 'condensed'
        ? `<strong>${fmtG(finalCondG)} sữa đặc</strong>`
        : f2SweetSource === 'stevia_inulin'
          ? `<strong>${fmtG(finalInulinG)} bột Inulin + ${finalSteviaDrops} giọt cỏ ngọt Stevia</strong>`
          : `<strong>${fmtG(finalSugarG)} đường cát</strong>`;

    const dryFatHtml =
      f2FatSource === 'nzmp'
        ? `<strong>${fmtG(finalNzmpG)} bột sữa nguyên kem NZMP</strong>`
        : f2FatSource === 'creamer_powder'
          ? `<strong>${fmtG(finalCreamerPowderG)} bột kem béo</strong>`
          : '';

    if (f2ProductType === 'direct_sweet') {
      steps = [
        `<strong>Bước 1 – Tạo hỗn hợp sốt sệt mịn (Không đổ bột khô thẳng vào F1):</strong> ${
          finalHotWaterMl > 0
            ? isNzmpPow
              ? `Cho ${sweetMixHtml} và ${dryFatHtml} vào chén, <strong>trộn đều khi còn khô</strong> (tinh thể đường giúp tách hạt bột sữa chống vón). Rót <strong>${fmtMl(finalHotWaterMl)} nước đun sôi để ấm (50–55°C)</strong> vào khuấy mạnh tay cho đến khi sánh bóng, mịn mượt hoàn toàn (tránh dùng nước sôi &gt; 60°C làm biến tính vỏ đạm gây vón cục). Đặt chén vào tô nước mát 2–3 phút cho <strong>nguội hẳn dưới 28°C</strong>.`
              : `Cho ${sweetMixHtml}${dryFatHtml ? ` và ${dryFatHtml}` : ''} vào chén, rót <strong>${fmtMl(finalHotWaterMl)} ${waterTempLabel}</strong> vào khuấy thật kỹ cho tan mịn hoàn toàn. Đặt chén vào tô nước mát 2–3 phút cho <strong>nguội hẳn dưới 28°C</strong>.`
            : `Trộn trực tiếp ${sweetMixHtml}${finalCreamerLiquidMl > 0 ? ` cùng <strong>${fmtMl(finalCreamerLiquidMl)} sữa kem béo lỏng</strong>` : ''} vào tô chứa <strong>${fmtMl(f1Ml)} Kefir F1</strong>, khuấy nhẹ 1 chiều cho hòa quyện.`
        }`,
        ...(finalHotWaterMl > 0
          ? [
              `<strong>Bước 2 – Pha loãng từng bước (Tempering) &amp; Trộn vào Kefir F1:</strong> Múc <strong>3–4 thìa canh Kefir F1</strong> khuấy đều vào chén sốt đã nguội (&lt; 28°C) cho loãng mượt trước, sau đó đổ ngược tất cả${finalCreamerLiquidMl > 0 ? ` cùng <strong>${fmtMl(finalCreamerLiquidMl)} sữa kem béo lỏng</strong>` : ''} vào tô <strong>${fmtMl(f1Ml)} Kefir F1</strong>, khuấy nhẹ 1 chiều cho đồng nhất.`
            ]
          : []),
        '<strong>Bước cuối – Làm lạnh &amp; Bảo quản (Dùng trong 2–3 ngày):</strong> Rót ra hũ đậy kín: Cất ngay vào <strong>ngăn mát tủ lạnh 4–6 tiếng</strong> cho kết cấu sánh dẻo mịn như sữa chua đánh dẻo (hoặc để ở nhiệt độ phòng <strong>1–2 tiếng</strong> trước khi cho vào tủ lạnh nếu thích có gas CO₂ lăn tăn nhẹ). Nên ăn hết trong 2–3 ngày để tránh sữa bị lên men chua lại.'
      ];
    } else if (finalHotWaterMl + finalCoolWaterMl === 0) {
      const warmFreshPortion = Math.min(finalFreshMl, Math.max(50, Math.round(finalFreshMl * 0.35)));
      const coolFreshPortion = Math.max(0, finalFreshMl - warmFreshPortion);
      steps = [
        `<strong>Bước 1 – Hòa tan Đường/Sữa đặc${dryFatHtml ? ' & Bột' : ''}:</strong> Lấy <strong>${fmtMl(warmFreshPortion)} sữa tươi</strong> làm ấm (${isNzmpPow ? '~45–55°C' : '~60–70°C'}), cho ${sweetMixHtml}${dryFatHtml ? ` và ${dryFatHtml} (đã trộn khô với đường nếu có)` : ''} vào khuấy tan hoàn toàn không bị lắng đáy.`,
        `<strong>Bước 2 – Phối sữa mát &amp; Hạ nhiệt (&lt; 28°C):</strong> Đổ nốt ${coolFreshPortion > 0 ? `<strong>${fmtMl(coolFreshPortion)} sữa tươi mát</strong>` : ''}${finalCreamerLiquidMl > 0 ? ` và <strong>${fmtMl(finalCreamerLiquidMl)} sữa kem béo lỏng (để mát, không đun sôi)</strong>` : ''} vào khuấy đều. Kiểm tra hỗn hợp phải <strong>mát hoàn toàn dưới 28°C</strong>.`,
        `<strong>Bước 3 – Vào men nhân bản F2 (Chỉ cấy 1 đời F1 &rarr; F2):</strong> Đổ <strong>${fmtMl(f1Ml)} Kefir F1</strong> vào tô, khuấy nhẹ nhàng theo <strong>1 chiều duy nhất</strong> trong 30 giây.`,
        `<strong>Bước 4 – Ủ tĩnh ở nhiệt độ phòng (25–28°C):</strong> Rót ra hũ đậy kín nắp, <strong>để yên tuyệt đối (không lắc) trong ${f2Time}</strong>. Ngay khi sữa đông đặc như tàu hũ non, cất vào <strong>ngăn mát tủ lạnh 4–6 tiếng</strong> cho dẻo quánh úp ngược!`
      ];
    } else if (f2ProductType === 'drink_yogurt') {
      steps = [
        `<strong>Bước 1 – Hòa tan Đường &amp; Bột:</strong> ${
          isNzmpPow
            ? `Trộn khô ${sweetMixHtml} với ${dryFatHtml} trong âu lớn, sau đó đổ <strong>${fmtMl(finalHotWaterMl)} nước đun sôi để ấm (50–55°C)</strong> vào khuấy tan mịn hoàn toàn (không đổ nước sôi &gt; 60°C trực tiếp vào bột NZMP để tránh vón cục đạm).`
            : `Đổ <strong>${fmtMl(finalHotWaterMl)} ${waterTempLabel}</strong> vào âu lớn, cho ${sweetMixHtml}${dryFatHtml ? ` và ${dryFatHtml}` : ''} vào khuấy tan mịn hoàn toàn.`
        }`,
        `<strong>Bước 2 – Hạ nhiệt nhanh:</strong> Đổ tiếp ${finalCoolWaterMl > 0 ? `<strong>${fmtMl(finalCoolWaterMl)} nước đun sôi để nguội</strong>` : ''}${finalFreshMl > 0 ? `${finalCoolWaterMl > 0 ? ', ' : ''}<strong>${fmtMl(finalFreshMl)} sữa tươi không đường</strong>` : ''}${finalCreamerLiquidMl > 0 ? ` và <strong>${fmtMl(finalCreamerLiquidMl)} sữa kem béo lỏng</strong>` : ''} vào khuấy đều. Chờ hỗn hợp <strong>mát hẳn (&lt; 28°C)</strong>.`,
        `<strong>Bước 3 – Lên men F2 (Chỉ cấy 1 đời từ F1):</strong> Rót <strong>${fmtMl(f1Ml)} Kefir F1</strong> qua rây lọc vào âu sữa, khuấy đều. Đậy nắp ủ ở nhiệt độ phòng (25–28°C) từ <strong>8 – 12 tiếng</strong> cho lên men chua ngọt thanh mát.`,
        `<strong>Bước 4 – Đóng chai &amp; Bảo quản lạnh:</strong> Khuấy đều một lần nữa (có thể mix cùng mứt Dâu tây, Việt quất, Xoài, Chanh dây dưới đáy chai), đóng vào khoảng <strong>${Math.round(totalOutMl / 330)} chai 330mL</strong> và bảo quản tủ lạnh dùng trong 5–7 ngày!`
      ];
    } else {
      steps = [
        `<strong>Bước 1 – Hòa tan Đường/Sữa &amp; Bột:</strong> ${
          isNzmpPow
            ? `Trộn khô ${sweetMixHtml} với ${dryFatHtml} trong tô, sau đó rót <strong>${fmtMl(finalHotWaterMl)} nước đun sôi để ấm (50–55°C)</strong> vào khuấy thật kỹ cho tan mịn (tránh rót nước sôi &gt; 60°C thẳng vào bột NZMP gây vón cục vỏ đạm).`
            : `Cho ${sweetMixHtml}${dryFatHtml ? ` và ${dryFatHtml}` : ''} vào tô, đổ <strong>${fmtMl(finalHotWaterMl)} ${waterTempLabel}</strong> vào khuấy thật kỹ cho tan mịn hoàn toàn.`
        }`,
        `<strong>Bước 2 – Hạ nhiệt tức thì (&lt; 28°C):</strong> Đổ ngay ${finalCoolWaterMl > 0 ? `<strong>${fmtMl(finalCoolWaterMl)} nước nguội</strong>` : ''}${finalFreshMl > 0 ? `${finalCoolWaterMl > 0 ? ' + ' : ''}<strong>${fmtMl(finalFreshMl)} sữa tươi không đường</strong>` : ''}${finalCreamerLiquidMl > 0 ? `${finalCoolWaterMl > 0 || finalFreshMl > 0 ? ' + ' : ''}<strong>${fmtMl(finalCreamerLiquidMl)} sữa kem béo lỏng (để mát)</strong>` : ''} vào tô, khuấy đều. Sờ thành tô kiểm tra phải <strong>mát hoàn toàn dưới 28°C</strong>.`,
        `<strong>Bước 3 – Phối trộn Men cái F1 (Chỉ nhân bản 1 đời F1 &rarr; F2):</strong> Đổ <strong>${fmtMl(f1Ml)} Kefir F1</strong> vào tô sữa đã mát, khuấy nhẹ nhàng theo <strong>1 chiều duy nhất</strong> trong 30 giây.`,
        `<strong>Bước 4 – Ủ tĩnh ở nhiệt độ phòng (Không cần thùng xốp!):</strong> Rót vào các hũ nhỏ đậy kín nắp. Đặt yên trên bàn bếp (25–28°C), <strong>tuyệt đối không lắc hũ</strong>. Sau <strong>${f2Time}</strong> khi sữa đông đặc, cất ngay vào <strong>ngăn mát tủ lạnh 6 tiếng</strong> để khóa bọt gas và giúp sữa chua dẻo mịn! <em>(Lưu ý: Không lấy sữa chua F2 này cấy tiếp sang F3 vì mất cân bằng vi sinh).</em>`
      ];
    }

    const estCostF2 =
      (finalFreshMl / 1000) * 38000 +
      finalNzmpG * 160 +
      finalCreamerPowderG * 95 +
      finalCreamerLiquidMl * 85 +
      (finalCondG / 380) * 23000 +
      finalSugarG * 28 +
      finalInulinG * 350;

    mLabel1 = `Tổng thành phẩm F2 (Neo theo ${fmtMl(f1Ml)} F1)`;
    outMetric1 = fmtMl(totalOutMl);
    mLabel2 = 'Số hũ / Chai & Chi phí thêm';
    outMetric2 =
      f2ProductType === 'drink_yogurt'
        ? `~${(totalOutMl / 330).toFixed(1)} chai 330mL (~${fmtVnd(estCostF2)})`
        : `~${Math.round(totalOutMl / 100)} hũ 100mL (~${fmtVnd(estCostF2)})`;
    mLabel3 = 'Thời gian ủ ở nhiệt độ phòng';
    outMetric3 = f2Time;
    mLabel4 = f2ProductType === 'direct_sweet' ? 'Đạm sữa & Độ sánh dẻo' : 'Đạm sữa tạo khối (Casein)';
    outMetric4 =
      f2ProductType === 'direct_sweet'
        ? `~${proteinPct.toFixed(1)}% đạm (Sánh dẻo mịn)`
        : `~${proteinPct.toFixed(1)}% (${
            proteinPct >= 2.8
              ? 'Đông chắc úp ngược'
              : proteinPct >= 2.2
                ? 'Dẻo mềm vừa'
                : f2ProductType === 'drink_yogurt' && proteinPct >= 1.3
                  ? 'Mượt chuẩn uống'
                  : 'Thiếu đạm, khó đông'
          })`;

    tankTitle = `Tỷ lệ phối trộn F2 (Cố định theo ${fmtMl(f1Ml)} Men F1):`;
    const sweetVolMl = Math.round((finalCondG + finalSugarG + finalInulinG) * 0.75);
    barGrainsH = Math.max(10, (f1Ml / totalOutMl) * 80);
    barCondH = Math.max(5, (sweetVolMl / totalOutMl) * 80);
    barMilkH = (finalFreshMl / totalOutMl) * 80;
    barNzmpH = (Math.max(0, totalOutMl - f1Ml - finalFreshMl - sweetVolMl) / totalOutMl) * 80;
    leg1 = `Men cái Kefir F1: ${fmtMl(f1Ml)} (${Math.round((f1Ml / totalOutMl) * 100)}%)`;
    leg2 = `Sữa tươi nguyên kem: ${fmtMl(finalFreshMl)}`;
    leg3 =
      f2FatSource === 'nzmp'
        ? `Nước + Bột sữa NZMP: ${fmtG(finalNzmpG)} bột`
        : f2FatSource === 'creamer_powder'
          ? `Nước + Bột kem béo: ${fmtG(finalCreamerPowderG)} bột`
          : `Nước + Sữa kem béo lỏng: ${fmtMl(finalCreamerLiquidMl)}`;
    showLeg4 = true;
    leg4 =
      f2SweetSource === 'condensed'
        ? `Sữa đặc có đường: ${fmtG(finalCondG)}`
        : f2SweetSource === 'stevia_inulin'
          ? `Stevia + Inulin (GI=0): ${fmtG(finalInulinG)}`
          : `Đường cát (Thay sữa đặc): ${fmtG(finalSugarG)}`;

    if (excessFreshMl > 0) {
      alerts.push({
        type: 'warn',
        html: `⚖️ <strong>Giới hạn theo Men cái F1 (${fmtMl(f1Ml)}):</strong> Bạn đang nhập có <strong>${fmtMl(inputFreshMl)}</strong> sữa tươi không đường, nhưng ${
          f2ProductType === 'direct_sweet'
            ? 'ở chế độ <strong>Pha ngọt ăn liền</strong> không đổ thêm sữa tươi lỏng (chỉ trộn trực tiếp vào F1).'
            : `<strong>${fmtMl(f1Ml)} men cái F1</strong> ở chế độ này chỉ tải được tối đa <strong>${fmtMl(f2MaxMilkBaseMl)}</strong> nền sữa. Công thức chỉ lấy đúng <strong>${fmtMl(usedFreshMl)}</strong> sữa tươi — hãy cất lại <strong>${fmtMl(excessFreshMl)} sữa tươi dư</strong> vào tủ lạnh cho mẻ sau!`
        }`
      });
    }

    if (f2ProductType === 'direct_sweet' && f2SweetSource === 'fresh_sugar') {
      alerts.push({
        type: 'warn',
        html: `ℹ️ <strong>Lưu ý khi chọn "Sữa tươi + Đường" ở chế độ Ăn liền:</strong> Vì đổ thêm sữa tươi lỏng trực tiếp vào F1 mà không ủ lại sẽ làm loãng sữa chua ăn liền, hệ thống đã tự động giữ phần chất khô của sữa đặc dưới dạng <strong>${f2FatSource === 'nzmp' ? 'Bột sữa NZMP' : f2FatSource === 'creamer_powder' ? 'Bột kem béo' : 'Sữa kem béo lỏng'}</strong> để giữ độ sánh dẻo.`
      });
    } else if (f2SweetSource === 'fresh_sugar' && finalFreshMl > inputFreshMl && f2ProductType !== 'direct_sweet') {
      alerts.push({
        type: 'warn',
        html: `🥛 <strong>Lưu ý lượng sữa tươi thay Sữa đặc:</strong> Để thay cả sữa đặc bằng sữa tươi nguyên kem mà vẫn giữ nguyên quy mô của ${fmtMl(f1Ml)} F1, bạn cần tổng <strong>${fmtMl(finalFreshMl)} sữa tươi</strong> (nhiều hơn ${fmtMl(finalFreshMl - inputFreshMl)} so với số ${fmtMl(inputFreshMl)} bạn vừa nhập).`
      });
    }

    const minProteinReq = f2ProductType === 'drink_yogurt' ? 1.3 : 2.5;
    if (f2FatSource !== 'nzmp' && proteinPct < minProteinReq && f2ProductType !== 'direct_sweet') {
      const suggestedMinFresh = Math.min(f2MaxMilkBaseMl, Math.round(totalOutMl * 0.5));
      alerts.push({
        type: 'danger',
        html: `⚠️ <strong>Cảnh báo thiếu Đạm Casein (~${proteinPct.toFixed(1)}%) khi dùng Sữa kem béo:</strong> ${f2FatSource === 'creamer_powder' ? 'Bột kem béo thực vật (B-One, MT35...)' : "Sữa kem béo lỏng (Rich's / Ice Hot)"} chủ yếu là chất béo, rất ít đạm Casein và gần như không có Lactose. Nếu chỉ pha nhiều nước mà thiếu sữa tươi, khối sữa chua F2 sẽ <strong>khó đông đặc hoặc bị tách dầu</strong>! Khuyên dùng: Hãy dùng ít nhất <strong>${fmtMl(suggestedMinFresh)} sữa tươi không đường</strong> (hoặc chuyển lại sang Bột sữa NZMP).`
      });
    } else if (f2FatSource !== 'nzmp') {
      alerts.push({
        type: 'ok',
        html: `🧁 <strong>Đã thay Sữa bột bằng ${f2FatSource === 'creamer_powder' ? 'Bột kem béo' : 'Sữa kem béo lỏng'}:</strong> Đạm sữa đạt <strong>~${proteinPct.toFixed(1)}%</strong>. Thành phẩm sẽ béo ngậy thơm mịn đặc trưng kiểu sữa chua dẻo / sữa chua túi!`
      });
    }

    if (f2ProductType === 'direct_sweet' && f2SweetSource !== 'stevia_inulin') {
      alerts.push({
        type: 'info',
        html: `💡 <strong>Chế độ Ăn liền (Đường bổ sung ~${addedSugarPct.toFixed(1)}% — vị chua thanh ít ngọt):</strong> Nếu muốn ngọt đậm như sữa chua hộp thương mại (~9.5–10% đường), hãy chuyển mức ngọt sang <strong>"Ngọt đậm đà"</strong> hoặc thêm đường tùy khẩu vị. Do có nạp thêm đường &amp; lactose mới cho men sống, hãy bảo quản lạnh 4°C và <strong>dùng hết trong 2–3 ngày</strong>.`
      });
    }

    if (f2SweetSource === 'nzmp_sugar') {
      const extraAddedText =
        f2FatSource === 'nzmp'
          ? `+${fmtG(drySolidsFromSweetG)} bột sữa NZMP`
          : f2FatSource === 'creamer_powder'
            ? `+${fmtG(Math.round(drySolidsFromSweetG * 1.15))} bột kem béo`
            : 'chất béo từ Sữa kem béo lỏng';
      alerts.push({
        type: 'ok',
        html: `✅ <strong>Đã quy đổi Sữa đặc &rarr; Đường cát + Bù chất khô:</strong> Thay cho <strong>${fmtG(baseCondG)} sữa đặc</strong>, hệ thống đã bù <strong>${extraAddedText}</strong> + <strong>${fmtG(finalSugarG)} đường cát</strong> để giữ đúng tỷ lệ ngọt và độ đặc của mẻ <strong>${fmtMl(totalOutMl)}</strong>.`
      });
    } else if (f2SweetSource === 'fresh_sugar' && f2ProductType !== 'direct_sweet') {
      alerts.push({
        type: 'ok',
        html: `✅ <strong>Đã quy đổi Sữa đặc &rarr; Sữa tươi nguyên kem + Đường cát:</strong> Đã bù thêm <strong>+${fmtMl(extraFreshFromSweetMl)} sữa tươi</strong> + <strong>${fmtG(finalSugarG)} đường cát</strong> và <strong>trừ bớt ${fmtMl(waterReducedFromSweetMl)} nước lọc</strong> để không làm loãng mẻ!`
      });
    } else if (f2SweetSource === 'stevia_inulin') {
      alerts.push({
        type: 'ok',
        html: `🌿 <strong>Chế độ F2 Không Đường (GI = 0):</strong> Đã thay <strong>${fmtG(baseCondG)} sữa đặc</strong> bằng <strong>${fmtG(finalInulinG)} chất xơ Inulin</strong> + <strong>${finalSteviaDrops} giọt cỏ ngọt Stevia</strong>, an toàn cho người kiêng đường / nấm <em>Candida</em>.`
      });
    } else if (f2FatSource === 'nzmp' && f2ProductType !== 'direct_sweet') {
      alerts.push({
        type: 'info',
        html: `✨ <strong>Cơ chế Nhân bản F2 (Neo theo ${fmtMl(f1Ml)} F1):</strong> Không cần hạt nấm gốc và <strong>không cần thùng xốp nước nóng</strong>! Lợi khuẩn trong ${fmtMl(f1Ml)} Kefir F1 sẽ làm đông đặc toàn bộ ${fmtMl(totalOutMl)} thành phẩm ngay ở nhiệt độ phòng. <em>(Lưu ý: Chỉ cấy 1 đời từ F1 sang F2, không dùng F2 cấy tiếp F3).</em>`
      });
    }
  } else {
    const startG = Math.max(1, parseFloat(bizStartInput) || 10);
    const doubleDays = parseFloat(bizDoubleDays) || 8;
    const keepMotherG = Math.max(10, parseFloat(bizKeepMotherInput) || 30);
    const price5g = parseFloat(bizPricePer5gInput) || 45000;

    const gDay10 = startG * Math.pow(2, 10 / doubleDays);
    const gDay20 = startG * Math.pow(2, 20 / doubleDays);
    const gDay30 = startG * Math.pow(2, 30 / doubleDays);

    const weeklyMultiplier = Math.pow(2, 7 / doubleDays) - 1;
    const weeklyNewGrainsG = keepMotherG * weeklyMultiplier;
    const weeklyPacks5g = Math.floor(weeklyNewGrainsG / 5);
    const monthlyPacks5g = Math.floor((weeklyNewGrainsG * 4.3) / 5);
    const monthlyRev = monthlyPacks5g * price5g;

    const dailyMilkL = (keepMotherG * 50) / 1000;
    const monthlyMilkCostNzmp = dailyMilkL * 30 * 22850;
    totalOutMl = Math.round(dailyMilkL * 1000);

    mLabel1 = 'Sinh khối dự kiến sau 30 ngày';
    outMetric1 = `${fmtG(gDay30)} (từ ${startG}g)`;
    mLabel2 = `Số suất giống 5g đẻ/tháng (từ ${keepMotherG}g mẹ)`;
    outMetric2 = `~${monthlyPacks5g} suất / tháng`;
    mLabel3 = 'Doanh thu bán giống dự kiến';
    outMetric3 = `${fmtVnd(monthlyRev)} / tháng`;
    mLabel4 = 'Chi phí sữa nuôi đàn mẹ (Bột NZMP)';
    outMetric4 = `~${fmtVnd(monthlyMilkCostNzmp)} / tháng (+${dailyMilkL.toFixed(1)}L sữa chua/ngày)`;

    tankTitle = 'Cấu trúc hũ ủ miệng rộng (Chừa ~25% trống):';
    barGrainsH = 8;
    barCondH = 0;
    barMilkH = 32;
    barNzmpH = 35;
    leg1 = 'Con giống / Men cái: 10g';
    leg2 = 'Sữa tươi không đường: 220 mL';
    leg3 = 'Sữa hoàn nguyên từ Bột NZMP: 280 mL';
    showLeg4 = false;

    rows.push({
      name: 'Mốc Ngày 1 (Khởi đầu)',
      amt: fmtG(startG),
      note: `Lượng sữa nuôi mỗi mẻ (tỷ lệ 1:50): <strong>${fmtMl(startG * 50)}</strong>`
    });
    rows.push({
      name: 'Mốc Ngày 10',
      amt: fmtG(gDay10),
      note: `Lượng sữa nuôi mỗi mẻ: <strong>${fmtMl(gDay10 * 50)}</strong>`
    });
    rows.push({
      name: 'Mốc Ngày 20',
      amt: fmtG(gDay20),
      note: `Lượng sữa nuôi mỗi mẻ: <strong>${fmtMl(gDay20 * 50)}</strong> (Bắt đầu tách bán giống)`
    });
    rows.push({
      name: 'Mốc Ngày 30 (Sau 1 tháng)',
      amt: fmtG(gDay30),
      note: `Tăng gấp <strong>${(gDay30 / startG).toFixed(1)} lần</strong> ban đầu!`
    });
    rows.push({
      name: `Vận hành thương mại (Giữ cố định ${keepMotherG}g nấm mẹ)`,
      amt: `Đẻ +${fmtG(weeklyNewGrainsG)} / tuần`,
      note: `Thu hoạch đều đặn <strong>${weeklyPacks5g} suất giống (5g)/tuần</strong> (~${monthlyPacks5g} suất/tháng) + thu kèm <strong>${dailyMilkL.toFixed(1)} Lít sữa chua Kefir mỗi ngày</strong> để gia đình ăn hoặc làm Sữa chua Hy Lạp bán!`
    });

    alerts.push({
      type: 'ok',
      html: `📈 <strong>Hiệu quả Kinh tế Kép:</strong> Chỉ cần giữ cố định <strong>${keepMotherG}g nấm mẹ</strong> nuôi bằng bột sữa NZMP (tốn ~${fmtVnd(monthlyMilkCostNzmp)}/tháng tiền sữa), bạn vừa có <strong>${(dailyMilkL * 30).toFixed(0)} Lít sữa chua miễn phí mỗi tháng</strong>, vừa thu lời khoảng <strong>${fmtVnd(monthlyRev)}/tháng</strong> từ bán con giống!`
    });

    steps = [
      `<strong>Áp dụng chu kỳ "3 Bữa / 2 Ngày" (14–16h/mẻ):</strong> Thay sữa ngay khi sữa vừa đông sệt (pH 4.6–4.8), lắc xoay hũ 3–4 lần/ngày và tách nhỏ các hạt to mỗi tuần 1 lần để đạt tốc độ nhân đôi ${doubleDays} ngày.`,
      `<strong>Thiết kế gói sản phẩm dễ bán:</strong> Ngoài bán lẻ suất 5g (${fmtVnd(price5g)}), hãy gom kèm <em>1 rây nhựa/Inox 304 + 1 muỗng gỗ + khăn xô + tờ hướng dẫn</em> (vốn phụ kiện ~7.000đ) để bán <strong>Combo Người Mới giá 90.000đ – 110.000đ</strong>.`,
      '<strong>Đóng gói Ship COD đi tỉnh (3–10 ngày) &amp; Cấp đông -20°C:</strong> Tráng nhẹ 5g nấm qua nước đun sôi để nguội, thấm khô trên khăn giấy và để ráo 2h. Áo kín bằng <strong>2–3 thìa cà phê Bột sữa nguyên kem NZMP khô</strong> trong 2 lớp túi Zip ép hết khí (không lo phồng nổ hay chua sữa dọc đường; cấp đông -20°C giữ sống được tới 12–18 tháng).'
    ];
  }

  const sweetSourceBadges = {
    condensed: 'Sữa đặc Ông Thọ',
    nzmp_sugar: 'Đường cát + Bù chất khô',
    fresh_sugar: 'Sữa tươi nguyên kem + Đường',
    stevia_inulin: 'Cỏ ngọt Stevia + Inulin (GI=0)'
  };

  const fatSourceBadges = {
    nzmp: 'Bột sữa NZMP',
    creamer_powder: 'Bột kem béo',
    creamer_liquid: 'Sữa kem béo lỏng'
  };

  const f2FreshBadgeText =
    f2MaxMilkBaseMl === 0
      ? '0 mL (Chế độ ăn liền không thêm sữa)'
      : inputFreshMl > f2MaxMilkBaseMl
        ? `Dùng ${f2UsedFreshInit} / ${inputFreshMl} mL (Trần ${f2MaxMilkBaseMl}mL)`
        : inputFreshMl === 0
          ? '0 mL (Hoàn nguyên hoàn toàn)'
          : `${inputFreshMl} mL (Trần ${f2MaxMilkBaseMl}mL)`;

  const tankLayers = [
    { label: leg1, heightPct: barGrainsH, color: '#f59e0b' },
    { label: leg2, heightPct: barMilkH, color: '#bae6fd', border: '1px solid #0284c7' },
    { label: leg3, heightPct: barNzmpH, color: '#fde68a', border: '1px solid #d97706' }
  ];
  if (showLeg4) {
    tankLayers.splice(1, 0, {
      label: leg4,
      heightPct: barCondH,
      color: '#fbcfe8',
      border: '1px solid #db2777'
    });
  }

  const plainTextRecipe = [
    '=== CÔNG THỨC & QUY TRÌNH NẤM KEFIR SỮA ===',
    `- ${mLabel1}: ${outMetric1}`,
    `- ${mLabel2}: ${outMetric2}`,
    `- ${mLabel3}: ${outMetric3}`,
    `- ${mLabel4}: ${outMetric4}`,
    '\nBẢNG ĐỊNH LƯỢNG:',
    ...rows.map((r) => `* ${r.name}: ${r.amt} (${stripTags(r.note.replace(/<br\s*\/?>/g, ' '))})`),
    '\nCÁC BƯỚC THỰC HIỆN:',
    ...steps.map((s, i) => `${i + 1}. ${stripTags(s)}`)
  ].join('\n');

  return {
    rows,
    alerts,
    steps,
    mLabel1,
    outMetric1,
    mLabel2,
    outMetric2,
    mLabel3,
    outMetric3,
    mLabel4,
    outMetric4,
    tankTitle,
    tankLayers,
    grainsG,
    tspGrains,
    m1FreshHint,
    f1Ml,
    f2MaxMilkBaseMl,
    totalOutMl,
    proteinPct,
    f2FreshBadge: f2FreshBadgeText,
    f2SweetBadge: sweetMult < 1 ? 'Ít ngọt' : sweetMult > 1 ? 'Ngọt đậm' : 'Ngọt chuẩn',
    f2FatSourceBadge: fatSourceBadges[f2FatSource] || 'Bột sữa NZMP',
    f2SweetSourceBadge: sweetSourceBadges[f2SweetSource] || 'Sữa đặc Ông Thọ',
    plainTextRecipe
  };
}
