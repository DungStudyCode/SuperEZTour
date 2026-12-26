# WEB-RELEASE-02 — Da Nang & Phu Quoc Comprehensive Visual, Interaction & Performance QA

- **Trạng thái release candidate:** **`WEB_RELEASE_02_READY_FOR_ADMIN_DEPLOY`** (Blog giữ `SEPARATED_DRAFT_ONLY`)
- **Ngày hoàn tất:** `2026-12-26T22:20:00+07:00`
- **Branch / Commit nền:** `main` · `2f9b9b197c008e4a426a57cee72270b82e9f8bda` (đồng bộ `origin/main`)
- **Phạm vi:** Đà Nẵng (7 Screens + Service Discovery + Blog) & Phú Quốc (SC01–SC07 + đủ 6 thế giới `Island Universe` gồm `HonThomWorld` V2 + Service Discovery + Blog), Commerce / Card V2.1 / PDP / My Trip, Media Audit, 13-Viewport Matrix, `prefers-reduced-motion`, WebGL-disabled, so sánh Localhost vs Production.
- **Không thực hiện:** Không commit, không push, không deploy Production, không tự publish Blog draft, không mở Wave 02, không gửi lead/booking thật lên Production.

---

## 1. Kiểm kê Route & Module (Source Truth)

| Tuyến / Module | Component chính | Trạng thái QA |
|---|---|---|
| `/destinations/da-nang` | `DaNangDiscoveryPage.jsx` + `ViewportSceneController` (SC01 `#hero` → SC02 `#discover` → SC03 `#climate` → SC04 `#nature` → SC05 `#attractions` → SC06 `#culinary` → `#discovery-itinerary-bridge` → `#journal` → SC07 `#final-cta`) | `PASS` |
| `/destinations/phu-quoc` | `PhuQuocDiscoveryPage.jsx` + `ViewportSceneController` (SC01 `#hero` → SC02 `#pearl-island` → SC03 `#season` → SC04 `#into-the-blue` → SC05 `#island-wonders` → `#commerce-gateway` → SC07 `#final-cta`) | `PASS` |
| Island Universe (6 worlds) | `bac-dao` (`#north-island`), `trung-tam-tay` (`#west-coast`), `dong-dao` (`#east-island`), `nam-dao` (`#south-island`), `hon-thom` (`#hon-thom` · `HonThomWorld` V2 — 12 scenes), `cum-ba-dao` (`#three-islands`) | `PASS` |
| `/destinations/da-nang/itinerary` | `DestinationCommerceHub.jsx` (18 sản phẩm live qua Shared API) | `PASS` |
| `/destinations/phu-quoc/itinerary` | `DestinationCommerceHub.jsx` (26 sản phẩm live qua Shared API) | `PASS` |
| `/marketplace` & PDP | `Marketplace.jsx`, `ProductDetail.jsx`, `PremiumProductCard.jsx` (Card V2.1) | `PASS` |
| `/my-trip` | `MyTrip.jsx` | `PASS` |
| `/destinations/{da-nang,phu-quoc}/blog` & `/blog` | `SignatureTravelJournal.jsx` + `blogApi.js` (24 + 24 bài nguồn; dev-only draft preview) | `PASS` (DB `PUBLISHED = 0`) |

---

## 2. Kết quả kiểm thử Đà Nẵng (Chrome thật — `1440×900`, `1920×1080`, `2560×1440`, `768×1024`, `390×844`)

