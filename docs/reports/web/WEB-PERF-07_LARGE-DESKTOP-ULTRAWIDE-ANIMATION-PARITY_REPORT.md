# WEB-PERF-07 — LARGE DESKTOP, ULTRAWIDE & CROSS-DEVICE ANIMATION PARITY REPORT

- **Task ID:** `WEB-PERF-07` (Addendum to `WEB-PERF-06`)
- **Status:** `WEB-PERF-07_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-19
- **Scope:** Toàn bộ website Super EZ Tour (`apps/web/src/core/performance/`, Homepage WebGL/GSAP, Đà Nẵng SC01–SC07, Phú Quốc SC01–SC04 + SC07, Hà Nội SC05 & SC07, Shared Signature Brand Ending)
- **Constraints Verified:** Không redesign · Không đổi nội dung · Không đổi choreography · Không cắt giảm hiệu ứng · Không ép `HIGH` tier để che lỗi · Không deploy Production.

---

## 1. Trả lời trực tiếp 10 câu hỏi bắt buộc từ Product Owner

### 1.1 Vì sao PC màn hình lớn vẫn không hiển thị đầy đủ hiệu ứng?
Do **4 nguyên nhân đồng thời** đã được chứng minh bằng thực nghiệm đối chứng trên chính phần cứng 16-core / 16GB RAM / GPU D3D11:
1. **Lỗi WebGL probe + cấp bậc `LITE` khóa sạch các màn không dùng WebGL:** Trong `AdaptiveRenderingEngine.js:L19-28`, `probeWebGLCapability()` dùng `failIfMajorPerformanceCaveat: true` và sau đó gọi `WEBGL_lose_context.loseContext()` trên canvas thăm dò. Khi Chrome trên Windows gặp áp lực GPU process, nhiều tab mở, driver Intel UHD/Optimus hoặc watchdog đếm số lần context loss, probe trả về `false` và cache vĩnh viễn cho phiên → `classifyRenderingTier()` (`L138`) ép máy PC 16-core xuống **`tier = 'LITE'`**. Các màn thuần CSS/SVG/2D Canvas (SC02 Postcards, SC04 Into the Blue, SC03 Climate Canvas, SC07 Starfield, Lenis Smooth Scroll) lại kiểm tra `tier === 'LITE'` và **tự biến thành trang tĩnh (`STATIC`)**! Thực nghiệm `BEFORE` ghi nhận **11/12 màn hình PC lớn (`1366×768` → `5120×1440`) rơi xuống `LITE`**, làm Phú Quốc tụt từ `5/5` xuống `3/5` pin (mất sạch SC02 và SC04).
2. **Ngưỡng chiều cao `(max-height: 619px)` giết hiệu ứng khi PC bật Windows Display Scaling 125%–150% hoặc mở cửa sổ tối đa ở 1366×768:** Một PC `1920×1080` chạy Windows Display Scaling **150%** (mặc định phổ biến trên Windows 11) sau khi trừ thanh tiêu đề Chrome + Bookmarks + Taskbar (~150px) chỉ còn CSS viewport **`1280×570`**. Tương tự `1366×768` tối đa còn **`1366×610`**. Cả hai đều `<= 619px` → kích hoạt `FLOW_MEDIA_QUERY` tại `DaNangDestinationFilm.jsx:L60`, `SignatureClimateExplorer.jsx:L62`, `SignatureNatureLandscapes.jsx:L89` (và `max-height: 579px/560px` tại Hà Nội SC05/SC07), khiến **Đà Nẵng tụt từ `7/7` xuống `4/7` pin (mất sạch SC02, SC03, SC04)**.
3. **Canvas nội bộ trên QHD / 4K / Super Ultrawide / High-DPR không có giới hạn tổng pixel:** Trên `3840×2160 @ DPR 1.5`, canvas nội bộ phình tới **`5760×3240` (`18.66 Megapixels`/frame)**; trên `5120×1440 @ DPR 1.5` phình tới **`7680×2160` (`16.59 Megapixels`/frame)** — cao gấp **8–9 lần** Full HD, gây tụt FPS và kích hoạt `startFpsHealthMonitor()` hạ cấp vĩnh viễn 1 chiều (`HIGH -> BALANCED`).
4. **Bất thường `1920×1080: 2 pins` và `1366×768: 2 pins` trong `WEB-PERF-06`:** Xác nhận thực nghiệm là **sai lệch timing của script kiểm thử `WEB-PERF-06`** (chụp DOM sau cố định `1100ms` khi 7 chunk lazy trong `ViewportSceneController` chưa resolve xong `Suspense`: tại `300ms` có `busyPlaceholders: 7, pins: 2`; sau khi chờ mount xác định, cả `1920×1080` và `1366×768` đều đạt đủ **`7/7` pins**).

### 1.2 Do viewport hay cấu hình máy?
**Cả hai — tách bạch rõ qua thí nghiệm đối chứng:**
- **Do Viewport/Chiều cao CSS (TEST D & TEST E):** Trên cùng 1 máy GPU mạnh, thu chiều cao xuống `1280×570` (`1920×1080 @ 150%`) hoặc `1366×610` hoặc `1024×768` lập tức tắt SC02/SC03/SC04 Đà Nẵng và SC03 Phú Quốc.
- **Do Cấu hình/WebGL/Tier (TEST B):** Trên cùng `1920×1080`, tắt WebGL (`--disable-webgl`) ép `LITE`, lập tức tắt SC02/SC04 Phú Quốc, SC03/SC04 Canvas và SC07 Starfield.

### 1.3 Có liên quan DPR hoặc GPU workload không?
**Có (TEST C):** Không giới hạn tổng pixel khiến DPR `1.5–3` trên 4K/Ultrawide tạo ra `8.29–18.66 MP` mỗi frame trên 2D/WebGL canvas. Sau khi áp dụng `computeOptimalCanvasSize` (trần `2.40 MP` 2D / `3.10 MP` WebGL, `maxSide = 2560`), GPU fill-rate giảm **−87.1% trên 4K** và **−88.9% trên 5120×1440** trong khi giữ nguyên tỉ lệ khung hình (16:9, 21:9, 32:9).

### 1.4 Có liên quan progressive mounting không?
**Có đối với bất thường `2 pins` trong `WEB-PERF-06`:** `ViewportSceneController` giữ các scene bên dưới ở `DORMANT` cho đến khi tiến gần viewport hoặc nhận `superez:reveal-destination-sections` và resolve async chunk `React.lazy`. Đo số pin trước khi `Suspense` resolve sẽ chỉ thấy `2` pin (`SC01` + `SC07`).

### 1.5 Có liên quan FPS downgrade không?
**Có:** `startFpsHealthMonitor()` trước đây hạ `HIGH -> BALANCED` vĩnh viễn sau 2 cửa sổ `1.5s` dưới `32 FPS` ngay cả trong 3 giây đầu đang hydrate chunk nặng (và khi canvas 4K tốn 18.66 MP), làm tắt WebGL và cắt lớp cá nền SC04. Đã điều chỉnh thêm thời gian ân hạn hydration `3.5s`, ngưỡng `3` cửa sổ `< 24 FPS` liên tiếp, và quan trọng nhất là **`BALANCED`/`LITE` không còn xóa hiệu ứng**.

### 1.6 Có liên quan Windows Display Scaling không?
**Có — tác động rất lớn (TEST E):** Windows Display Scaling 150% trên màn `1920×1080` thu CSS viewport xuống `1280×570` (sau chrome trình duyệt), trực tiếp chạm ngưỡng `(max-height: 619px)` cũ và xóa SC02/SC03/SC04 Đà Nẵng, SC03 Phú Quốc, SC05 Hà Nội.

### 1.7 Những Screen nào bị ảnh hưởng?
- **Đà Nẵng Discovery:** SC02 (`DaNangDestinationFilm`), SC03 (`SignatureClimateExplorer` + `ClimateAtmosphereCanvas`), SC04 (`SignatureNatureLandscapes` + `NatureOceanShaderCanvas` + `NatureElementEffects`), SC07 (`SharedSignatureBrandEnding`).
- **Phú Quốc Discovery:** SC01 (`PhuQuocLivingIslandScene` canvas 18.66 MP & bug `isLite`), SC02 (`SignatureIslandPostcards`), SC03 (`SignatureClimateExplorer`), SC04 (`PhuQuocIntoTheBlueScene`), SC07 (`SharedSignatureBrandEnding`).
- **Hà Nội Discovery:** SC05 (`HanoiSeasons3D`), SC07 (`ItineraryStickyTimeline`), SC07 (`SharedSignatureBrandEnding`).
- **Homepage:** `HeroWebGLStage`, `SignaturePhotoWebGL`, `SignatureJourneys` (FLIP mobile `<=640px`).

### 1.8 Những file và dòng code gây ra vấn đề (đã khắc phục)
1. [AdaptiveRenderingEngine.js](../../../apps/web/src/core/performance/AdaptiveRenderingEngine.js) (`probeWebGLCapability`, `computeOptimalCanvasSize`, `classifyRenderingTier` iOS `cores === null`, `buildTierCapabilities` giữ `canUseAtmosphericCanvas: !reducedMotion` & `useSmoothScroll: !reducedMotion` & export `isLite`, `startFpsHealthMonitor` grace `3.5s` / `3× < 24fps`) + [index.js](../../../apps/web/src/core/performance/index.js).
2. [PhuQuocIntoTheBlueScene.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx) (`useStaticMode = reducedMotion`, bật lại `.pq-blue__fish--bg` mọi tier, `computeOptimalCanvasSize` ≤ 2.4 MP).
3. [SignatureIslandPostcards.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.jsx) (`isLiteStatic = reducedMotion`).
4. [PhuQuocLivingIslandScene.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx) (`useStaticMode = reducedMotion`, sửa bug `isLite`, `computeOptimalCanvasSize` ≤ 2.4 MP).
5. [SharedSignatureBrandEnding.jsx](../../../apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.jsx) (`computeOptimalCanvasSize` ≤ 2.2 MP, unmount `<canvas>` sạch khi `reducedMotion`).
6. [DaNangDestinationFilm.jsx](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.jsx) (`FLOW_MEDIA_QUERY`: `(max-width: 1024px), (max-height: 619px)` → `(max-width: 767px), (max-height: 460px)`).
7. [SignatureClimateExplorer.jsx](../../../apps/web/src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.jsx) (`FLOW_MEDIA_QUERY` + xóa `isLite` khỏi `useFlowLayout`) & [ClimateAtmosphereCanvas.jsx](../../../apps/web/src/features/destinations/components/ClimateExplorer/ClimateAtmosphereCanvas.jsx) (`computeOptimalCanvasSize`).
8. [SignatureNatureLandscapes.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx) (`max-height: 619px` → `460px`), [NatureOceanShaderCanvas.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx) & [NatureElementEffects.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureElementEffects.jsx) (`computeOptimalCanvasSize`).
9. [HeroWebGLStage.jsx](../../../apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx), [SignaturePhotoWebGL.jsx](../../../apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx) (`computeOptimalCanvasSize`), [SignatureJourneys.jsx](../../../apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx) (gỡ chặn `<= 640px`).
10. [buildSeasonsTimeline.js](../../../apps/web/src/features/destinations/components/Hanoi/HanoiSeasons3D/buildSeasonsTimeline.js), [HanoiSeasons3D.css](../../../apps/web/src/features/destinations/components/Hanoi/HanoiSeasons3D/HanoiSeasons3D.css), [ItineraryStickyTimeline.jsx](../../../apps/web/src/features/destinations/components/ItinerarySticky/ItineraryStickyTimeline.jsx) (`max-height: 579/560px` → `460px`).

---

## 2. Kết Quả Kiểm Thử Trước / Sau (BEFORE vs AFTER — Production Build)

- **Automated Tests & Production Build:** `test:perf` **27/27 PASS** (bổ sung test `computeOptimalCanvasSize` cho 4K/Ultrawide & `LITE` atmospheric canvas parity), unit tests **39/39 PASS** (**66/66 PASS**), production build **PASS (`10.30s`)**.

### 2.1 Large Desktop & Ultrawide Effect Parity Matrix (TEST A — Đủ 12 độ phân giải, DPR 1)

| Độ phân giải (CSS) | Loại màn hình | Đà Nẵng Pins (BEFORE → AFTER) | Phú Quốc Pins (BEFORE → AFTER) | PQ SC02 / SC04 / BgFish (BEFORE → AFTER) | Max Canvas MP (BEFORE → AFTER) | OverflowX |
|---|---|---:|---:|---|---:|---|
| `1280×720` | HD Desktop | 7/7 → **7/7** | 5/5 → **5/5** | ✅/✅/✅ → **✅/✅/✅** | 0.92 → **0.92** | 0 |
| `1366×768` | Laptop Standard | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 1.05 → **1.05** | 0 |
| `1440×900` | Laptop 16:10 | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 1.30 → **1.30** | 0 |
| `1536×864` | FHD @ 125% | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 1.33 → **1.33** | 0 |
| `1920×1080` | Full HD | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 2.07 → **2.07** | 0 |
| `1920×1200` | WUXGA 16:10 | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 2.30 → **2.30** | 0 |
| `2560×1080` | 21:9 Ultrawide FHD | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 2.76 → **2.40** | 0 |
| `2560×1440` | QHD 1440p | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 3.69 → **2.40** | 0 |
| `2560×1600` | WQXGA 16:10 | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 4.10 → **2.40** | 0 |
| `3440×1440` | 21:9 Ultrawide QHD | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 4.95 → **2.40** | 0 |
| `3840×2160` | 4K UHD | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 8.29 → **2.40** | 0 |
| `5120×1440` | 32:9 Super Ultrawide | 7/7 → **7/7** | 3/5 → **5/5** | ❌/❌/❌ → **✅/✅/✅** | 7.37 → **1.84** | 0 |

### 2.2 Kết quả TEST B, C, D, E, F & Scene-by-Scene Runtime Verification

| Thí nghiệm | Điều kiện kiểm thử | BEFORE | AFTER |
|---|---|---|---|
| **TEST B (Capability @ 1920×1080)** | WebGL Disabled (`--disable-webgl`) | PQ `3/5` pins; SC02 ❌, SC04 `STATIC` ❌, Canvas ❌ | **PQ `5/5` pins; SC01–SC04 & SC07 FULL ✅, BgFish ✅, All 2D Canvases ✅** (vẫn báo trung thực `mode: "lite"`) |
| **TEST C (DPR 1–3 & 4K/Ultrawide)** | `1920×1080 @ DPR 1.25 / 1.5 / 2 / 3` | `3.24–4.67 MP` (`2880×1620`) | **`2.07 MP` (`1920×1080`) ổn định trên mọi DPR 1–3** |
| **TEST C (4K & Super Ultrawide)** | `3840×2160 @ DPR 1.5` (`5760×3240` phys) | **`18.66 MP`** (`5760×3240`) | **`2.40 MP`** (`2066×1162`, **−87.1% fill-rate**) |
| **TEST C (32:9 Super Ultrawide)** | `5120×1440 @ DPR 1.5` (`7680×2160` phys) | **`16.59 MP`** (`7680×2160`) | **`1.84 MP`** (`2560×720`, **−88.9% fill-rate**) |
| **TEST D (Resize giữa chừng)** | `1920×1080 → 1280×580 → 2560×1440 → 3840×2160` | Tụt `7 → 4 → 7` pins (mất SC03) | **`7 → 7 → 7 → 7` pins liên tục, không gãy timeline** |
| **TEST E (Windows Display Scaling)** | `1920×1080 @ 150%` (`1280×570`), `1366×768` max (`1366×610`), `Windowed 1280×600`, `Tablet 1024×768` | `4/7` pins (mất SC02/SC03/SC04) & `5/7` (Tablet) | **`7/7` pins trên TẤT CẢ 7 cấu hình F11/Maximized/Windowed/150%/Tablet ✅** |
| **TEST F + Scene-by-Scene (QHD 2560×1440 & 4K 3840×2160)** | Direct `#into-the-blue` + Scroll `0/25/50/75/99%` + Reverse + Hard Reload + Canvas pixel read | `pinned: false`, `canvasSize: null`, `0` pixel | **QHD & 4K đều `pinned: true`, `2066×1162` canvas vẽ thật `5,274–5,790` mẫu pixel alpha > 0, `clipPath` mở `0% → 100%`, reverse về `surface` `inset(0%)`, hard reload `mounted & pinned: true` ✅** |
| **iOS Safari Sim (`390×844`, 4c, no `deviceMemory`)** | Touch mobile | SC02 ❌, SC04 `STATIC` ❌, Canvas ❌ | **SC01–SC04 FULL ✅, Pinned ✅, Canvas ✅, BgFish ✅** |
| **`prefers-reduced-motion` (`1920×1080`)** | Accessibility | SC07 còn sót `<canvas>` rỗng | **SC01/SC04 Static ✅, `sc04Canvas: false`, `sc07Canvas: false` ✅** |

---

## 3. Những môi trường chưa thể kiểm thử thực tế (Báo cáo trung thực)
1. **Màn hình vật lý 4K / 5K / 32:9 Super Ultrawide ngoài thực tế (physical monitor + GPU rời NVIDIA/AMD/Apple Silicon):** Đã mô phỏng chính xác CSS viewport (`1280×720` → `5120×1440`) và `deviceScaleFactor` (`1 / 1.25 / 1.5 / 2 / 3`) qua Chrome DevTools/Playwright trên GPU ANGLE D3D11 cục bộ, chưa đo nhiệt độ/VRAM trên phần cứng màn hình vật lý 5K.
2. **Trình duyệt Safari thật trên macOS / iOS thật & Firefox thật:** Đã mô phỏng hành vi thiếu `navigator.deviceMemory` và giới hạn `hardwareConcurrency` trên Chromium, chưa kiểm chứng trên phần cứng Apple Safari thật.
3. **Các route yêu cầu phiên đăng nhập (Admin Portal workspace & Customer Account đã đăng nhập):** Giữ nguyên trạng thái `NOT TESTED` theo `WEB-PERF-06` do tuân thủ quy tắc không vượt quyền đăng nhập.
