# WEB-PQ-03 — PHÚ QUỐC · SCREEN 03: SIGNATURE TROPICAL CLIMATE (YOUR PERFECT SEASON)

- **Trạng thái:** `WEB-PQ-03_READY_FOR_OWNER_UI_UX_REVIEW`
- **Ngày hoàn tất:** 2026-12-13
- **Chủ sở hữu triển khai:** `WEB_AGENT`
- **Route nghiệm thu:** `https://localhost:3443/destinations/phu-quoc#season` (toàn hành trình: `https://localhost:3443/destinations/phu-quoc`)
- **Phạm vi thực hiện:** Chỉ triển khai **SC03 Phú Quốc — Your Perfect Season** tái sử dụng nền tảng dùng chung `SignatureClimateExplorer` (không sao chép component, không thay đổi giao diện Đà Nẵng), đồng thời cập nhật lộ trình Phú Quốc loại bỏ `SC04 — Into the Blue` theo xác nhận trực tiếp của Product Owner. Không sửa SC01, SC02, các màn Đà Nẵng, Commerce, API hay Database. Chưa deploy Production.

---

## 1. Nguồn dữ liệu khí hậu Phú Quốc đã xác minh

Toàn bộ 12 tháng dữ liệu tại `apps/web/src/features/destinations/data/climate/phu-quoc.climate.js` được đối chiếu độc lập cho **Phú Quốc** (không sao chép số liệu Đà Nẵng, không bịa số liệu):

- **Nguồn chính 01:** **World Meteorological Organization (WMO) — Trạm khí tượng Phú Quốc `48917`** (`10.22°N, 103.97°E`, độ cao `3 m`), chuẩn khí hậu 30 năm **Climatological Standard Normals 1991–2020** (ấn bản WMO / Tokyo Climate Center JMA) cho nhiệt độ trung bình tháng (`°C`) và lượng mưa trung bình tháng (`mm`).
- **Nguồn chính 02:** **Quy chuẩn kỹ thuật quốc gia QCVN 02:2022/BXD** (Số liệu điều kiện tự nhiên dùng trong xây dựng — Trạm khí tượng Phú Quốc, Kiên Giang) cho nhiệt độ cao/thấp trung bình ngày (`°C`) và số ngày mưa trung bình tháng (`≥ 0.1 mm`).

| Tháng | Nhiệt độ TB (°C) | Thấp – Cao (°C) | Lượng mưa TB (mm) | Số ngày mưa (≥ 0.1 mm) | Phân mùa |
|---|---:|---:|---:|---:|---|
| Tháng 1 | 26.8 | 22.8 – 30.5 | 31 | 5 | Mùa khô (`dry`) |
| Tháng 2 | 27.3 | 23.6 – 31.1 | 21 | 4 | Cao điểm mùa khô (`dry`) |
| Tháng 3 | 28.4 | 24.7 – 32.1 | 90 | 6 | Mùa khô ấm (`warmDry`) |
| Tháng 4 | 29.0 | 25.5 – 32.4 | 137 | 10 | Giao mùa nắng ấm (`warmDry`) |
| Tháng 5 | 29.0 | 25.6 – 31.4 | 230 | 16 | Đầu mùa mưa (`monsoonEarly`) |
| Tháng 6 | 28.4 | 25.3 – 30.0 | 369 | 20 | Mùa mưa Tây Nam (`monsoonPeak`) |
| Tháng 7 | 27.9 | 25.0 – 29.5 | 438 | 22 | Giữa mùa mưa (`monsoonPeak`) |
| Tháng 8 | 27.9 | 24.9 – 29.2 | 415 | 23 | Cao điểm mưa (`monsoonPeak`) |
| Tháng 9 | 27.6 | 24.7 – 29.2 | 542 | 22 | Đỉnh mưa năm (`monsoonPeak`) |
| Tháng 10 | 27.6 | 24.3 – 29.9 | 326 | 20 | Cuối mùa mưa (`monsoonEarly`) |
| Tháng 11 | 27.8 | 24.0 – 30.3 | 180 | 13 | Đầu mùa khô (`monsoonEarly`) |
| Tháng 12 | 27.1 | 22.9 – 30.0 | 77 | 7 | Mùa khô vàng (`dry`) |
| **Cả năm** | **~27.8** | **22.8 – 32.4** | **~2,855 mm** | **~168 ngày** | **2 mùa rõ rệt** |