- **SC01 `#hero` (`AirplanePortalScene`):** `height: 7650px`, `4` ảnh, `0` lỗi tải, nguyên bản cabin/cửa sổ đã Owner phê duyệt (`PASS`).
- **SC02 `#discover` (`DaNangDestinationFilm`):** `height: 900px` sticky, `11` ảnh, `0` lỗi tải (`PASS`).
- **SC03 `#climate` (`SignatureClimateExplorer`):** `12` ảnh, `1` canvas, `0` lỗi tải; đã thử chọn tháng `T7` (`30°`), mở accordion (`7` mục), `54` SVG icons (`PASS`). **Đã sửa lỗi P1 mobile `390×844`** (xem Mục 10).
- **SC04 `#nature` (`SignatureNatureLandscapes`):** `34` ảnh, `1` canvas, `0` lỗi tải (`PASS`).
- **SC05 `#attractions` (`SignatureIconicAttractions`):** `height: 9587px`, `21` ảnh, `0` lỗi tải, dock 6 thumbnail (Bà Nà, Linh Ứng, Cầu Rồng, Ngũ Hành Sơn, Hội An, Mikazuki) rõ nét (`PASS`).
- **SC06 `#culinary` (`SignatureCulinaryJourney`):** `height: 7258px`, `20` ảnh, `0` lỗi tải, callout món ăn (`Bánh Tráng Cuốn Thịt Heo`) sắc nét (`PASS`).
- **Bridge `#discovery-itinerary-bridge`:** `height: 1695px`, `5` ảnh, `0` lỗi tải (`PASS`).
- **Journal `#journal`:** `0px` khi DB chưa xuất bản (`PASS`).
- **SC07 `#final-cta` (`SharedSignatureBrandEnding`):** `height: 2385px`, `1` ảnh, `1` canvas, không còn legacy footer (`PASS`).
- **Tổng trang Đà Nẵng (Vite dev):** `docHeight: 77536px`, `108/108` ảnh tải tốt (`0` broken, `0` low-res), `7` `.pin-spacer`, `4` canvas, `docOverflowX: 0`, `pageerror: 0`. Rời route sang `/destinations/phu-quoc`: dọn sạch `pinSpacers: 1`, `dnHeroLeftover: false`.

---

## 3. Kết quả kiểm thử Phú Quốc SC01–SC07 (Chrome thật)

- **SC01 `#hero` (`PhuQuocLivingIslandScene`):** `height: 5940px`, `7` ảnh, `2` canvas, `0` broken, **không có cửa sổ máy bay** (`hasAirplane: false`) (`PASS`).
- **SC02 `#pearl-island` (`SignatureIslandPostcards`):** `height: 6120px`, `4` ảnh, `0` broken (`PASS`).
- **SC03 `#season` (`SignatureClimateExplorer` — theme `phu-quoc`):** `height: 5760px`, `11` ảnh, `1` canvas, `0` broken (`PASS`). **Đã sửa lỗi P1 mobile `390×844`** (xem Mục 10).
- **SC04 `#into-the-blue` (`PhuQuocIntoTheBlueScene`):** `height: 5940px`, `4` ảnh, `1` canvas, `0` broken; tia nắng, cá và thanh độ sâu hoạt động rõ (`PASS`).
- **SC05 `#island-wonders` (`LivingIslandMap`):** `height: 3780px`, `1` canvas, `6/6` dock pills (`01 Bắc đảo`, `02 Trung tâm và Tây đảo`, `03 Đông đảo`, `04 Nam đảo`, `05 Hòn Thơm`, `06 Cụm 3 đảo`), kính lúp An Thới hiển thị rõ `05 Hòn Thơm` & đường viền đứt vàng bao `06 Cụm 3 đảo` (`PASS`).
- **Commerce Gateway `#commerce-gateway`:** `height: 1678px`, `5` ảnh, `0` broken (`PASS`).
- **SC07 `#final-cta`:** `height: 2385px`, `1` ảnh, `1` canvas, `0` broken (`PASS`).

---

## 4. Kiểm thử đầy đủ 6 thế giới `Island Universe` (Phú Quốc SC05)

| World ID | Hash | Chiều cao cuộn | Ảnh (Broken) | Canvas | OverflowX | Trạng thái |
|---|---|---:|---:|---:|---:|---|
| `bac-dao` | `#north-island` | `20,922px` | `30 (0)` | `6` | `0px` | `PASS` (đã nâng tương phản scrubber `Grand World`) |
| `trung-tam-tay` | `#west-coast` | `18,135px` | `16 (0)` | `3` | `0px` | `PASS` |
| `dong-dao` | `#east-island` | `21,780px` | `20 (0)` | `4` | `0px` | `PASS` |
| `nam-dao` | `#south-island` | `29,883px` | `31 (0)` | `5` | `0px` | `PASS` (CH02 & CH09 v2 sạch) |
| `hon-thom` | `#hon-thom` | `12 scenes` | `26 (0)` | Có | `0px` | `PASS` (`data-world-id="hon-thom"`, quay lại bản đồ → `#island-wonders`, `stillMounted: false`) |
| `cum-ba-dao` | `#three-islands` | `30,134px` | `47 (0)` | `3` | `0px` | `PASS` |

