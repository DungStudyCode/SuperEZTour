# WEB-PERF-09 — UNIVERSAL RENDERER SYSTEM REPORT

- **Task ID:** `WEB-PERF-09`
- **Status:** `WEB-PERF-09_UNIVERSAL_RENDERER_SYSTEM_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-19
- **Baseline:** `WEB-PERF-06` (57 canonical effect groups `EF-01`..`EF-57`), `WEB-PERF-07` (Large Desktop/Ultrawide & Canvas Pixel Budget), `WEB-PERF-08` (Universal Responsive Cinematic Experience)
- **Protected Scope Verified:** Không redesign · Không đổi màu sắc, hình ảnh, typography, nội dung hay choreography đã nghiệm thu · Không sửa Backend/API/Database · Không triển khai Phú Quốc SC05/SC06 · Không thêm hiệu ứng ngoài thiết kế · Không ép `HIGH` tier hay ép WebGL · Không deploy Production · **Không tự nghiệm thu Global Effect Parity** (giữ rõ phạm vi Input/Touch Parity cho `WEB-PERF-10` và các trường hợp `NOT TESTED`).

---

## 1. Global Renderer Audit (Toàn Bộ Component Phụ Thuộc Renderer)

Kiểm toán toàn bộ source code hoạt động trong `apps/web/src` xác nhận có đúng **3 component hoạt động sử dụng WebGL/GLSL** và **5 component sử dụng Canvas 2D khí quyển**:

| # | Component & Route | Renderer gốc | Phụ thuộc trước `WEB-PERF-09` | Giải pháp `WEB-PERF-09` |
|---|---|---|---|---|
| 1 | `HeroWebGLStage.jsx` (Homepage `/` — `EF-10`) | Three.js WebGL GLSL | Chỉ chạy khi `canUseWebGL && window.innerWidth >= 768`; CSS `HeroBanner.css:L929` `display: none` trên `<=767px`; rơi về ảnh tĩnh khi mất WebGL hoặc mobile | Tích hợp `useUniversalRenderer` + tạo `HeroCanvas2DStage.jsx` (`0 B` Three.js, Ken Burns + liquid wave curtain + depth parallax + `mobileObjectPosition`) + live `webglcontextlost` failover + gỡ `display: none` trên mobile |
| 2 | `SignaturePhotoWebGL.jsx` (Homepage `/` — `EF-16`) | Three.js WebGL GLSL | Chỉ chạy khi `canUseWebGL && isDesktop >= 768`; CSS `SignatureJourneys.css:L740` `display: none !important` trên `<=767px`; **bug bổ sung phát hiện thực tế:** `SignatureJourneys.jsx` vẫn query `.sig-card-media`/`.sig-card-img` trong khi `PremiumProductCard` dùng `.ppc-media`/`.ppc-img`! | Tích hợp `useUniversalRenderer` + tạo `SignaturePhotoCanvas2D.jsx` (`0 B` Three.js, 3-zone 2.5D depth parallax + breathing zoom + radial studio spotlight) + sửa selector `.ppc-media`/`.ppc-img` + live failover + gỡ `display: none !important` |
| 3 | `NatureOceanShaderCanvas.jsx` (Đà Nẵng SC04 `#nature` — `EF-24`) | Raw WebGL GLSL → 2D Canvas | Có 2D fallback lúc khởi tạo nhưng chưa có live mid-session `webglcontextlost` failover (và gọi `getContext('2d')` trên cùng `<canvas>` đã gọi `webgl` sẽ trả `null` theo chuẩn HTML5 Canvas!) | Tích hợp `useUniversalRenderer` + remount `<canvas key={rendererKind}>` khi failover `webgl → canvas2d` đảm bảo `getContext('2d')` luôn thành công, kèm cooldown phục hồi |
| 4–8 | `ClimateAtmosphereCanvas`, `NatureElementEffects`, `PhuQuocLivingIslandScene`, `PhuQuocIntoTheBlueScene`, `SharedSignatureBrandEnding` | Canvas 2D (`0 KB` WebGL/Three.js) | Đã chạy toàn thiết bị qua `computeOptimalCanvasSize` + `createManagedRafLoop` (`WEB-PERF-07/08`) | Bảo toàn nguyên vẹn; xác minh non-regression khi WebGL OFF (`0` lỗi, `0 B` `vendor-three`) |

*(Lưu ý minh bạch về Slide 0 của `HeroBanner`: Slide `0` (`id: 'brand-identity'`) là thiết kế **Brand Identity Banner** tách 2 cột có artwork + mascot multi-plane parallax bằng GSAP, không phải slide ảnh phong cảnh điểm đến; Slides `1..10` là 10 điểm đến Việt Nam đều chạy Universal Stage WebGL ↔ Canvas 2D.)*

