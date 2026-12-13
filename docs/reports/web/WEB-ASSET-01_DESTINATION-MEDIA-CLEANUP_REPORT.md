# WEB-ASSET-01 — Centralized Destination Media & Project Image Cleanup Report

## Trạng thái

**WEB-ASSET-01 — READY_FOR_WEB_LEAD_REVIEW** · 2026-12-13.

Đã chuẩn hóa toàn bộ ảnh tĩnh của Destination Đà Nẵng về **một thư mục phẳng duy nhất** (`apps/web/public/assets/destinations/da-nang/`), xây dựng **Centralized Destination Image Registry** (`destinationMediaRegistry.js` + `da-nang.media.js`, nền tảng mở rộng cho cả 10 điểm đến Việt Nam), chuyển đổi 11 ảnh JPG của Destination Film sang WebP chất lượng cao, dọn sạch 7 ảnh không sử dụng/đã bị thay thế trên toàn repository, sửa 2 fallback ảnh chết có sẵn (`/assets/danang/hero.jpg`), và xác minh **0 lỗi ảnh 404 / 0 ảnh vỡ / 58/58 ảnh Đà Nẵng HTTP 200 / 12/12 ảnh tương tác WEB-UX-12** trên Chrome thực tế tại `https://localhost:3443/`.

---

## 1. Thống kê Trước & Sau (Working Tree · Production Build · Git History)

> **Phân biệt phạm vi dung lượng:**
> - **Working Tree** và **Production Build Output (`apps/web/dist`)** giảm thực tế như bảng dưới.
> - **Git History** **không thay đổi** (không thực hiện rewrite Git history theo yêu cầu bảo toàn).

| Hạng mục | Trước | Sau | Giảm |
|---|---:|---:|---:|
| Tổng số file ảnh (Working Tree) | 233 | 226 | −7 file (−3.0%) |
| Tổng dung lượng ảnh (Working Tree) | 78.46 MB (82,270,157 B) | 68.95 MB (72,303,877 B) | −9.51 MB (−12.1%) |
| Số ảnh tĩnh Đà Nẵng (`public/assets/destinations/da-nang/`) | 62 (4 thư mục con) | 58 (0 thư mục con) | −4 file (−6.5%) |
| Dung lượng ảnh tĩnh Đà Nẵng | 25.24 MB (26,465,408 B) | 17.37 MB (18,208,610 B) | −7.87 MB (−31.2%) |
| Ảnh trùng lặp nhị phân (Exact SHA-256) | 0 | 0 | 0 |
| Ảnh không sử dụng / legacy đã thay thế (`apps/web/public/`) | 7 (2.88 MB) | 0 (0.00 MB) | −7 file (−100%) |
| Dung lượng Production Build (`apps/web/dist`) | 63.98 MB (67,082,759 B) | 54.49 MB (57,140,715 B) | −9.49 MB (−14.8%) |
| Dung lượng Git History (`.git/`) | Không đổi | Không đổi | 0 MB (không rewrite) |

### Tóm tắt thao tác tài nguyên

- **Tổng số ảnh đã xóa:** **7 ảnh** (tổng **2.88 MB**):
  - Đà Nẵng (`4 ảnh · 1.25 MB`):
    - `apps/web/public/assets/destinations/da-nang/nature/closer-canopy.webp` (301.8 KB · `C: UNUSED`)
    - `apps/web/public/assets/destinations/da-nang/nature/forest-2.webp` (265.2 KB · `C: UNUSED`)
    - `apps/web/public/assets/destinations/da-nang/nature/forest-main.webp` (612.3 KB · `D: LEGACY REPLACED` bởi `inside/forest.webp`)
    - `apps/web/public/assets/destinations/da-nang/nature/ocean-3.webp` (102.1 KB · `D: LEGACY REPLACED` bởi `inside/ocean-dawn.webp`)
  - Hà Nội (`3 ảnh · 1.63 MB`, đã đối chiếu 0 tham chiếu runtime và dọn mục tương ứng khỏi `manifest.json` lịch sử; không tái cấu trúc thư mục Hà Nội):
    - `apps/web/public/assets/destinations/hanoi/heritage/van-mieu-legacy-sanctuary.webp` (689.9 KB · `D: LEGACY REPLACED` bởi `van-mieu-courtyard-legacy.webp`)
    - `apps/web/public/assets/destinations/hanoi/heritage/van-mieu-legacy-sanctuary-mobile.webp` (198.3 KB · `D: LEGACY REPLACED`)
    - `apps/web/public/assets/destinations/hanoi/old-quarter/story-beats/hang-bac-craft.webp` (781.2 KB · `D: LEGACY REPLACED` trong `oldQuarterScenes.js`)