**Xác minh trực quan `HonThomWorld` V2 (`1440×900`):**
- `S01` (`p=0.78`): chữ **`HÒN THƠM`** cân giữa, không bị cắt, cáp treo rõ nét.
- `S02`: bản đồ tương tác + thẻ preview `Mắt Đại Bàng`.
- `S03`: Aquatopia + hiệu ứng trượt máng nước.
- `S04`: cổng gỗ Exotica Village + 3 thẻ biên tập.
- `S05`: tàu lượn gỗ Mộc Xà Thịnh Nộ + đường ray SVG tương tác + nút `Bỏ qua chuyển động mạnh ↓`.
- `S12`: finale `YOUR NEXT ADVENTURE` + chip các khu vực đã khám phá + CTA vàng `Khám phá dịch vụ ↗`.

---

## 5. Commerce, Card V2.1, PDP & My Trip

- **`/destinations/phu-quoc/itinerary`:** hiển thị `26` sản phẩm live (từ API), Card V2.1 `16:10`, badge `EZ COMFORT` / `EZ PREMIUM`, mã sản phẩm (`PT-PQC-0011`, `PT-PQC-0007`, `PT-PQC-0012`), `0` lỗi ảnh (`PASS`).
- **`/destinations/da-nang/itinerary`:** hiển thị `18` sản phẩm live, Card V2.1 sạch (`DN-HOIAN-BANA-5D4N`, `PT-DAD-0005`, `PT-DAD-0010`), `0` lỗi ảnh (`PASS`).
  - *Ghi chú P3:* Ô danh mục `05 Vé & Voucher` của Đà Nẵng hiện hiển thị nền navy tối không ảnh bìa do Đà Nẵng chưa có sản phẩm công khai thuộc nhóm `attraction-tickets`/`dining`/`spa-wellness`/`cruises`.
- **`/marketplace`:** đồng nhất Card V2.1, không hiện `Xem nhanh`, không nhãn `hạng dịch vụ` (`PASS`).
- **PDP mẫu (`/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`):** `hasPrice: true`, `hasUnit: true` (`8.684.800 ₫ / khách`, tổng `34.739.200 ₫`), `hasTierBadge: true` (`EZ PREMIUM`), `overflowX: 0`, `brokenImgs: 0` (`PASS`).
- **`/my-trip`:** tải sạch, `0` lỗi (`PASS`).

---

## 6. Blog Đà Nẵng & Phú Quốc

- **Nguồn JSON (`apps/api/data/blog/`):** `da-nang-articles.json` (**24 bài**), `phu-quoc-articles.json` (**24 bài**).
- **Production build (`import.meta.env.DEV === false`):** `/destinations/da-nang/blog` và `/destinations/phu-quoc/blog` đều **`hasDraftBanner: false`**, **`articleCount: 0`** — **không rò rỉ banner `"Bản duyệt nội dung · Chưa xuất bản"` ra Customer** (`PASS`).
- **Dev review (`import.meta.env.DEV === true`):** hiển thị đẹp đầy đủ bài Phú Quốc & Đà Nẵng dưới chế độ xem trước nội bộ (`PASS`).
- *Ghi chú P3:* Ở `/blog` toàn cục (`1440×900`), khi hiển thị đủ 10 danh mục trên 1 hàng, 3 nhãn cuối bị cắt nhẹ dấu `…` (`Kinh ngh…`, `Biển đảo …`, `Vui chơi …`).

---

## 7. KO/VI & Tiền tệ — Xung đột quyết định Product Owner cần xác nhận

- **Phát hiện quan trọng:** File `apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx` (dòng 188) hiện vẫn hiển thị 2 nút chọn tiền tệ thủ công **`KRW` / `VND`** (kèm `superez.marketCurrency.v1` trong `displayCurrency.js`), được đưa vào từ **commit `5073a26`** (`Unify product editors, tier and currency display...`) đã nằm trên `origin/main` (`2f9b9b1`) và **đang chạy trên Production**.
- **Mâu thuẫn:** Yêu cầu trước đó `WEB-GLOBAL — UNIFIED LANGUAGE & AUTOMATIC CURRENCY` chỉ định bỏ chọn tiền tệ thủ công (`KO → KRW`, `VI → VND`).
- **Xử lý an toàn:** **Không tự ý rollback commit `5073a26`** của hệ thống hiện hành. Đề xuất Product Owner xác nhận một trong hai hướng sau khi deploy/trước sprint kế tiếp: (a) giữ toggle `KRW/VND` theo `5073a26`, hoặc (b) gỡ lại nút `KRW/VND` để khóa 100% tự động theo ngôn ngữ.