- **Minh bạch khí tượng & An toàn biển đảo (KO/VI):** Giao diện phân biệt rõ chuẩn khí hậu trung bình 30 năm với dự báo thời tiết theo ngày và nhấn mạnh **không cam kết điều kiện biển êm hay lặn san hô an toàn chỉ dựa vào tháng** — luôn phụ thuộc dự báo gió sóng từng ngày và quy định cảng vụ địa phương.

---

## 2. Kiến trúc tái sử dụng & Ba phân cảnh SC03

### 2.1 Mở rộng nền tảng dùng chung (Zero duplication, Zero Da Nang regression)
- Tái sử dụng trực tiếp `SignatureClimateExplorer.jsx`, `ClimateAtmosphereCanvas.jsx`, `ClimateExplorerIcons.jsx` và `SignatureClimateExplorer.css` bằng cơ chế tham số hóa theo `climateData`:
  - `layoutMode: 'tropical-3-scene'` (`540vh` desktop, `refreshPriority: -4` sau SC01 `0` và SC02 `-2`).
  - `theme: 'phu-quoc'` scope riêng `[data-climate-theme="phu-quoc"]` theo bảng màu Phú Quốc (Ocean Teal `#087F8C`, Pearl Sand `#F5EFE1`, Lagoon Blue `#65C9C3`, Tropical Green `#28513D`, Sunset Gold `#E7AD68`, Deep Navy `#102238`).
  - `chartConfig` riêng cho Phú Quốc (`22°–32°C`, `600 mm`), cột mưa Ocean Teal & đường nhiệt Sunset Gold.
  - Bổ sung Signature SVG Icons (`SeasonSnorkelingIcon`, `SeasonResortIcon`, `SeasonNatureIcon`, `TipSeaSafetyIcon`) và hiệu ứng sóng biển ven bờ tinh tế trong `ClimateAtmosphereCanvas.jsx` (tự động dừng `0/sec` khi ngoài viewport).

### 2.2 Timeline cuộn 3 Scene (GSAP ScrollTrigger)
- **Scene 01 — The Changing Island (`00–45%`):**
  - `00–10%`: Reveal panorama bãi biển Phú Quốc sáng trong (`phu-quoc-living-beach-panorama.webp`, giữ cùng địa điểm & cùng góc máy khi đổi tháng, không phủ tối toàn ảnh) và tiêu đề editorial.
  - `10–35%`: Reveal biểu đồ khí hậu 12 tháng, 3 chỉ số chính (nhiệt độ TB, lượng mưa, số ngày mưa), Signature Weather Icons và thanh timeline 12 tháng hỗ trợ hover, click, scrub và touch.
  - `35–45%`: Interaction hold để khám phá tự do cả 12 tháng.
- **Ocean Wave Masking Transition (`45–55%`):** Màn sóng biển SVG 2 tầng (Lagoon Blue & Pearl Sand) lướt mượt mở sang Scene 02.
- **Scene 02 — Find Your Island Season (`55–75%`):** Stagger reveal 6 thẻ ảnh trải nghiệm (`Biển đảo`, `Lặn ngắm san hô`, `Gia đình`, `Honeymoon`, `Nghỉ dưỡng`, `Khám phá thiên nhiên`) với 6 ảnh riêng biệt chất lượng cao; chọn trải nghiệm lập tức highlight dải tháng phù hợp trên timeline và đồng bộ `selectedMonth` xuyên suốt SC03.
- **Editorial Transition (`75–85%`) & Scene 03 — Island Travel Guide (`85–100%`):** Cẩm nang 6 chủ đề (`Trang phục`, `Chống nắng`, `Chuẩn bị mùa mưa`, `An toàn biển đảo`, `Gia đình có trẻ nhỏ`, `Người lớn tuổi`) tự động cập nhật theo tháng đang chọn với Premium Accordion và **Custom Month Selector 4×3**.
- **Điều hướng 3 Scene + Cuộn ngược:** Thanh dock 3 mục + `Bỏ qua` (tới `#final-cta`) cho phép cuộn hoặc click nhảy trực tiếp giữa 3 Scene, cuộn ngược phục hồi chính xác 100%, không autoplay, không scroll trap.

---

## 3. Media `WEB-ASSET-01` & Shared Performance Engine

