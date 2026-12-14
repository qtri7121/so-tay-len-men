export const VINEGAR_KB_TABS = [
  {
    id: 'kb-swap',
    label: 'Bảng quy đổi Lab ↔ Bếp',
    type: 'table',
    headers: ['Hóa chất phòng Lab', 'Vai trò với Acetobacter', 'Thay thế rẻ tiền tại nhà'],
    rows: [
      [
        '<strong>Đường Glucose</strong><br>(1.5 – 5.1 g/L)',
        'Nguồn carbon khởi động nhanh',
        '<strong>Đường mía thô</strong> (đun với 2–3 giọt chanh để tách thành glucose + fructose), <strong>mật ong</strong>, <strong>chuối chín</strong>, <strong>nước dừa</strong>.'
      ],
      [
        '<strong>Yeast Extract</strong> (2–3 g/L)<br>+ <strong>(NH₄)₂SO₄</strong> (1–2 g/L)<br>+ <strong>KH₂PO₄</strong> (1 g/L)',
        'Đạm (Nitơ), Phốt pho, Kali, Vitamin B tổng hợp enzyme',
        '<strong>Men bánh mì đun sôi 10–15 phút</strong> (hòa tan ~30–50% nên dùng 3–5 g/L rồi gạn nước trong), hoặc <strong>Nước vo gạo + Mì chính (Glutamate)</strong>, hoặc <strong>Bia</strong>, <strong>Viên men rượu</strong>.'
      ],
      [
        '<strong>MgSO₄·7H₂O</strong> (0.1–0.2 g/L)<br>+ <strong>CaCl₂</strong> (0.09 g/L)',
        'Ion Mg²⁺, Ca²⁺ bảo vệ màng tế bào &amp; kích hoạt enzyme',
        '<strong>Nước khoáng thiên nhiên không ga</strong> (Lavie...), <strong>rỉ mật trong đường mía thô</strong>, <strong>nước dừa</strong>, hoặc <strong>Muối Epsom thực phẩm</strong> (chính là MgSO₄·7H₂O).'
      ]
    ]
  },
  {
    id: 'kb-science',
    label: 'Tại sao Đun Men & Đường Thô?',
    type: 'sections',
    sections: [
      {
        heading: '1. Tại sao phải ĐUN SÔI men bánh mì (hoặc nước vo gạo, dừa, dứa)?',
        items: [
          'Nếu để <strong>men sống</strong> vào bình, nấm men sẽ cạnh tranh ăn đường &amp; oxy, tiếp tục sinh CO₂ tạo mùi men rượu và bọt tràn.',
          'Đun sôi <strong>10 – 15 phút</strong> sẽ giết chết nấm men và phá vỡ màng tế bào, giải phóng <strong>axit amin, phốt phát, vitamin B</strong> ra nước cho vi khuẩn giấm ăn trực tiếp.',
          '<strong>Mẹo nâng cấp:</strong> Ngâm men bánh mì với nước ấm <strong>~50°C trong 1 tiếng</strong> trước khi đun sôi 10 phút giúp enzyme tự phân cắt protein thành axit amin dễ hấp thụ hơn hẳn. Sau khi nguội nên <strong>lắng 15–30 phút và chắt lấy nước trong</strong> để giấm trong và không bị mùi men.'
        ]
      },
      {
        heading: '2. Tại sao Đường mía thô tốt hơn đường cát trắng, và vai trò của Mì chính?',
        items: [
          '<strong>Đường mía thô</strong> giữ lại rỉ mật chứa sẵn Ca, Mg, K, P, Fe, Zn. Tuy nhiên đường mía gần như <strong>không có Đạm</strong> nên vẫn phải đi kèm men đun hoặc mì chính/nước vo gạo.',
          'Đun đường mía với <strong>vài giọt chanh/giấm</strong> giúp thủy phân sucrose thành <strong>glucose + fructose</strong> dễ hấp thụ. Không cho quá 5 g/L để tránh giấm bị ngọt lợ hoặc sinh nấm mốc.',
          '<strong>Mì chính (Monosodium Glutamate):</strong> Là muối của Axit Glutamic — axit amin chủ lực giúp <em>Acetobacter pasteurianus</em> tăng tổng hợp đạm và chống sốc axit mạnh mẽ.'
        ]
      }
    ]
  },
  {
    id: 'kb-semi',
    label: 'Bí quyết Gối đầu vĩnh viễn',
    type: 'sections',
    sections: [
      {
        heading: 'Kỹ thuật Bán Liên Tục (Gối đầu) — Mẻ sau chỉ còn 3–5 ngày (hoặc 12–48 giờ)',
        items: [
          'Khi mẻ đầu tiên đã hết mùi cồn cay, chua gắt đạt chuẩn (pH ~3.0 – 3.5), <strong>đừng đổ hết ra</strong>.',
          'Chỉ rút <strong>50% – 70%</strong> lượng giấm thành phẩm để sử dụng, giữ lại <strong>30% – 50%</strong> giấm và cặn vi khuẩn dưới đáy bình.',
          'Pha ngay một mẻ nước dinh dưỡng + cồn 96% mới (tính theo phần thể tích bù vào, chọn chế độ <strong>Gối đầu 30–50%</strong> ở máy tính trên) và đổ thẳng vào bình. Vì bỏ qua giai đoạn nhân quân số ban đầu, giấm mới sẽ hoàn thành nhanh gấp 2–3 lần!'
        ]
      },
      {
        heading: 'Thanh trùng & Bảo quản giấm thành phẩm',
        items: [
          'Giấm rút ra ăn dần: lọc qua giấy lọc cà phê/vải mịn. Nếu muốn giữ lâu không bị nhạt chua hay nổi váng dày, đun cách thủy nhẹ ở <strong>65°C – 70°C trong 15–20 phút</strong> rồi đóng chai thủy tinh kín (lưu ý: giấm đã đun nóng sẽ chết vi khuẩn, không dùng làm giống lại được nữa).'
        ]
      }
    ]
  },
  {
    id: 'kb-trouble',
    label: 'Sự cố & An toàn',
    type: 'sections',
    sections: [
      {
        heading: 'Các lỗi thường gặp & Cách xử lý',
        items: [
          '<strong>Quên tắt sục khí khi hết cồn (Overoxidation):</strong> Nếu hết sạch cồn mà vẫn sục khí mạnh lâu ngày, <em>Acetobacter</em> sẽ oxy hóa ngược axit axetic thành CO₂ + H₂O làm giấm bị nhạt dần. Ngửi thấy hết mùi cồn và chua đạt thì ngừng sục, đóng chai hoặc châm cồn nuôi tiếp.',
          '<strong>Mùi sơn móng tay / keo dán (Ethyl acetate):</strong> Thường xảy ra khi bị sốc cồn quá cao hoặc thiếu oxy/thiếu đạm. Khắc phục bằng cách tăng sục khí, giảm cồn khởi đầu xuống ~5% hoặc chia châm 2 nhịp.',
          '<strong>Nước máy có Clo:</strong> Clo trong nước máy giết vi khuẩn giấm. Luôn dùng nước lọc RO, nước khoáng đóng chai không ga, hoặc nước máy đã đun sôi để nguội qua đêm.',
          '<strong>Phân biệt Con giấm vs Nấm mốc:</strong> Lớp màng trắng mịn, trơn bóng, dai như thạch trên mặt là <em>con giấm</em> (tốt). Nếu thấy lông tơ xanh, đen, cam hoặc có mùi thối khú là nhiễm nấm mốc/tạp khuẩn &rarr; đổ bỏ toàn bộ và tiệt trùng bình bằng nước sôi.',
          '<strong>Ruồi giấm (<em>Drosophila</em>):</strong> Luôn bịt miệng bình bằng vải xô dày 2–4 lớp hoặc giấy lọc cà phê buộc dây chun chặt, không dùng vải thưa lỗ to.'
        ]
      }
    ]
  }
];