---

## 8. Ma trận 13 Viewport (Production Bundle `apps/web/dist`)

Kiểm tra `document.documentElement.scrollWidth - window.innerWidth` trên cả `/destinations/da-nang` và `/destinations/phu-quoc`:

| Viewport | Đà Nẵng | Phú Quốc |
|---|---|---|
| `3840×2160` | `0px` (`PASS`) | `0px` (`PASS`) |
| `3440×1440` | `0px` (`PASS`) | `0px` (`PASS`) |
| `2560×1440` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1920×1200` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1920×1080` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1536×864` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1440×900` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1366×768` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1280×720` | `0px` (`PASS`) | `0px` (`PASS`) |
| `1024×768` | `0px` (`PASS`) | `0px` (`PASS`) |
| `768×1024` | `0px` (`PASS`) | `0px` (`PASS`) |
| `390×844` | `0px` (`PASS`) | `0px` (`PASS`) |
| `360×800` | `0px` (`PASS`) | `0px` (`PASS`) |

---

## 9. Hiệu năng, `prefers-reduced-motion` & WebGL-disabled

| Hạng mục | Đà Nẵng | Phú Quốc | Ghi chú |
|---|---|---|---|
| Production local `TTFB` | `2 ms` | `2 ms` | `http://127.0.0.1` serving `apps/web/dist` |
| Production local `FCP` | `84 ms` | `48 ms` | `PASS` |
| `JS Heap used` | `11.82 MB` | `19.41 MB` | `PASS` |
| `resources` initial | `56` | `57` | `PASS` |
| `prefers-reduced-motion: reduce` | `ov: 0px` (`PASS`) | `ov: 0px` (`PASS`) | Không tắt nội dung |
| Chrome tắt WebGL (`--disable-webgl`) | `webgl: false`, `4` hero imgs, `0` lỗi (`PASS`) | `webgl: false`, `7` hero imgs, `0` lỗi (`PASS`) | Fallback sạch |
| Thiết bị vật lý iOS / Android | `NOT TESTED` | `NOT TESTED` | Chỉ kiểm thử Chromium CDP/emulation |

---

## 10. Lỗi đã phát hiện & Đã sửa trong lượt QA này

1. **P1 — Mobile `390×844` `SignatureClimateExplorer` ép 2 cột (ảnh hưởng cả Đà Nẵng SC03 & Phú Quốc SC03):**
   - *Nguyên nhân gốc:* `FLOW_MEDIA_QUERY` chỉ chuyển sang `.sce-flow` khi `prefers-reduced-motion: reduce` (chuẩn `WEB-PERF-08`), nhưng `SignatureClimateExplorer.css` trước đó chỉ khai báo xếp dọc 1 cột cho `.sce-flow`, thiếu rule cho `.sce-stage` tại `@media (max-width: 900px)`.
   - *Khắc phục:* Bổ sung block `@media (max-width: 900px)` và mở rộng `@media (max-width: 640px)` cho `.sce-stage` tại `SignatureClimateExplorer.css`.
   - *Xác minh lại:* **Đà Nẵng `390×844`** `gridCols: "362px"`, `photoW: 362`, `accW: 362`, `overflowX: 0`; **Phú Quốc `390×844`** `gridCols: "362px"`, `photoW: 362`, `accW: 362`, `overflowX: 0` (`PASS`).
2. **P2 — Contract attribute không đồng nhất trên `HonThomWorld.jsx`:**
   - *Khắc phục:* Bổ sung `data-world-id="hon-thom"` đồng bộ với 5 world còn lại.
3. **P2 — Độ tương phản thanh scrubber `Grand World` (`NorthernIslandWorld.css`):**
   - *Khắc phục:* Thêm nền kính tối mờ (`rgba(6, 18, 28, 0.72)` + `backdrop-filter: blur(8px)`) để `Bản ngày | Chiều vàng | Hoàng hôn | Lên đèn | Lễ hội đêm` sắc nét trên nền kiến trúc rực màu.
4. **P2 — Script `test:perf` trong `apps/web/package.json` trỏ file test đã xóa:**
   - *Khắc phục:* Đổi `livingIslandFlight.test.js` → `livingIslandExpansion.test.js` (`42/42 PASS`).

