# Sổ Tay Lên Men (`com.ferment.sotaylenmen`)

Ứng dụng Android & Web offline 100% hợp nhất 2 công cụ:
1. **Nuôi Giấm Nhanh Từ Ethanol 96%** (8 nguồn dinh dưỡng, 2 chế độ, châm cồn 2 nhịp, 4 tab cẩm nang khoa học).
2. **Sữa Chua & Nhân Giống Nấm Kefir Sữa** (F1 Nuôi hạt ép đẻ, F2 Nhân bản từ sữa cái, Dự toán đẻ nhánh & bán giống, 6 tab sổ tay khoa học).
3. **Hẹn Giờ Lên Men** (Thông báo cục bộ Android qua `@capacitor/local-notifications`, fallback trình duyệt).

## Tech Stack
- **Vite + React 18** (100% offline bundle trong `dist/`, không CDN ngoài)
- **Vitest** (Unit test logic tính toán `vinegarCalc.js` & `kefirCalc.js`)
- **Capacitor 6 Android** (`@capacitor/core`, `@capacitor/android`, `@capacitor/clipboard`, `@capacitor/local-notifications`, `@capacitor/splash-screen`, `@capacitor/status-bar`)

## Lệnh phát triển
```bash
npm install
npm test          # Chạy Vitest unit tests
npm run dev       # Chạy dev server trên trình duyệt
npm run build     # Build bản offline vào dist/
npm run cap:sync  # Build dist/ và đồng bộ sang android/
```

## Build APK tự động trên GitHub Actions
Workflow `.github/workflows/build-apk.yml` tự động chạy `npm test`, `npm run build`, sinh icon/splash, đồng bộ Capacitor và build `so-tay-len-men.apk` (tải tại tab **Actions → Artifacts → `so-tay-len-men-apk`**).
