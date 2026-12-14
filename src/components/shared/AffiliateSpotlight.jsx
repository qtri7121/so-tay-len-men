import React from 'react';

export const AFFILIATE_PRODUCTS = {
  nzmp: {
    id: 'nzmp',
    badge: '🛒 Nguyên liệu chuẩn cho Kefir',
    title: 'Sữa Bột Nguyên Kem New Zealand (NZMP) — Túi 1kg tách lẻ từ bao 25kg',
    desc: 'Giàu ~24.5% đạm Casein & ~26% béo. Pha được ~7 Lít sữa (chỉ ~22.8k/L), giúp sữa chua đặc úp ngược & nấm đẻ nhánh nhanh.',
    url: 'https://s.shopee.vn/AUwLHXUkPw',
    cta: 'Mua trên Shopee (1kg) ↗'
  },
  rawSugar: {
    id: 'rawSugar',
    badge: '🛒 Nguyên liệu chuẩn nuôi Giấm',
    title: 'Đường Mía Thô Nguyên Chất Dạng Bột Nghệ An (Đường Nâu Bột)',
    desc: 'Giữ nguyên rỉ mật & khoáng Ca, Mg, K tự nhiên. Dễ hòa tan, giúp vi khuẩn Acetobacter khởi động nhanh và cho giấm thơm dịu.',
    url: 'https://s.shopee.vn/AUwLHfrdgp',
    cta: 'Mua trên Shopee ngay ↗'
  }
};

export default function AffiliateSpotlight({ productKey }) {
  const product = AFFILIATE_PRODUCTS[productKey];
  if (!product) return null;

  return (
    <div className="affiliate-card no-print">
      <div className="affiliate-badge">{product.badge}</div>
      <div className="affiliate-body">
        <div className="affiliate-info">
          <div className="affiliate-title">{product.title}</div>
          <p className="affiliate-desc">{product.desc}</p>
        </div>
        <a
          className="affiliate-cta"
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {product.cta}
        </a>
      </div>
    </div>
  );
}