- **Tổng số ảnh đã hợp nhất (exact duplicate):** **0** (kiểm tra SHA-256 trên toàn bộ 233 ảnh cho thấy 0 nhóm trùng nhị phân; không gộp nhầm các ảnh khác góc chụp/mục đích tương tác).
- **Tổng số ảnh đã chuyển đổi định dạng:** **11 ảnh** (`film/*.jpg` → `.webp` Q88 `method=6`, giữ nguyên độ phân giải gốc `1344×756` và `864×1152`), giảm từ **9.05 MB → 2.43 MB** (tiết kiệm **6.62 MB / −73.2%**).
- **Tổng dung lượng tiết kiệm thực tế:** **9.51 MB (−12.1%)** trên Working Tree và **9.49 MB (−14.8%)** trên Production Build (`apps/web/dist`).

---

## 2. Cấu trúc thư mục Đà Nẵng cuối cùng & Centralized Image Registry

### Thư mục ảnh tĩnh Đà Nẵng (Phẳng 100%, 0 thư mục con)

- Đường dẫn duy nhất: `apps/web/public/assets/destinations/da-nang/`
- Tổng số file: **58 file `.webp`**, **0 thư mục con** (đã loại bỏ hoàn toàn `film/`, `nature/`, `nature/covers/`, `nature/inside/`).
- Quy tắc đặt tên tuân thủ 100% `da-nang-{category}-{subject}-{variant}.webp`:
  - **City / Holiday / Heritage / Lifestyle (11 ảnh chuyển từ `film/*.jpg`):** `da-nang-city-arrival-panorama.webp`, `da-nang-beach-my-khe-morning.webp`, `da-nang-city-han-dragon-bridge.webp`, `da-nang-heritage-hoi-an-lanterns.webp`, `da-nang-lifestyle-coastal-coffee.webp`, `da-nang-holiday-family-resort.webp`, `da-nang-holiday-couple-sunset.webp`, `da-nang-holiday-coastal-golf.webp`, `da-nang-holiday-resort-spa.webp`, `da-nang-heritage-my-son-sanctuary.webp`, `da-nang-heritage-hue-citadel.webp`.
  - **Scene 01 Opening Panorama (1 ảnh):** `da-nang-panorama-bay-mountains.webp`.
  - **WEB-UX-12 6 Cover đại diện (6 ảnh, bảo toàn SHA-256 gốc):** `da-nang-beach-my-khe-cover.webp`, `da-nang-forest-son-tra-cover.webp`, `da-nang-mountain-hai-van-cover.webp`, `da-nang-cave-marble-mountains-cover.webp`, `da-nang-river-han-cover.webp`, `da-nang-waterfall-forest-cover.webp`.
  - **WEB-UX-12 12 Ảnh nền tương tác tái dựng AI (12 ảnh, bảo toàn SHA-256 gốc):** `da-nang-beach-my-khe-dawn.webp`, `da-nang-beach-my-khe-day.webp`, `da-nang-forest-son-tra-canopy.webp`, `da-nang-mountain-hai-van-base.webp`, `da-nang-mountain-hai-van-road.webp`, `da-nang-mountain-hai-van-ridge.webp`, `da-nang-mountain-hai-van-cloud.webp`, `da-nang-river-cu-de-twilight.webp`, `da-nang-river-han-banks.webp`, `da-nang-river-han-son-tra.webp`, `da-nang-river-han-mouth.webp`, `da-nang-waterfall-suoi-mo-stream.webp`.
  - **Documentary / Gallery / Scene 03 Exhibition Plates (28 ảnh, bảo toàn SHA-256 gốc):** `da-nang-beach-my-khe-shoreline.webp`, `da-nang-beach-east-coast-palms.webp`, `da-nang-beach-my-khe-aerial.webp`, `da-nang-beach-non-nuoc-waves.webp`, `da-nang-forest-son-tra-mist.webp`, `da-nang-wildlife-douc-family.webp`, `da-nang-wildlife-douc-portrait.webp`, `da-nang-wildlife-yuhina-bird.webp`, `da-nang-wildlife-punchinello-butterfly.webp`, `da-nang-flora-ba-na-bellflower.webp`, `da-nang-mountain-hai-van-coast.webp`, `da-nang-mountain-hai-van-pass.webp`, `da-nang-mountain-hai-van-panorama.webp`, `da-nang-mountain-hai-van-fog.webp`, `da-nang-cave-marble-portal.webp`, `da-nang-cave-huyen-khong-rays.webp`, `da-nang-cave-marble-peaks.webp`, `da-nang-cave-huyen-khong-wall.webp`, `da-nang-cave-marble-veins.webp`, `da-nang-cave-huyen-khong-shaft.webp`, `da-nang-river-cu-de-sunset.webp`, `da-nang-river-han-promenade.webp`, `da-nang-river-han-vista.webp`, `da-nang-river-thuan-phuoc-estuary.webp`, `da-nang-waterfall-suoi-mo-pool.webp`, `da-nang-waterfall-do-quyen-cascade.webp`, `da-nang-waterfall-bach-ma-valley.webp`, `da-nang-waterfall-suoi-mo-closeup.webp`.

