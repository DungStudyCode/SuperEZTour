# WEB-PQ-09 — PA3 Signature Destination Cinematic Intro (6 Island Universe Worlds)

- **Trạng thái:** **`WEB_PQ_09_DEPLOYED_READY_FOR_REAL_DEVICE_OWNER_REVIEW`**
- **Commit SHA (`origin/main`):** **`8e473dc5f28b8cfce898ee2852a83c367bcf2065`** (`14` files, `+1701/-227`; stage riêng `WEB-PQ-09`, bảo toàn công việc agent khác và commit `60db3a3`)
- **Production Release:** **`/var/www/superez/releases/20261230-132438-8e473dc-dd5cdb85`**
- **Entry Bundle Hash:** **`index-D9g4jg1J.js`** (`361.41 kB` / gzip `117.60 kB`) · `PhuQuocIslandUniverseScene-KEi6I42D.js` (`489.54 kB`)
- **Rollback Target:** **`/var/www/superez/releases/20261230-120621-02b22b1-16a578fa`**
- **Backup Tarball:** **`/opt/superez/backups/web-pre-8e473dc-20261230-120621-02b22b1-16a578fa.tar.gz`** (`188M`)
- **URL Production trực tiếp (đã xác minh mở đúng khu vực Mobile & Desktop):**
  - `https://superez.site/destinations/phu-quoc#north-island` (`01/08` · `BẮC ĐẢO` / `푸꾸옥 북부` / `North Phu Quoc`)
  - `https://superez.site/destinations/phu-quoc#west-coast` (`01/08` · `TRUNG TÂM & TÂY ĐẢO` / `푸꾸옥 중부 & 서부` / `Central & West Coast`)
  - `https://superez.site/destinations/phu-quoc#east-island` (`01/07` · `ĐÔNG ĐẢO` / `푸꾸옥 동부` / `East Phu Quoc`)
  - `https://superez.site/destinations/phu-quoc#south-island` (`01/10` · `NAM ĐẢO` / `푸꾸옥 남부` / `South Phu Quoc`)
  - `https://superez.site/destinations/phu-quoc#three-islands` (`01/09` · `CỤM 3 ĐẢO` / `푸꾸옥 3섬` / `Three Islands`)
  - `https://superez.site/destinations/phu-quoc#hon-thom` (`01/10` · `HÒN THƠM` / `혼똠섬` / `Hon Thom`)
- **Bằng chứng ngoài repo:** `WEB-PQ-09-FINAL-EVIDENCE/index.html` (`before/`, `after/`, `live/`, `qr/`, `videos/`, `monitor_15m.log`).

## 1. Kiến trúc & File thay đổi
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/islandSignature.config.js`
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/signaturePaths.generated.js` (Great Vibes, SIL OFL 1.1)
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/IslandHandwrittenSignature.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/IslandSignatureIntro.jsx` & `.css`
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/islandSignature.test.js`
- Tích hợp 6 World: `NorthernIslandWorld.{jsx,css}`, `WestCoastWorld.jsx`, `EastIslandWorld.jsx`, `SouthIslandWorld.jsx`, `ThreeIslandsWorld.jsx`, `HonThomWorld.jsx`.
- **Lỗi thật đã phát hiện & sửa trong QA cuối:** Dải tối `#071926` cao `54px` ở đáy `bac-dao` trên mobile `390×844` do rule `.isig-world-bac-dao .isig-stage { height: calc(100svh - 54px); }` cũ ghi đè biến động `--isig-vh` (`pbGap: 76px → 22px`, `stageBotGap: 0px` trên cả 16 viewport).

## 2. Kết quả kiểm thử & Giám sát Production
- **Automated Tests & Lint:** Web unit `46/46` PASS · Performance/Governance `42/42` (`GOV-01..12`) PASS · PQ Worlds `47/47` (`PQ09-01..03`, `NORTH/WEST/EAST/SOUTH/THREE/HONTHOM`) PASS · ESLint `0` lỗi / `0` cảnh báo.
- **Dual-Flag Build:** `VITE_MARKETPLACE_ENABLED=false` PASS · `VITE_MARKETPLACE_ENABLED=true` PASS (`13.14s` pre-fix, `12.62s` post-fix, `12.06s` clean worktree deploy).
- **Pre-deploy QA (Localhost Chrome emulation):**
  - 6/6 World Desktop `1440×900` VI & KO (`rootH: 2115`, `travel: 1272–1287px`, `broken: []`, `ovX: 0`, `scOvX: 0`, `pageErrors: []`).
  - 6/6 World Mobile `390×844` VI + quay video WebM hiệu ứng chữ ký cuộn xuôi/ngược (`ovX: 0`, `scOvX: 0`, `pageErrors: []`).
  - Ma trận `16/16` viewport (`320×568` → `2560×1440`): `ovX: 0`, `scOvX: 0`, **`stageBotGap: 0`**, `pbGap: 22–92px`.
  - Roundtrip mở/đóng `bac-dao` ↔ bản đồ: **`5/5` PASS**.
- **LIVE Production Verification (`https://superez.site`):**
  - Entry script: `https://superez.site/assets/index-D9g4jg1J.js`.
  - ViVu before/after: `HTTP 200` / `HTTP 200`; `/health`: `200`; `/vivu/`: `200`; `/api/v1/catalog/products?limit=1`: `200`.
  - 6/6 World Mobile `390×844` & Desktop `1440×900`: mở đúng khu vực, đúng tiêu đề PA3, `ovX: 0`, `scOvX: 0`, `stageBotGap: 0`, `pbGap: 22px`, `0` page error.
  - 8/8 route hồi quy (`/`, `/destinations/da-nang`, `/destinations/ha-noi`, `/destinations/phu-quoc`, `/destinations/phu-quoc/itinerary`, `/destinations/phu-quoc/blog`, `/my-trip`, `/consultation`): HTTP `200`, `ovX: 0`.
- **Giám sát Production `15.25` phút (`06:26:30Z → 06:41:50Z`):** `5/5` mốc xanh (`0m`, `3.75m`, `7.5m`, `11.25m`, `15.25m`) — `HOME=200 HASH=True PQ=200 CATALOG=200`.
- **Ghi chú trung thực:** Đã tạo 6 QR Code cho Product Owner quét trên điện thoại thật; **thiết bị vật lý iOS/Android thực tế, Safari WebKit, Slow 4G/CPU 4×-6×/WebGL-disabled riêng cho lần chạy deploy cuối chưa kiểm chứng vật lý** (browser emulation Chrome Desktop/Mobile đã PASS).