---

## 11. Các lưu ý P2/P3 còn lại (không chặn deploy)

- `P2` **Active chapter highlight lúc vừa reset `scrollTop = 0` trong `EastIslandWorld` / `SouthIslandWorld` / `ThreeIslandsWorld`:** khi cuộn nhảy đột ngột từ đáy về đầu trang trong script, chip nav giữ active chương cuối cho tới tick rAF tiếp theo.
- `P2` **Xung đột `LanguageSelector.jsx` nút `KRW`/`VND`** (xem Mục 7 — chờ Product Owner chốt).
- `P3` **Console `401 (Unauthorized)` khi chưa đăng nhập:** 2 request auth check mặc định lúc vào trang (không ảnh hưởng UI).
- `P3` **`/destinations/da-nang/itinerary` ô `05 Vé & Voucher` không có ảnh bìa** (do `0` sản phẩm công khai trong nhóm này).
- `P3` **`/blog` toàn cục cắt nhẹ 3 nhãn danh mục cuối** tại `1440px`.
- `P3` **`vendor-three` > 500 kB** (`518.56 kB`, gzip `129.14 kB`) & `my-trip/store.js` mixed static+dynamic import (cảnh báo build có sẵn).

---

## 12. Media Audit & Linux Case-Sensitivity

- **`apps/web/public/assets/destinations/da-nang`:** `118` files, `32.31 MB`, `0` zero-byte, `0` duplicate SHA-256.
- **`apps/web/public/assets/destinations/phu-quoc`:** `440` files, `73.27 MB`, `0` zero-byte, `0` duplicate SHA-256 (bao gồm `39` WebP `phu-quoc-hon-thom-*.webp`).
- **Missing media refs trong `apps/web/src`:** `0`.
- **Linux case-sensitivity import issues:** `0`.

---

## 13. Đối chiếu Shared API & dữ liệu Local vs Production (chỉ đọc)

| Endpoint | Local (`https://localhost:3443`) | Production (`https://superez.site`) |
|---|---|---|
| `/health` | `200` | `200` |
| `/api/v1/catalog/categories` | `200` (`10` categories) | `200` (`10` categories) |
| `/api/v1/catalog/products` (phân trang) | **`44` sản phẩm** (`26` Phú Quốc, `18` Đà Nẵng; `PREMIUM: 14`, `COMFORT: 24`, `SIGNATURE: 6`) | **`44` sản phẩm** (khớp 100%) |
| `/api/v1/blog/articles` | `200` (`total: 0`) | `200` (`total: 0`) |

---

## 14. So sánh giao diện Localhost vs Production (`https://superez.site`)

| Hạng mục | Release Candidate Local | Production hiện tại (`2f9b9b1`) |
|---|---|---|
| `HonThomWorld` V2 (12 scenes + 39 WebP) | **Có (`PASS`)** | **Chưa có** (`#hon-thom` bị xóa hash, `hasHonThomV2: false`) |
| `SouthIslandWorld` CH02 & CH09 v2 | **Có (`PASS`)** | **Chưa có** |
| Fix mobile `390×844` `SignatureClimateExplorer` | **Có (`PASS`)** | **Chưa có** |
| Fix contrast scrubber `Grand World` | **Có (`PASS`)** | **Chưa có** |
| 43 file `WEB-PERF-06..11` / `Canvas2D` / `FloatingActions` | **Có** | **Chưa có** |
| Tiêu đề mặc định trên Production | VI/KO theo locale | KO (`다낭 — 럭셔리 프라이빗 맞춤 여행`) |
| Lỗi console / broken img trên Prod (chỉ đọc) | `0` broken img | `0` broken img, `0` overflowX, `0` pageerror |

---

## 15. Kết quả Automated Tests, Lint, Typecheck & Build

- **Web Unit Tests (30 files):** **`200/200 PASS`** (`775ms`).
- **`npm --prefix apps/web run test:perf` (sau sửa `package.json`):** **`42/42 PASS`** (`438ms`).
- **ESLint (các file Phú Quốc vừa sửa):** **`0` errors**, `1` warning pre-existing (`PhuQuocIslandUniverseScene.jsx`).
- **Typecheck:** **`API_TSC=0`**, **`ADMIN_TSC=0`**.
- **Dual Production Builds `@superez/web`:** `VITE_MARKETPLACE_ENABLED=false` (**`PASS`**), `VITE_MARKETPLACE_ENABLED=true` (**`PASS`**, `11.13s`).