### Vị trí Centralized Image Registry (mở rộng cho 10 điểm đến)

- Foundation dùng chung: [destinationMediaRegistry.js](../../../apps/web/src/features/destinations/data/media/destinationMediaRegistry.js)
- Registry Đà Nẵng (58 entries + metadata KO/VI, category, credit, AI flags, defaultPosition): [da-nang.media.js](../../../apps/web/src/features/destinations/data/media/da-nang.media.js)
- Unit test tự động đối chiếu 1–1 thư mục phẳng ↔ registry: [da-nang.media.test.js](../../../apps/web/src/features/destinations/data/media/da-nang.media.test.js)
- Các module đã chuyển sang đọc hoàn toàn qua Registry (không còn đường dẫn hardcode):
  - [daNangFilm.data.js](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/daNangFilm.data.js)
  - [da-nang.climate.js](../../../apps/web/src/features/destinations/data/climate/da-nang.climate.js)
  - [da-nang.nature.js](../../../apps/web/src/features/destinations/data/nature/da-nang.nature.js)
  - [TripBuilderMorph.jsx](../../../apps/web/src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.jsx) (sửa fallback chết `/assets/danang/hero.jpg` → `getDaNangMediaSrc('city-arrival-panorama')`)
  - [MyTrip.jsx](../../../apps/web/src/features/my-trip/MyTrip.jsx) (sửa fallback chết `/assets/danang/hero.jpg` → `getDaNangMediaSrc('city-arrival-panorama')`)

---

## 3. Xác minh bảo toàn 12 ảnh tương tác & 6 cover WEB-UX-12 sau migration

- Phân biệt tách bạch 100% file trùng basename khi gộp phẳng (ví dụ `nature/covers/forest.webp` → `da-nang-forest-son-tra-cover.webp` và `nature/inside/forest.webp` → `da-nang-forest-son-tra-canopy.webp`), xác minh SHA-256 khớp bit-for-bit trước và sau di chuyển.
- Riêng `da-nang-mountain-hai-van-cloud.webp` xác minh SHA-256 gốc `065a9e465576d50f81dbd5ee186f63a8f85f1796be1cc2565d7db9351b4b2e11` khớp tuyệt đối.
- Xác minh trực tiếp trên Chrome (`https://localhost:3443/destinations/da-nang#nature`, `Network.setCacheDisabled(true)`): đủ **12/12** ảnh nền tương tác và **6/6** cover đại diện liên kết đúng DOM runtime, **0** request gọi lại đường dẫn cũ `/film/`, `/nature/`, `/climate/`.

---

## 4. Các tệp Protected / Chưa xóa (Category F) & Ghi nhận ngoài phạm vi