---

## 2. Shared Universal Renderer Contract (`core/performance/UniversalRendererContract.js`)

Thiết lập hợp đồng renderer dùng chung tại [`UniversalRendererContract.js`](../../../apps/web/src/core/performance/UniversalRendererContract.js) (export qua [`core/performance/index.js`](../../../apps/web/src/core/performance/index.js)):

- **Tách độc lập 7 lớp:** (A) Effect Definition, (B) Animation Timeline & Progress Snapshot, (C) Renderer Capability (`RENDERER_KINDS`: `webgl` → `canvas2d` → `css-gpu` → `svg`; **CHỈ** `prefers-reduced-motion` mới trả về `static`), (D) Renderer Implementation tách biệt theo file để bảo toàn `0 B` `vendor-three` trên thiết bị không dùng WebGL (`GOV-01`), (E) Runtime Quality Budget (`computeOptimalCanvasSize` + `canvasTargetFps`), (F) Scene Lifecycle (`createManagedRafLoop` `0/sec` offscreen + single active renderer), (G) Accessibility Preference.
- **Live Failover & Hysteresis Recovery (`createRendererFailoverController` & `useUniversalRenderer`):**
  - Trước khi chuyển renderer do `webglcontextlost` hoặc `creation-failed`, lưu snapshot tiến trình live (`{ activeIndex, progress, zoom }` / `{ id, hover }` / `{ splitRatio }`) vào `savedProgressRef` để renderer dự phòng nối tiếp đúng trạng thái **không màn hình đen, không reset timeline**.
  - Áp dụng cooldown **`12,000 ms`** trước khi cho phép phục hồi WebGL nhằm chặn tuyệt đối hiện tượng chớp nháy (flicker/flap).
  - Bắt buộc tại mọi thời điểm chỉ có **tối đa 1 renderer hoạt động** (không chồng WebGL + Canvas 2D cùng lúc).

---

## 3. So Sánh Trực Quan WebGL vs Canvas 2D & Bundle Savings

| Tiêu chí đo trên Production Bundle (`apps/web/dist`, `1440×900` Chrome) | WebGL ON (`HIGH` — SwiftShader ANGLE) | Canvas 2D Fallback (`WebGL OFF`) | Mobile `390×844` (Canvas 2D) | Tablet `768×1024` (Canvas 2D) |
|---|---:|---:|---:|---:|
| **Renderer DOM (`data-renderer`)** | `webgl` | `canvas2d` | `canvas2d` | `canvas2d` |
| **Chunk Stage Size (raw)** | `HeroWebGLStage` `10.49 KB` / `SignaturePhotoWebGL` `8.03 KB` | **`HeroCanvas2DStage` `6.08 KB`** / **`SignaturePhotoCanvas2D` `3.90 KB`** | `6.08 KB` | `6.08 KB` |
| **Network `vendor-three` Transfer** | `518.56 KB` (`129.14 KB` gz) | **`0 B`** | **`0 B`** | **`0 B`** |
| **FPS đo thực tế (1.2s sample)** | `39.6 FPS` (`25.26 ms/frame`) | **`60.7 FPS`** (`16.48 ms/frame`) | **`60.9 FPS`** (`16.41 ms/frame`) | **`60.5 FPS`** (`16.53 ms/frame`) |
| **JS Heap (Used)** | `9.17 MB` | **`7.39 MB`** | **`6.20 MB`** | **`6.24 MB`** |
| **Hero Canvas Pixel Budget** | `1240×478` (`0.59 MP`) | `1240×478` (`0.59 MP`) | `448×450` (`0.20 MP`) | `870×503` (`0.44 MP`) |
| **Pixel vẽ thật (`getImageData`)** | WebGL active (`isActive: true`) | **`576/576`** mẫu non-zero (`avgLuma: 132.9`) | **`571/576`** (`avgLuma: 127.1`) | **`569/576`** (`avgLuma: 128.5`) |
| **Offscreen Canvas Draws (500ms)** | `0` (`createManagedRafLoop`) | **`0`** (`0/sec` offscreen) | `0` | `0` |
| **Page Errors** | `0` | **`0`** | **`0`** | **`0`** |

*(Ghi chú trung thực về môi trường đo: Phép đo chạy trên Chrome headless với ANGLE SwiftShader WebGL trên PC phát triển — số liệu WebGL `39.6 FPS` phản ánh chi phí phần mềm SwiftShader, KHÔNG đại diện cho GPU rời native; đồng thời xác nhận rõ ưu thế của Canvas 2D trên thiết bị GPU yếu/không có tăng tốc phần cứng và xác nhận `0 B` `vendor-three`. Không đánh đồng Chromium simulation với Safari/iOS/Firefox thật.)*