---

## 16. Dọn dẹp & Phạm vi chưa xác minh

- **Dọn dẹp:** Đã xóa toàn bộ thư mục scratch QA (`wr02`, `SCRATCH_EXISTS=False`). Không để lại ảnh/video/script test tạm trong repository.
- **Chưa xác minh (`NOT TESTED`):** Thiết bị vật lý iOS Safari / Android Chrome; phiên đăng nhập Admin online (`P0-01`/`P1-12`); luồng gửi lead thật (cấm tạo lead/booking thật).

---

## 17. SHA-256 Manifest (Các tệp release trọng yếu đã kiểm chứng)

```text
170b5e6bd4e0f9330c7a7e039c524865e0cdc72a29f592c6875a23c9b3bf0d34  apps/web/package.json
3777d055bfd543605fd3cb740f15c7adcf19aa2141f7fcf2c3e6ef913bdea3c  apps/web/src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.css
70e10bc6050faebf281d5244b1108821ba03f08b049249ad4a41c30bf338bc68  apps/web/src/features/destinations/components/PhuQuoc/HonThomWorld.jsx
815313740e2311bb24a7b0b45aac9e5e9d30d9d331aeb93251469f46838ebd0b  apps/web/src/features/destinations/components/PhuQuoc/HonThomWorld.css
af400b7b160dcc08538c340808b611e5532e86c9784a402d4fbabbafea9bd5de  apps/web/src/features/destinations/components/PhuQuoc/honThom.data.js
369fd817a296bfed8ec5faed0fa082de95601f6973be480ecf12985ae2f71786  apps/web/src/features/destinations/components/PhuQuoc/honThom.test.js
6fcdc9d7f38915508531eef400f3ed14b3641dba01bff07402134f285526db79  apps/web/src/features/destinations/components/PhuQuoc/honThomEngine.js
32557eb04a4b70136026ddae5698b3714f42b0a15db87ae5bc04f98e1ce00dd8  apps/web/src/features/destinations/components/PhuQuoc/NorthernIslandWorld.css
d2536b33301bd9c4e6de6a330389b973f772313b2704471592e1d76e704d6b4b  apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx
9860c68cd33bd8cab5d366bc855399a72ea188c7fd4fd9865b4091ac87bb621e  apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIslandUniverseScene.jsx
3111c024a8117c929c22756bede55372e59c821c0b7b9b4e4e8d92c9fd82c110  apps/web/src/features/destinations/components/PhuQuoc/SouthIslandWorld.jsx
1d3f096b9a1f7de0173a39e51c304297ef9779ab6b3e1eb1a4a6ec928b94399e  apps/web/src/features/destinations/components/PhuQuoc/SouthIslandWorld.css
86379a17a70f9b16bbfb1c42fd50578c672c168199b366c3e34ae60614896063  apps/web/src/features/destinations/components/PhuQuoc/southIsland.data.js
44cdcced5aff10d7c15cb595aef84e94c389624ccafa20015eeedbb197b7f3ba  apps/web/src/features/destinations/data/media/phu-quoc.media.js
61c1786265fba9e0326f979320c8237a01bb2d4e7761c37b94942184590f5bec  apps/web/src/pages/Home/sections/HeroBanner/HeroCanvas2DStage.jsx
ceb0a6ae77d75f8a25aa5d15d2c847dca24ece9735d8b91eaf0435411ecaae2b  apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx
efe7cd0ef331b356f563d33065d662a17e5c603512092cd7cf41f41331b00b79  apps/web/src/components/layout/FloatingActions/FloatingActions.jsx
2bee3f23c2d1a4efdf3b860f781179fad03a5e3baa9dd84ab0bd3c4c15aa4c41  apps/web/src/components/layout/FloatingActions/FloatingActions.css
581190c4f4a1342ab6fe7846922a052d9d3d9d78a00329d0f69d551ca8f98cae  apps/web/src/core/performance/performanceGovernance.test.js
```

*(Kèm `39` tệp `apps/web/public/assets/destinations/phu-quoc/phu-quoc-hon-thom-*.webp` đã xác minh `0` zero-byte và `0` trùng SHA-256.)*