- **Protected Catalog Demo Evidence (giữ nguyên 100%):** `docs/reports/web/danang-catalog-demo/` (**44 file JPG · 19.62 MB**, gồm 10 ảnh `media/*.jpg` và 34 ảnh `cover-v2/*.jpg`). Toàn bộ được tham chiếu trực tiếp từ [DA-NANG_CATALOG-DEMO-DATA_REPORT.md](DA-NANG_CATALOG-DEMO-DATA_REPORT.md), `manifest.json`, `cover-v2-manifest.json` như hồ sơ nguồn upload Shared Media Storage trong khi **G4 LOCKED** — giữ nguyên và không xóa.
- **Tài sản chia sẻ đa điểm đến (giữ nguyên):** `apps/web/public/assets/home/hero/*.webp` (10 điểm đến), `apps/web/public/assets/home/product-collection/*.jpg` (10 danh mục dùng dynamic template `/assets/home/product-collection/${id}.jpg`, đã tối ưu 15–33 KB/file), `apps/web/public/assets/brand/*`, `apps/web/public/logo.png`, và toàn bộ ảnh đang sử dụng của Hà Nội (`apps/web/public/assets/destinations/hanoi/`).
- **Protected Business Media (không chạm):** `.local/`, `audit-evidence/`, Supabase Storage, Canonical Shared Media Storage, DB/API media, `ADMIN_AGENT` assets.
- **Tham chiếu pre-existing ngoài phạm vi `apps/web/` ghi nhận bởi bộ quét:**
  - `apps/admin/src/features/products/accommodation/roomManagerModel.ts` chứa chuỗi placeholder `/assets/marketplace/accommodation.jpg` (thuộc phạm vi Admin Accommodation, giữ nguyên theo Protected Scope và báo cáo để xử lý trong đợt Admin phù hợp).
  - `apps/admin/tests/catalog-alignment.test.ts` (`/assets/test.webp`) và `apps/api/tests/integration/admin.test.ts` (`/assets/test.jpg`, `/assets/test-2.jpg`) là chuỗi test fixture tổng hợp.

---

## 5. Kết quả kiểm tra Broken References, Build & Live Chrome Regression

- **Kiểm tra Broken References & Registry:**
  - `0` đường dẫn cũ `/assets/destinations/da-nang/(film|nature|climate)/` trong source code.
  - `0` broken local asset references trong toàn bộ `apps/web/`.
  - `0` unused static images còn sót trong `apps/web/public/`.
  - Đối chiếu 1–1 giữa 58 file vật lý trong `da-nang/` và 58 entry trong `da-nang.media.js`: **PASS**.
- **Automated Tests & Production Builds:**
  - `node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js apps/web/src/features/destinations/data/destinationRoutes.test.js`: **7/7 PASS**.
  - `npm run validate:locales`: **PASS** (Global UI 477 keys, Da Nang 484 keys).
  - `npm --workspace @superez/web run build`: **PASS** (`apps/web/dist` = 54.49 MB, giảm 9.49 MB).
  - `npm --workspace @superez/admin run build`: **PASS** (`tsc --noEmit` + `vite build`).
- **Live Chrome Regression (`https://localhost:3443/`, Disable Cache):**
  - Đã kiểm tra: Homepage (`/`), Đà Nẵng Discovery (`/destinations/da-nang`, `#climate`, `#nature` + chuyển KO/VI + điều hướng 6 chủ đề và 12 ảnh tương tác), Đà Nẵng Itinerary (`/destinations/da-nang/itinerary`), Hà Nội (`/destinations/ha-noi`), Phú Quốc (`/destinations/phu-quoc`), Marketplace (`/marketplace`), My Trip (`/my-trip`), Admin Portal (`/admin/`).
  - Kết quả: **58/58** ảnh phẳng Đà Nẵng trả `200 OK`, **0** HTTP 404 ảnh local, **0** request tới thư mục con cũ, **0** broken local `<img>`, **0** horizontal overflow, **0** page/console errors mới.

---

## 6. Quy tắc dài hạn & Vị trí bản khôi phục ngoài repository

- Đã bổ sung quy tắc quản trị media điểm đến và Centralized Image Registry vào [docs/guidelines/DEVELOPMENT.md](../../guidelines/DEVELOPMENT.md#4-destination-media--centralized-image-registry-rules-web-asset-01).
- **Bản khôi phục ngoài repository (đầy đủ 67 file gốc + `recovery-manifest.json` kèm SHA-256):**
  `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\recovery\WEB-ASSET-01-backup\`
- Đã dọn toàn bộ script kiểm thử tạm trong `scratch/`; không lưu screenshot vào repository; không commit/push hoặc deploy Production.