### Bằng chứng Screenshot đối chiếu (lưu ngoài repo, đã rà soát trực quan)
- Hero Desktop WebGL ON vs Canvas 2D OFF: `perf09-hero-webgl.png` ↔ `perf09-hero-canvas2d-desktop.png` (tương đồng thị giác 1:1 — khung Cầu Vàng, tỉ lệ, độ sắc nét, typography & scrim đồng nhất).
- Hero Mobile `390×844` & Tablet `768×1024` (Canvas 2D): `perf09-hero-canvas2d-mobile390.png` · `perf09-hero-canvas2d-tablet768.png` (hiển thị sắc nét đúng khung bo góc `358×360` & `696×402`, `0` overflow).
- Signature Journeys Desktop WebGL ON vs Canvas 2D OFF: `perf09-sig-webgl.png` ↔ `perf09-sig-canvas2d-desktop.png` (hiệu ứng chiều sâu + spotlight đồng nhất trên thẻ 4:3, `1,728/1,728` mẫu pixel vẽ).

---

## 4. Kiểm Chứng Live WebGL Context Loss & Failover

| Kịch bản Fault-Injection thực tế | Trạng thái trước lỗi | Sự kiện kích hoạt | Trạng thái sau failover | Kết quả |
|---|---|---|---|---|
| **Homepage `HeroBanner` (Slide 2 — Hà Nội)** | `data-renderer="webgl"`, `scrollY=0`, active `"하노이"` | `dispatchEvent(new Event('webglcontextlost'))` giữa chuyển cảnh | `data-renderer="canvas2d"`, `isActive=true`, active `"하노이"`, `scrollY=0`, **`576/576`** pixel vẽ (`avgLuma: 175.9`), `0` lỗi | **PASS** (0 black screen, 0 reset slide, 0 scroll drift) |
| **Homepage `SignatureJourneys` (Card 1)** | `data-renderer="webgl"`, `isActive=true`, `327×245` | `dispatchEvent(new Event('webglcontextlost'))` khi đang hover | `data-renderer="canvas2d"`, `isActive=true`, `327×245`, **`1,728/1,728`** pixel vẽ, `0` lỗi | **PASS** (0 black screen, 0 lỗi) |
| **Đà Nẵng SC04 `NatureOceanShaderCanvas`** | Tạo WebGL shader `low-power` trên SwiftShader | `creation-failed` / `webglcontextlost` → `reportFailover` + remount `<canvas key="canvas2d">` | `data-renderer="canvas2d"`, `1380×862`, `scrollY` giữ nguyên, `0` lỗi | **PASS** (fresh 2D context luôn hợp lệ) |
| **Unit test Cooldown Hysteresis** | `createRendererFailoverController` (`cooldownMs=12000`) | `reportContextLost(snapshot)` → `tryRecoverPrimary` ở `+4s` (chặn) → `+14s` (cho phục hồi) | Bảo toàn `savedProgress`, chặn flicker trong cooldown, phục hồi sạch sau cooldown | **PASS** (`performanceFoundation.test.js`) |

---

## 5. Kiểm Chứng Đa Thiết Bị & Hồi Quy (29 Viewport + 6 Tuyến WebGL OFF)

- **12/12 Desktop & Ultrawide Viewports (`WebGL OFF`):** `1280×720`, `1366×768`, `1440×900`, `1536×864`, `1920×1080`, `1920×1200`, `2560×1080`, `2560×1440`, `2560×1600`, `3440×1440`, `3840×2160`, `5120×1440` → **12/12 PASS** (`data-renderer="canvas2d"`, `isActive: true`, `pixels <= 592,720`, `0` overflowX, `0 B` `vendor-three`).
- **17/17 Mobile & Tablet Viewports (`hasTouch: true`):** `320×568`, `360×640`, `360×800`, `375×667`, `375×812`, `390×844`, `393×852`, `412×915`, `414×896`, `430×932`, `568×320`, `667×375`, `844×390`, `768×1024`, `820×1180`, `1024×768`, `1024×1366` → **17/17 PASS** (`data-renderer="canvas2d"`, `display: block`, `isActive: true`, `0` overflowX, `0 B` `vendor-three`).
- **Orientation Change (`390×844 → 844×390`):** Canvas 2D tự cập nhật `448×450 → 965×503` (`574/576` pixel vẽ ở cả hai chiều, `0` lỗi, `0 B` `vendor-three`).
- **`prefers-reduced-motion: reduce`:** `heroStageMounted: false`, `0 B` `vendor-three`, `0` lỗi (chỉ accessibility mới tắt hiệu ứng động).
- **6 tuyến trọng yếu với `WebGL OFF`:** `/destinations/da-nang`, `/destinations/phu-quoc`, `/destinations/ha-noi`, `/destinations/da-nang/itinerary`, `/destinations/da-nang/blog`, `/marketplace/products/da-nang-premium-private-4d3n` → **6/6 PASS** (`0` page errors, `0` overflowX, **`0 B` `vendor-three`**).

