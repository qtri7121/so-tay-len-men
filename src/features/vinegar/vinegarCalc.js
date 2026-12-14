export const NUTRIENT_OPTIONS = [
  {
    id: 'yeast_sugar',
    title: '🍞 Men bánh mì + Đường mía thô',
    sub: 'Khuyên dùng: ~300đ/L, giấm sạch trong'
  },
  {
    id: 'rice_msg',
    title: '🍚 Nước vo gạo + Mì chính + Đường mía',
    sub: '0–500đ/L, sẵn 100% trong bếp Việt'
  },
  {
    id: 'coconut_banana',
    title: '🥥 Nước dừa + Chuối chín + Đường mía',
    sub: 'Tốc độ ngang phòng lab, giấm thơm dịu'
  },
  {
    id: 'pineapple',
    title: '🍍 Vỏ & Lõi dứa + Đường mía thô',
    sub: 'Tận dụng 0 đồng, giàu glucose & khoáng'
  },
  {
    id: 'beer',
    title: '🍺 Bia thường (Không cần đun nấu)',
    sub: 'Tiện nhất, tự trừ bớt lượng cồn trong bia'
  },
  {
    id: 'rice_yeast_ball',
    title: '⚪ Viên men cơm rượu + Đường mía',
    sub: 'Dễ mua ở chợ (~1–2k/viên), đun kỹ'
  },
  {
    id: 'lab_std',
    title: '🧪 Chuẩn Phòng Lab (Hóa chất)',
    sub: 'Glucose, Yeast Extract, (NH₄)₂SO₄, KH₂PO₄...'
  },
  {
    id: 'lab_fast',
    title: '⚡ Lab Khởi động siêu tốc (Yin 2018)',
    sub: 'Yeast Extract 26.2 g/L + Glucose 5.1 g/L'
  }
];

export const FERM_ENV_OPTIONS = [
  { value: 'air_warm', label: 'Sục khí 24/24 + Ấm 28–32°C (Nhanh nhất)' },
  { value: 'air_cool', label: 'Sục khí 24/24 + Mát 20–26°C' },
  { value: 'semi_cont', label: 'Mẻ gối đầu (Bán liên tục) + Sục khí 30°C' },
  { value: 'static', label: 'Nuôi tĩnh đậy vải xô (Không sục khí)' }
];

export const YEAST_DOSE_OPTIONS = [
  { value: 3.5, label: '3.5 g/L dịch mới (Cân bằng: ít mùi men, ít cặn)' },
  { value: 5.0, label: '5.0 g/L dịch mới (Tối đa tốc độ cho mẻ đầu, nhớ lắng cặn)' },
  { value: 2.0, label: '2.0 g/L dịch mới (Mẻ gối đầu / đã ngâm ấm 50°C 1 tiếng)' }
];

export function fmtMl(ml) {
  if (ml >= 1000) return `${Math.round(ml).toLocaleString('vi-VN')} mL (${(ml / 1000).toFixed(2)} L)`;
  return `${Math.round(ml).toLocaleString('vi-VN')} mL`;
}

export function fmtG(g) {
  if (g < 1) return `${g.toFixed(2)} g`;
  if (g < 10) return `${g.toFixed(1)} g`;
  return `${Math.round(g).toLocaleString('vi-VN')} g`;
}

export function tspSugar(g) {
  const tsp = g / 4.5;
  if (tsp < 0.35) return '1 nhúm nhỏ';
  if (tsp < 3) return `~${tsp.toFixed(1)} thìa cà phê`;
  return `~${(g / 15).toFixed(1)} thìa canh`;
}

export function tspYeast(g) {
  const tsp = g / 3.0;
  if (tsp < 0.35) return '1/4 thìa cà phê';
  if (tsp < 3.5) return `~${tsp.toFixed(1)} thìa cà phê`;
  return `~${(g / 9.0).toFixed(1)} thìa canh`;
}

export function tspMsg(g) {
  const tsp = g / 4.0;
  if (tsp < 0.3) return '1 nhúm đầu thìa';
  return `~${tsp.toFixed(2)} thìa cà phê gạt`;
}

function stripTags(str) {
  return String(str).replace(/<[^>]+>/g, '');
}