- Bổ sung 2 ảnh mở chất lượng cao không watermark vào thư mục phẳng `apps/web/public/assets/destinations/phu-quoc/` (tổng `27` tệp WebP phẳng, `0` thư mục con, `0` nhân bản):
  - `phu-quoc-climate-coral-reef.webp` (`1280×720` `284 KB` + `768w` `126 KB`) — Public Domain (USFWS/NOAA Archive · Wikimedia Commons), `aiArtwork: false`.
  - `phu-quoc-climate-family-lagoon.webp` (`1280×720` `257 KB` + `768w` `74 KB`) — Vivu Vietnam · CC BY-SA 4.0 (Bãi Kem Phú Quốc · Wikimedia Commons), `aiArtwork: false`.
- Tái sử dụng 4 ảnh sẵn có từ `phu-quoc.media.js` (`postcard-pearl-nature`, `postcard-golden-moments`, `postcard-slow-living`, `living-island-panorama`) — không nhân bản tệp.
- **Progressive & Adaptive Rendering:** Gắn trong `<ViewportSceneController id="season">` ở `PhuQuocDiscoveryPage.jsx` với lazy split riêng (`phu-quoc.climate` `49.22 KB` raw / `16.68 KB` gz). Tại `y = 0`, SC03 ở trạng thái `DORMANT` (`0` DOM, `0` chunk climate, `0 KB` `vendor-three`); chế độ `LITE` / `prefers-reduced-motion` / Tablet-Mobile (`≤1024px`) chuyển sang flow layout tự nhiên không pin trap.

---

## 4. Kết quả kiểm thử (Production Build & Chrome)

| Hạng mục | Kết quả | Bằng chứng đo thực tế |
|---|---|---|
| Performance & Governance Tests | **26/26 PASS** | `npm --workspace @superez/web run test:perf` (gồm `phu-quoc.media.test.js` 13+ assets 1–1) |
| Customer Web Unit Tests | **39/39 PASS** | `npm --workspace @superez/web test` (**65/65 tổng PASS**) |
| Production Build (`@superez/web`) | **PASS** | `✓ built in 10.20s`, `PhuQuocDiscoveryPage` `17.47 KB` raw (`5.42 KB` gz), `phu-quoc.climate` lazy `49.22 KB` |
| Progressive Isolation (`y = 0`) | **PASS** | `seasonLifecycle: "DORMANT"`, `hasClimateDomAtY0: false`, `climateChunkAtY0: 0`, `threeAtY0: 0` |
| Deep-Link `/destinations/phu-quoc#season` | **PASS** | `mounted: true`, `theme: "phu-quoc"`, `mode: "tropical-3-scene"`, `start: 10980`, `scrollY: 10918` (`rectTop: 62px`), `pageErrors: []` |
| Tương tác 3 Scene & Cuộn ngược | **PASS** | Đổi tháng `2월` (`27.3°C / 21mm / 4일`) → `9월` (`27.6°C / 542mm / 22일`, `brokenImgs: 0`); chọn `산호 스노클링` highlight đúng `5` tháng `[12,1,2,3,4]`; Scene 03 đủ `6` accordion + `12` ô 4×3 picker; cuộn ngược về Scene 01 giữ đồng bộ `Tháng 9` |
| 6 Viewport × KO/VI | **12/12 PASS** | `390×844` → `1920×1080` × `KO`/`VI`: `0` `overflowX`, `0` lỗi console; đã kiểm tra trực quan từng Scene + Wave Transition + VI 4×3 Picker + Mobile `390×844` |
| Reduced Motion / LITE & Non-regression Đà Nẵng | **PASS** | Reduced motion chuyển `mode: "flow"` (`6` cards, `6` accordions, `0` overflow); `/destinations/da-nang#climate` giữ nguyên `theme: "da-nang"`, `mode: "classic-4-scene"`, `4` nút dock |

---

## 5. Điểm dừng nghiệm thu

- **Demo Localhost:**
  - Mở trực tiếp SC03 Phú Quốc: `https://localhost:3443/destinations/phu-quoc#season`
  - Hành trình đầy đủ SC01 → SC02 → SC03: `https://localhost:3443/destinations/phu-quoc`
- **Cập nhật lộ trình theo xác nhận PO:** Đã gỡ `SC04 — Into the Blue` khỏi lộ trình Discovery Phú Quốc (`phu-quoc.config.js`, `docs/ROADMAP.md`).
- **Trạng thái bàn giao:** **`WEB-PQ-03_READY_FOR_OWNER_UI_UX_REVIEW`** (chưa deploy Production).