---

## 6. Effect Parity Matrix Đã Đối Soát Toán Học (57 Nhóm Duy Nhất `EF-01`..`EF-57`)

> [!NOTE]
> **Xử lý sai lệch số học từ báo cáo `WEB-PERF-08`:** Báo cáo `WEB-PERF-08` ghi tổng tắt `31/54 FULL` ở bảng đầu nhưng phần liệt kê chi tiết theo trang có 4 nhóm đã đạt `FULL` (`EF-18` Đà Nẵng SC01, `EF-36`/`EF-37`/`EF-38` Hà Nội SC02–SC04) khiến tổng các trang là `35/54`. Trong `WEB-PERF-09`, toàn bộ 57 nhóm hiệu ứng được gán mã định danh duy nhất `EF-01`..`EF-57` (không đếm trùng bất kỳ shared effect nào) và kiểm toán tự động bằng script `assert`: **tổng từng trang === tổng toàn hệ thống (`57`)**.

### 6.1 Tổng hợp tiến triển toàn hệ thống (`EF-01`..`EF-57`)

| Trạng thái (tổng chính xác = 57 nhóm duy nhất) | `WEB-PERF-06` (Baseline) | `WEB-PERF-08` (Đã đối soát) | Sau `WEB-PERF-09` | Giải thích trung thực |
|---|---:|---:|---:|---|
| **`FULL` (đồng nhất mọi thiết bị & WebGL ON/OFF)** | `10 / 54` (`18.5%`) | `35 / 54` (`64.8%`) | **`37 / 54` (`68.5%`)** | Nâng 2 nhóm WebGL-only cuối cùng (`EF-10`, `EF-16`) lên `FULL` + Live failover cho `EF-24` |
| **`PARTIAL`** | `23 / 54` | `17 / 54` | **`17 / 54`** | Gồm **`12` nhóm Mouse/Hover (`WEB-PERF-10`)** + **`5` nhóm bố cục gọn mobile hợp lệ** (`EF-02`, `EF-03`, `EF-04`, `EF-17`, `EF-41`) |
| **`DISABLED` (không do `reduced-motion`)** | `11 / 54` | `2 / 54` | **`0 / 54`** | **0 hiệu ứng bị tắt do thiếu WebGL, mất WebGL, Mobile hay Tier** |
| **`STATIC` (không do `reduced-motion`)** | `10 / 54` | `0 / 54` | **`0 / 54`** | **0 hiệu ứng rơi về ảnh tĩnh ngoài `prefers-reduced-motion`** |
| **Lỗi logic (`BROKEN`)** | `4` *(đếm riêng)* | `0` | **`0`** | Đã sửa cả bug selector `.ppc-media` của `SignatureJourneys` phát hiện trong `WEB-PERF-09` |
| **`NOT TESTED` (yêu cầu đăng nhập)** | `3` | `3` | **`3`** | `EF-54` Signed-in Account · `EF-55` 5 Admin Previews · `EF-57` 24 Admin Routes |
| **Kiểm tra tổng (`FULL + PARTIAL + DISABLED + STATIC + NOT TESTED`)** | **57** | **57** | **57** | **Khớp 100% (`37 + 17 + 0 + 0 + 3 = 57`)** |

### 6.2 Bảng chi tiết theo nhóm trang (Tổng khớp `57`, không đếm trùng)