export function calculateVinegar({
  mode = 'total',
  totalLiters = 1.0,
  haveStarterL = 1.4,
  reserveL = 0.2,
  starterPct = 20,
  targetAbv = 6.2,
  stockAbv = 96,
  fermEnv = 'air_warm',
  nutrient = 'yeast_sugar',
  yeastDose = 3.5,
  twoStageEthanol = true
} = {}) {
  const safeStarterPct = parseFloat(starterPct) || 20;
  const safeTargetAbv = parseFloat(targetAbv) || 6.2;
  const safeStockAbv = parseFloat(stockAbv) || 96;
  const safeYeastDose = parseFloat(yeastDose) || 3.5;

  let totalMl = 1000;
  let starterMl = 200;
  let reserveMl = 0;

  if (mode === 'total') {
    const totalL = Math.max(0.2, parseFloat(totalLiters) || 1);
    totalMl = totalL * 1000;
    starterMl = totalMl * (safeStarterPct / 100);
  } else {
    const haveMl = Math.max(100, (parseFloat(haveStarterL) || 1.4) * 1000);
    reserveMl = Math.max(0, (parseFloat(reserveL) || 0) * 1000);
    if (reserveMl >= haveMl) reserveMl = Math.max(0, haveMl - 100);
    starterMl = haveMl - reserveMl;
    totalMl = starterMl / (safeStarterPct / 100);
  }

  const newMl = Math.max(0, totalMl - starterMl);
  const newL = newMl / 1000;
  const totalL = totalMl / 1000;

  let beerMl = 0;
  const beerAbv = 4.8;
  if (nutrient === 'beer') {
    beerMl = Math.round(newMl * 0.30);
  }

  const pureEthanolNeeded = totalMl * (safeTargetAbv / 100);
  const pureEthanolFromBeer = beerMl * (beerAbv / 100);
  const pureEthanolToAdd = Math.max(0, pureEthanolNeeded - pureEthanolFromBeer);
  const ethAddMl = pureEthanolToAdd / (safeStockAbv / 100);

  const availableWaterMl = totalMl - starterMl - ethAddMl;

  const rows = [];
  rows.push({
    name: '1. Giấm cái sống chưa tiệt trùng',
    amt: fmtMl(starterMl),
    note:
      mode === 'propagate' && reserveMl > 0
        ? `Chắt giữ riêng ${fmtMl(reserveMl)} để ăn/dự phòng. Lắc đều lấy cả cặn đáy trước khi chia.`
        : 'Lắc nhẹ bình giống để lấy cả cặn vi khuẩn dưới đáy.'
  });

  const eth1 = Math.round(ethAddMl * 0.55);
  const eth2 = Math.round(ethAddMl) - eth1;
  const abvDay1 = ((eth1 * (safeStockAbv / 100) + pureEthanolFromBeer) / totalMl) * 100;

  if (twoStageEthanol && ethAddMl > 10) {
    rows.push({
      name: `2. Ethanol thực phẩm ${safeStockAbv}% (Châm 2 nhịp)`,
      amt: `Tổng ${fmtMl(ethAddMl)}`,
      note: `• Ngày 1: châm <strong>${fmtMl(eth1)}</strong> (~${abvDay1.toFixed(1)}% cồn đánh thức)<br/>• Ngày 3–4: châm nốt <strong>${fmtMl(eth2)}</strong>`
    });
  } else {
    rows.push({
      name: `2. Ethanol thực phẩm ${safeStockAbv}%`,
      amt: fmtMl(ethAddMl),
      note: 'Đổ vào SAU CÙNG khi nước dinh dưỡng đã nguội hẳn, khuấy nhẹ.'
    });
  }

  let nutLiquidMl = 0;
  let nutNoteStep1 = '';
  let isCookRequired = true;

  if (nutrient === 'yeast_sugar') {
    const yeastG = newL * safeYeastDose;
    const sugarG = newL * 5.0;
    const drops = Math.max(2, Math.round(newL * 3));
    nutLiquidMl = Math.min(Math.max(0, availableWaterMl), Math.max(100, Math.round(newMl * 0.22)));
    rows.push({
      name: '3. Men bánh mì khô (Instant Yeast)',
      amt: fmtG(yeastG),
      note: `${tspYeast(yeastG)} — Đun sôi 10–15 phút với ${fmtMl(nutLiquidMl)} nước để vỡ tế bào giải phóng đạm & vitamin B.`
    });
    rows.push({
      name: '4. Đường mía thô (hoặc mật ong)',
      amt: fmtG(sugarG),
      note: `${tspSugar(sugarG)} + <strong>${drops} giọt nước cốt chanh</strong> (đun chung với men giúp tách thành glucose/fructose).`
    });
    nutNoteStep1 = `Hòa <strong>${fmtG(yeastG)} men bánh mì</strong> + <strong>${fmtG(sugarG)} đường mía thô</strong> + <strong>${drops} giọt chanh</strong> vào <strong>${fmtMl(nutLiquidMl)} nước</strong>, đun sôi liu riu 10–15 phút. Tắt bếp để nguội hẳn xuống dưới 32°C rồi chắt lấy phần nước trong phía trên (bỏ cặn xác men).`;
  } else if (nutrient === 'rice_msg') {
    const riceWaterMl = Math.min(Math.max(0, availableWaterMl), Math.max(100, Math.round(newMl * 0.24)));
    const msgG = newL * 1.0;
    const sugarG = newL * 5.0;
    const drops = Math.max(2, Math.round(newL * 3));
    nutLiquidMl = riceWaterMl;
    rows.push({
      name: '3. Nước vo gạo đặc lần 1 (để đun)',
      amt: fmtMl(riceWaterMl),
      note: 'Giàu vitamin B, phốt pho, magie tự nhiên từ cám gạo.'
    });
    rows.push({
      name: '4. Mì chính (Bột ngọt - Glutamate)',
      amt: fmtG(msgG),
      note: `${tspMsg(msgG)} — Cung cấp axit glutamic tăng tốc vi khuẩn & chống sốc axit.`
    });
    rows.push({
      name: '5. Đường mía thô + Chanh',
      amt: fmtG(sugarG),
      note: `${tspSugar(sugarG)} + <strong>${drops} giọt chanh</strong>, đun sôi chung với nước vo gạo.`
    });
    nutNoteStep1 = `Đun sôi <strong>${fmtMl(riceWaterMl)} nước vo gạo đặc</strong> + <strong>${fmtG(msgG)} mì chính</strong> + <strong>${fmtG(sugarG)} đường mía thô</strong> + <strong>${drops} giọt chanh</strong> trong 10 phút. Để nguội hẳn dưới 32°C, gạn bỏ lớp cặn bột lắng đáy.`;
  } else if (nutrient === 'coconut_banana') {
    const cocoMl = Math.min(Math.max(0, availableWaterMl), Math.round(newMl * 0.45));
    const bananas = Math.max(0.5, newL * 0.5);
    const sugarG = newL * 4.5;
    nutLiquidMl = cocoMl;
    rows.push({
      name: '3. Nước dừa (tươi hoặc dừa già)',
      amt: fmtMl(cocoMl),
      note: 'Nguồn K, Mg, Ca, P tự nhiên cực mạnh.'
    });
    rows.push({
      name: '4. Chuối chín rục (dầm lọc nước)',
      amt: `${bananas.toFixed(1)} quả`,
      note: 'Nghiền nát với nước dừa, đun sôi 5–10 phút rồi lọc thật sạch bã qua vải xô để tránh nghẹt đá sủi.'
    });
    rows.push({
      name: '5. Đường mía thô',
      amt: fmtG(sugarG),
      note: `${tspSugar(sugarG)} (nếu dùng nước dừa xiêm rất ngọt có thể giảm một nửa).`
    });
    nutNoteStep1 = `Dầm <strong>${bananas.toFixed(1)} quả chuối chín</strong> vào <strong>${fmtMl(cocoMl)} nước dừa</strong> + <strong>${fmtG(sugarG)} đường mía thô</strong>, đun sôi 5–10 phút. Để nguội hoàn toàn và lọc qua vải xô sạch bỏ hết bã chuối.`;
  } else if (nutrient === 'pineapple') {
    const peelG = Math.max(60, Math.round(newL * 200));
    const sugarG = newL * 5.0;
    nutLiquidMl = Math.min(Math.max(0, availableWaterMl), Math.max(120, Math.round(newMl * 0.35)));
    rows.push({
      name: '3. Vỏ & lõi dứa (thơm) rửa sạch',
      amt: fmtG(peelG),
      note: 'Cắt nhỏ/đập dập, đun sôi lấy nước, bỏ bã.'
    });
    rows.push({
      name: '4. Đường mía thô',
      amt: fmtG(sugarG),
      note: `${tspSugar(sugarG)} — Đun cùng vỏ dứa 10 phút.`
    });
    nutNoteStep1 = `Đun sôi <strong>${fmtG(peelG)} vỏ/lõi dứa sạch</strong> + <strong>${fmtG(sugarG)} đường mía thô</strong> với <strong>${fmtMl(nutLiquidMl)} nước</strong> trong 10 phút. Để nguội hẳn, lọc bỏ bã lấy nước trong.`;
  } else if (nutrient === 'beer') {
    beerMl = Math.min(Math.max(0, availableWaterMl), beerMl);
    nutLiquidMl = beerMl;
    isCookRequired = false;
    rows.push({
      name: '3. Bia thường (~4.8% độ cồn)',
      amt: fmtMl(beerMl),
      note: 'Rót ra ca khuấy nhẹ cho bay bớt bọt ga trước khi pha (đã trừ sẵn cồn trong bia khỏi lượng Ethanol 96%).'
    });
    nutNoteStep1 = `Không cần đun nấu! Rót <strong>${fmtMl(beerMl)} bia</strong> ra ca cho bay bớt ga.`;
  } else if (nutrient === 'rice_yeast_ball') {
    const ballG = newL * 4.0;
    const sugarG = newL * 5.0;
    nutLiquidMl = Math.min(Math.max(0, availableWaterMl), Math.max(100, Math.round(newMl * 0.22)));
    rows.push({
      name: '3. Viên men cơm rượu (nghiền nát)',
      amt: fmtG(ballG),
      note: 'Thường ~1/2 đến 1 viên nhỏ/L. Bắt buộc đun sôi kỹ 10–15 phút để diệt men/mốc sống.'
    });
    rows.push({
      name: '4. Đường mía thô',
      amt: fmtG(sugarG),
      note: `${tspSugar(sugarG)} — Đun chung với men.`
    });
    nutNoteStep1 = `Nghiền mịn <strong>${fmtG(ballG)} viên men cơm rượu</strong> + <strong>${fmtG(sugarG)} đường mía thô</strong> vào <strong>${fmtMl(nutLiquidMl)} nước</strong>, đun sôi 10–15 phút. Để nguội hoàn toàn và gạn bỏ bã trấu/bột lắng đáy.`;
  } else if (nutrient === 'lab_std') {
    const yeG = totalL * 2.5;
    const gluG = totalL * 3.0;
    const nh4G = totalL * 1.5;
    const kh2G = totalL * 1.0;
    const mgG = totalL * 0.15;
    const caG = totalL * 0.09;
    rows.push({
      name: '3. Yeast Extract + Đường Glucose',
      amt: `${fmtG(yeG)} + ${fmtG(gluG)}`,
      note: 'Yeast Extract 2.5 g/L + Glucose 3 g/L'
    });
    rows.push({
      name: '4. Khoáng (NH₄)₂SO₄ + KH₂PO₄',
      amt: `${fmtG(nh4G)} + ${fmtG(kh2G)}`,
      note: '(NH₄)₂SO₄ 1.5 g/L + KH₂PO₄ 1.0 g/L'
    });
    rows.push({
      name: '5. Vi lượng MgSO₄·7H₂O + CaCl₂',
      amt: `${fmtG(mgG)} + ${fmtG(caG)}`,
      note: 'MgSO₄·7H₂O 0.15 g/L + CaCl₂ 0.09 g/L'
    });
    nutNoteStep1 =
      'Hòa tan hoàn toàn các muối khoáng, Yeast Extract và Glucose vào một phần nước sạch (khử trùng 121°C hoặc đun sôi 10 phút nếu cần vô trùng, rồi để nguội dưới 32°C).';
  } else if (nutrient === 'lab_fast') {
    const yeG = totalL * 26.2;
    const gluG = totalL * 5.1;
    rows.push({
      name: '3. Yeast Extract (Yin et al., 2018)',
      amt: fmtG(yeG),
      note: '26.2 g/L — Tăng sinh cực nhanh pha khởi động'
    });
    rows.push({
      name: '4. Đường Glucose',
      amt: fmtG(gluG),
      note: '5.1 g/L — Kết hợp sục khí mạnh ở 30°C'
    });
    nutNoteStep1 = `Hòa tan <strong>${fmtG(yeG)} Yeast Extract</strong> + <strong>${fmtG(gluG)} Glucose</strong> vào phần nước sạch, thanh trùng hoặc đun sôi để nguội về đúng 30°C. (Khi bán liên tục chu kỳ 12h, duy trì ethanol 50 mL/L).`;
  }

  const cleanWaterMl = Math.max(0, availableWaterMl - nutLiquidMl);
  rows.push({
    name: isCookRequired ? 'Nước sạch KHÔNG Clo (pha thêm cho đủ)' : 'Nước sạch KHÔNG Clo',
    amt: fmtMl(cleanWaterMl),
    note: 'Dùng nước lọc RO, nước khoáng không ga (Lavie...), hoặc nước đun sôi để nguội. Tránh nước máy còn Clo.'
  });

  let estTime = '7 – 12 ngày';
  if (fermEnv === 'air_warm') estTime = safeStarterPct >= 30 ? '5 – 9 ngày' : '7 – 12 ngày';
  else if (fermEnv === 'air_cool') estTime = '12 – 20 ngày';
  else if (fermEnv === 'semi_cont') estTime = '3 – 5 ngày (Lab sục khuấy: 12–48h)';
  else if (fermEnv === 'static') estTime = '30 – 60 ngày';

  const estAcidLow = (safeTargetAbv * 0.82).toFixed(1);
  const estAcidHigh = (safeTargetAbv * 0.94).toFixed(1);
  const minJarL = (totalL / 0.75).toFixed(1);

  const alerts = [];
  if (availableWaterMl < 0) {
    alerts.push({
      type: 'danger',
      html: '❌ <strong>Lỗi tỷ lệ:</strong> Độ cồn mục tiêu quá cao hoặc độ cồn đầu vào quá thấp so với lượng giấm cái. Hãy giảm tỷ lệ giấm cái hoặc tăng độ cồn nguyên liệu.'
    });
  }
  if (safeTargetAbv > 7.5) {
    alerts.push({
      type: 'warn',
      html: `⚠️ <strong>Cảnh báo sốc cồn:</strong> Nồng độ cồn ban đầu ${safeTargetAbv.toFixed(1)}% có thể làm chậm hoặc ức chế vi khuẩn. Nên giữ ở <strong>5.5% – 7.0%</strong> hoặc bật chế độ <strong>Châm cồn 2 nhịp</strong>.`
    });
  }
  if (mode === 'propagate' && totalL > 1.25 && totalL < 1.55) {
    alerts.push({
      type: 'warn',
      html: `⚠️ Nếu bạn đựng trong <strong>chai 1.5 Lít</strong>, thể tích ${totalL.toFixed(2)} L là hơi sát miệng khi sục khí (nên giữ ≤ 1.2 L để chừa 300 mL chống trào bọt).`
    });
  }
  if (fermEnv === 'static') {
    alerts.push({
      type: 'warn',
      html: 'ℹ️ <strong>Nuôi tĩnh không sục khí:</strong> Bắt buộc dùng bình/hũ <strong>miệng rộng</strong> (không dùng chai cổ nhỏ) để tăng tiếp xúc oxy bề mặt.'
    });
  }
  if (alerts.length === 0) {
    alerts.push({
      type: 'ok',
      html: '✅ <strong>Tỷ lệ tối ưu:</strong> Nồng độ cồn an toàn cho <em>Acetobacter</em>, đủ dưỡng chất và có khoảng trống chống trào hợp lý.'
    });
  }

  const airStep =
    fermEnv === 'static'
      ? 'Dùng bình thủy tinh <strong>miệng rộng</strong>, bịt kín miệng bằng 2–4 lớp vải xô/giấy lọc buộc dây chun (tuyệt đối không đậy nắp kín). Đặt nơi thoáng, ấm 28–32°C.'
      : 'Thả <strong>đá sủi khí bọt mịn</strong> (đã trụng nước sôi) nối máy sục khí bể cá xuống đáy bình, bịt miệng bình bằng vải xô/giấy lọc buộc dây chun. Chạy sục khí <strong>24/24</strong> ở <strong>28°C – 32°C</strong>.';

  const ethStepText =
    twoStageEthanol && ethAddMl > 10
      ? `<strong>Châm cồn nhịp 1:</strong> Đổ từ từ <strong>${fmtMl(eth1)} ethanol ${safeStockAbv}%</strong> vào bình, khuấy nhẹ. Sang <strong>Ngày 3–4</strong> (khi mùi cồn dịu bớt), châm nốt <strong>${fmtMl(eth2)}</strong> còn lại.`
      : `Đổ từ từ <strong>${fmtMl(ethAddMl)} ethanol ${safeStockAbv}%</strong> vào bình sau cùng, khuấy nhẹ đều.`;

  const steps = [
    `<strong>Chuẩn bị dinh dưỡng:</strong> ${nutNoteStep1}`,
    `<strong>Pha nền bình (bình sạch ≥ ${minJarL} L):</strong> Cho <strong>${fmtMl(cleanWaterMl)} nước sạch không Clo</strong> + phần dịch dinh dưỡng đã nguội hẳn + <strong>${fmtMl(starterMl)} giấm cái sống</strong> vào bình.`,
    `<strong>Châm cồn:</strong> ${ethStepText}`,
    `<strong>Lên men hiếu khí:</strong> ${airStep}`,
    `<strong>Thu hoạch &amp; Gối đầu:</strong> Sau khoảng <strong>${estTime}</strong>, khi hết hẳn mùi cồn cay và chua gắt (pH ~3.0–3.5), tắt sục khí. Chỉ rút <strong>50–70%</strong> giấm ra lọc dùng, giữ lại phần đáy để nuôi mẻ tiếp theo.`
  ];

  const plainTextRecipe = [
    `=== CÔNG THỨC NUÔI GIẤM NHANH (${fmtMl(totalMl)}) ===`,
    `- Bình chứa khuyến nghị: >= ${minJarL} L (chừa trống 25% chống trào)`,
    `- Thời gian dự kiến: ${estTime} | Thành phẩm: ~${estAcidLow}-${estAcidHigh}% axit`,
    `\nNGUYÊN LIỆU:`,
    ...rows.map((r) => `* ${r.name}: ${r.amt} (${stripTags(r.note.replace(/<br\s*\/?>/g, ' '))})`),
    `\nCÁC BƯỚC LÀM:`,
    `1. ${stripTags(nutNoteStep1)}`,
    `2. Pha ${fmtMl(cleanWaterMl)} nước sạch không Clo + dịch dinh dưỡng nguội + ${fmtMl(starterMl)} giấm cái sống.`,
    `3. ${stripTags(ethStepText)}`,
    `4. ${stripTags(airStep)}`,
    `5. Thu hoạch sau ${estTime}, giữ lại 30-50% đáy bình để gối đầu mẻ sau.`
  ].join('\n');

  const fillScale = 75;
  const tankLayers = [
    {
      label: `Giấm cái sống: ${fmtMl(starterMl)} (${safeStarterPct}%)`,
      heightPct: (starterMl / totalMl) * fillScale,
      color: '#d97706'
    },
    {
      label: `Nước dinh dưỡng + nước sạch: ${fmtMl(nutLiquidMl + cleanWaterMl)}`,
      heightPct: ((nutLiquidMl + cleanWaterMl) / totalMl) * fillScale,
      color: '#fde68a',
      border: '1px solid #d97706'
    },
    {
      label: `Ethanol ${safeStockAbv}%: ${fmtMl(ethAddMl)}`,
      heightPct: Math.max(3, (ethAddMl / totalMl) * fillScale),
      color: '#93c5fd'
    }
  ];

  return {
    totalMl,
    totalL,
    starterMl,
    reserveMl,
    ethAddMl,
    beerMl,
    nutLiquidMl,
    cleanWaterMl,
    availableWaterMl,
    minJarL,
    estTime,
    estAcid: `~${estAcidLow} – ${estAcidHigh}% axit`,
    rows,
    alerts,
    steps,
    tankLayers,
    plainTextRecipe
  };
}