| Nhóm trang | Mã định danh | Tổng | Đã kiểm thử | `FULL` | `PARTIAL` | `DISABLED / STATIC` | `NOT TESTED` | Tỷ lệ `FULL` |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Shared Global | `EF-01`..`EF-08` | 8 | 8 | 5 | 3 | 0 | 0 | 63% |
| Homepage | `EF-09`..`EF-17` | 9 | 9 | 4 | 5 | 0 | 0 | 44% |
| Da Nang Discovery | `EF-18`..`EF-29` | 12 | 12 | 9 | 3 | 0 | 0 | 75% |
| Phu Quoc Discovery | `EF-30`..`EF-34` | 5 | 5 | 4 | 1 | 0 | 0 | 80% |
| Hanoi Discovery | `EF-35`..`EF-41` | 7 | 7 | 6 | 1 | 0 | 0 | 86% |
| 7 Coming Soon Destinations | `EF-42` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Da Nang Commerce Hub | `EF-43`..`EF-45` | 3 | 3 | 2 | 1 | 0 | 0 | 67% |
| Phu Quoc Services | `EF-46` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Marketplace | `EF-47` | 1 | 1 | 0 | 1 | 0 | 0 | 0% |
| Product Detail | `EF-48`..`EF-50` | 3 | 3 | 1 | 2 | 0 | 0 | 33% |
| Blog / Travel Journal | `EF-51` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| My Trip | `EF-52` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Customer Account (Guest) | `EF-53` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Customer Account (Signed-in) | `EF-54` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| Marketplace Admin Previews | `EF-55` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| Admin Portal (Login) | `EF-56` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Admin Portal (Workspace) | `EF-57` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| **TỔNG TOÀN WEBSITE** | **`EF-01`..`EF-57`** | **57** | **54** | **37** | **17** | **0** | **3** | **68.5%** |

---

## 7. Automated Tests, Governance & Production Build

- **`npm --workspace @superez/web run test:perf`:** **30/30 PASS** (bổ sung unit test `UniversalRendererContract` + khóa quản trị `GOV-01`/`GOV-04`/`GOV-09`: `HeroCanvas2DStage` & `SignaturePhotoCanvas2D` có `0` static import `three`, bắt buộc dùng `createManagedRafLoop`, và toàn bộ 3 WebGL stage bắt buộc tích hợp `useUniversalRenderer` + `webglcontextlost` failover).
- **`npm --workspace @superez/web test`:** **39/39 PASS** (**69/69** tests PASS).
- **`npm --workspace @superez/web run build`:** **PASS** (cả cấu hình mặc định lẫn `VITE_MARKETPLACE_ENABLED=true`).

---

## 8. Tệp Mã Nguồn Thay Đổi & Tài Liệu Chuẩn Hóa

- **Core Performance:**
  - `apps/web/src/core/performance/UniversalRendererContract.js` *(new)*
  - `apps/web/src/core/performance/index.js`
  - `apps/web/src/core/performance/performanceFoundation.test.js`
  - `apps/web/src/core/performance/performanceGovernance.test.js`
- **Homepage Universal Renderers:**
  - `apps/web/src/pages/Home/sections/HeroBanner/HeroCanvas2DStage.jsx` *(new, zero Three.js)*
  - `apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx`
  - `apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx` & `HeroBanner.css`
  - `apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoCanvas2D.jsx` *(new, zero Three.js)*
  - `apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx`
  - `apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx` & `SignatureJourneys.css`
- **Da Nang SC04 Ocean Live Failover:**
  - `apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx`
- **Architecture & Governance Docs Updated:** `docs/guidelines/DEVELOPMENT.md`, `docs/ROADMAP.md`, `docs/README.md`, `docs/PROJECT_STATUS.md`, `.agents/ACTIVE_TASKS.md`.

---

## 9. Phần Còn Lại Cho `WEB-PERF-10` & Các Trường Hợp `NOT TESTED`

1. **Thuộc `WEB-PERF-10` (Touch & Input Interaction Parity — 12 nhóm `PARTIAL`):** `EF-11` Hero mouse parallax, `EF-12` `useMagnetic`, `EF-13` `ProductCollection` tilt/sheen, `EF-14` `DestinationNavigation` hover glow, `EF-19` Đà Nẵng SC01 cabin parallax, `EF-25` Ocean mouse-follow vs touch-drag, `EF-26` `CinematicNavigationDock` hover preview, `EF-31` Phú Quốc SC01 foliage pointer parallax, `EF-43` Commerce Hub hover zoom, `EF-47` `PremiumProductCard` tilt, `EF-48` `SignatureItineraryViewer` mobile active indicator slide, `EF-49` `SignatureConciergeCta` mouse spotlight.
2. **Chưa kiểm thử trên phần cứng/trình duyệt thật (`NOT TESTED`):** iOS Safari thật, iPadOS Safari thật, Firefox thật, màn hình vật lý 4K/Ultrawide không mô phỏng, và 3 nhóm route yêu cầu đăng nhập (`EF-54`, `EF-55`, `EF-57`).

**WEB-PERF-09_UNIVERSAL_RENDERER_SYSTEM_READY_FOR_OWNER_REVIEW**
