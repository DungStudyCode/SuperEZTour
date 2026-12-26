# WEB-PERF-08 — UNIVERSAL RESPONSIVE CINEMATIC EXPERIENCE REPORT

- **Task ID:** `WEB-PERF-08`
- **Status:** `WEB-PERF-08_UNIVERSAL_RESPONSIVE_CINEMATIC_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-19
- **Baseline:** `WEB-PERF-06` (57 effect groups) & `WEB-PERF-07` (Large Desktop / Ultrawide / Canvas Pixel Budget)
- **Protected Scope Verified:** Không redesign · Không đổi màu sắc/hình ảnh/typography/nội dung · Không sửa Backend/API/Database · Không thêm màn mới · Không deploy Production · Không tuyên bố 100% Global Parity (giữ rõ phần việc còn lại cho `WEB-PERF-09` & `WEB-PERF-10` và các trường hợp `NOT TESTED`).

---

## 1. Breakpoint Kill-Switches Còn Tồn Tại Sau WEB-PERF-07 (Trước Khi Sửa)

| # | Tệp nguồn | Cơ chế Kill-Switch phát hiện | Tác động trước WEB-PERF-08 |
|---|---|---|---|
| 1 | `DaNangDestinationFilm.jsx:L59-60` | `FLOW_MEDIA_QUERY = '(max-width: 767px), (max-height: 460px), ...'` | Tắt toàn bộ phim 5 phân cảnh Đà Nẵng SC02 trên Mobile Portrait & Mobile Landscape |
| 2 | `SignatureClimateExplorer.jsx:L61-62` | `FLOW_MEDIA_QUERY = '(max-width: 767px), (max-height: 460px), ...'` | Tắt toàn bộ pinned Climate Explorer (Đà Nẵng SC03 & Phú Quốc SC03 + chuyển cảnh sóng biển) trên Mobile Portrait & Landscape |
| 3 | `SignatureNatureLandscapes.jsx:L82-97` | `(max-width: 767px)` / `(max-height: 460px)` → `'flow'` | Tắt master pinned timeline 3 phân cảnh SC04 Đà Nẵng trên Mobile Portrait & Landscape |
| 4 | `SignatureIconicAttractions.jsx:L48-54` | `window.innerWidth <= 767` → `'flow'` | Tắt pinned Spotlight 6 địa danh SC05 Đà Nẵng trên Mobile Portrait |
| 5 | `SignatureCulinaryJourney.jsx:L52-58` + `.css:L1690-1774` | `window.innerWidth <= 767` → `'flow'` + CSS `transform: none !important; opacity: 1 !important; display: none` | Tắt Overhead Feast tilt-to-top & pinned Signature Flavors SC06 Đà Nẵng trên Mobile Portrait |
| 6 | `SharedSignatureBrandEnding.jsx:L445-469` | `mm.add('(max-width: 768px)')` gỡ bỏ `pin: stageEl` | Mất pinned reading hold nhận diện thương hiệu SC07 trên Mobile & Tablet Portrait |
| 7 | `HanoiSeasons3D/buildSeasonsTimeline.js:L52-63` + `.css:L337-366` | `isMobileOrShort` (`<=768px`, `<=460px`) early return + CSS `transform: none !important` | Tắt chuyển mùa Hà Nội SC05 trên Mobile Portrait & Landscape |
| 8 | `ItineraryStickyTimeline.jsx:L270-296` | `isMobile (<=768px)` / `isShortHeight` → `pinDistance = null` | Tắt pinned sticky timeline & scroll-driven SVG path draw Hà Nội SC07 trên Mobile |
| 9 | `buildHanoiHeroTimeline.js:L55,L68` | `isMobile` triệt tiêu `inset` clip-path reveal (`inset(0%)`) | Mất hiệu ứng khung cửa mở & directional wipe Hà Nội SC01 trên Mobile |
| 10 | `ProductCollection.css:L388-392` | `@media (max-width: 767px)` đặt `.product-collection__media { transform: none !important; }` | Chặn transform hover/motion trên Mobile |
| 11 | `AdaptiveRenderingEngine.js:L12,L308-356` | Cache vĩnh viễn lỗi WebGL probe (`cachedWebGLCapability = false`) & FPS downgrade 1 chiều không hồi phục | Thiết bị ổn định lại không tự phục hồi `HIGH` tier |

*(Các rule layout hợp lệ như đổi HUD dọc sang ngang, ẩn label phụ hoặc thu gọn sidebar vẫn được bảo toàn nguyên vẹn — chỉ loại bỏ **visual effect removal**.)*

---

## 2. Shared Responsive Cinematic Architecture & Engine Recovery

1. **Tạo mới [`ResponsiveCinematicContract.js`](../../../apps/web/src/core/performance/ResponsiveCinematicContract.js)** (export qua [`core/performance/index.js`](../../../apps/web/src/core/performance/index.js)):
   - Phân loại ngữ cảnh khung hình (`desktop`, `tablet`, `mobile-portrait`, `mobile-landscape`) với hệ số thích ứng `scrollScale` (`1.0 / 0.78 / 0.66 / 0.56`), `motionScale` (`1.0 / 0.86 / 0.74 / 0.64`) và hàm `scalePinVh(desktopVh, minVh)`.
   - **Bất biến kiến trúc:** `useStaticFallback === Boolean(reducedMotion)` — **CHỈ** `prefers-reduced-motion: reduce` mới kích hoạt static fallback; **KHÔNG BAO GIỜ** tắt hiệu ứng theo chiều rộng, chiều cao, tỉ lệ khung hình hay tier.
   - Hook `useResponsiveCinematicProfile()` debounce theo `rAF` và chỉ cập nhật khi đổi nhóm profile — tránh reset timeline khi thanh địa chỉ mobile co giãn.
2. **Nâng cấp [`AdaptiveRenderingEngine.js`](../../../apps/web/src/core/performance/AdaptiveRenderingEngine.js) (Mục 12):**
   - **Không cache vĩnh viễn lỗi WebGL:** `probeWebGLCapability()` áp dụng cooldown `15s` khi thất bại và bổ sung `reassessWebGLCapability()` để tự đánh giá lại.
   - **FPS Budget Recovery hai chiều:** `startFpsHealthMonitor()` không còn dừng vĩnh viễn sau khi hạ cấp — khi thiết bị ổn định `>= 48 FPS` qua 3 cửa sổ `1.5s` liên tiếp (sau cooldown `15s`), gọi `requestSafeRecovery()` phục hồi về baseline phần cứng.
   - Áp dụng `height: 100dvh` trên toàn bộ sân khấu pinned (`DaNangDestinationFilm.css`, `SignatureClimateExplorer.css`, `SignatureCulinaryJourney.css`, `SharedSignatureBrandEnding.css`) để tương thích thanh công cụ động trên mobile.

---

## 3. Danh Sách Hiệu Ứng Được Khôi Phục Trong WEB-PERF-08

- **Đà Nẵng SC02 (`DaNangDestinationFilm`):** Khôi phục đủ 5 phân cảnh pinned (depth mask Sơn Trà, collage 3 lớp, 4 khung kỳ nghỉ, cuộn ngang miền Trung, tạp chí) trên Mobile Portrait, Mobile Landscape & Tablet (`17/17` viewport).
- **Đà Nẵng SC03 & Phú Quốc SC03 (`SignatureClimateExplorer`):** Khôi phục pinned 4 cảnh (Đà Nẵng) & 3 cảnh kèm hiệu ứng sóng biển (Phú Quốc) + `ClimateAtmosphereCanvas` trên Mobile Portrait, Mobile Landscape & Tablet (`17/17` viewport).
- **Đà Nẵng SC04 (`SignatureNatureLandscapes`):** Khôi phục master pinned timeline (mây mở màn, 4 annotation SVG, 6 chủ đề thiên nhiên, hành trình Núi/Sông, Closer Look) trên Mobile Portrait & Landscape (`17/17` viewport).
- **Đà Nẵng SC05 (`SignatureIconicAttractions`):** Khôi phục pinned Spotlight 6 địa danh (Cầu Rồng SVG, Mikazuki water refraction) trên Mobile Portrait & Landscape (`17/17` viewport).
- **Đà Nẵng SC06 (`SignatureCulinaryJourney`):** Khôi phục Overhead Feast tilt-to-top & pinned Signature Flavors + annotations Bánh xèo trên Mobile Portrait & Landscape (`17/17` viewport), cô lập CSS flow tĩnh vào `.cul-section.is-flow`.
- **Shared Signature Brand Ending (`SC07` — dùng chung 10 trang Discovery + Phú Quốc Services):** Khôi phục pinned sequence (`165%` Desktop / `130%` Tablet / `115%` Mobile Portrait / `105%` Mobile Landscape) giữ đủ starfield, quả địa cầu, quỹ đạo SVG, mascot, logo, EZ sheen & reading hold (`17/17` viewport).
- **Phú Quốc SC01, SC02, SC04:** Xác nhận hoạt động trọn vẹn 5/5 pin trên cả 17/17 Mobile & Tablet viewport (gồm đầy đủ 3 lớp cá nền/tiền cảnh, ranh giới khúc xạ mặt nước, san hô 2 tầng, tia nắng & bọt khí).
- **Hà Nội Discovery (11 Scenes):** Khôi phục `inset` clip-path reveal SC01 (`buildHanoiHeroTimeline.js`), khôi phục hoàn toàn 4 mùa SC05 (`buildSeasonsTimeline.js` + `HanoiSeasons3D.css`), khôi phục pinned sticky timeline & SVG path draw SC07 (`ItineraryStickyTimeline.jsx`), đạt `8` pins ổn định trên `17/17` Mobile & Tablet viewport.
- **Homepage `ProductCollection`:** Gỡ `transform: none !important` trên `<= 767px`.

---

## 4. Effect Parity Matrix — Toàn Bộ 57 Nhóm Hiệu Ứng (Baseline WEB-PERF-06 → Sau WEB-PERF-08)

| Trạng thái (trên 54 nhóm đã kiểm chứng + 3 nhóm auth `NOT TESTED`) | WEB-PERF-06 (Baseline) | Sau WEB-PERF-08 | Ghi chú trung thực |
|---|---:|---:|---|
| **`FULL` trên cả 4 nhóm thiết bị (Desktop/Laptop/Tablet/Mobile)** | **10 / 54 (19%)** | **31 / 54 (57%)** | Tăng **+21 nhóm hiệu ứng** lên `FULL` toàn thiết bị! |
| **`PARTIAL` (chủ yếu phụ thuộc Mouse/Hover hoặc layout gọn phụ)** | 18 / 54 | **21 / 54** | Gồm 12 hiệu ứng Mouse/Hover (thuộc `WEB-PERF-10`) + 9 điều chỉnh layout/navigation nhỏ |
| **`DISABLED` / `STATIC` (không do `prefers-reduced-motion`)** | **26 / 54** | **2 / 54** | Chỉ còn duy nhất 2 WebGL-only Homepage (`HeroWebGLStage`, `SignaturePhotoWebGL` — thuộc `WEB-PERF-09`!) |
| **Lỗi logic (`BROKEN`)** | **4** | **0** | Đã sửa toàn bộ (undefined `isLite` SC01/SC03 & empty `<canvas>` SC07) |
| **`NOT TESTED` (yêu cầu đăng nhập)** | 3 | **3** | Giữ nguyên trung thực (Signed-in Customer Account, 5 Admin Previews, 24 Admin Workspace routes) |

**Chi tiết chuyển đổi trạng thái theo nhóm trang (57 nhóm):**
- **Shared Global (8 nhóm):** `lenisManager` (**FULL**), `SmartLoadingShell` (**FULL**), `QuoteModal/Drawer` (**FULL**), `SharedSignatureBrandEnding` Starfield Canvas (**FULL** — từ `DISABLED` mobile), `SharedSignatureBrandEnding` Pinned 165vh Choreography (**FULL** — từ `PARTIAL` mobile); còn `Header/MegaMenu`, `DestinationHeader`, `FloatingActions` ở `PARTIAL` do ẩn nút phụ/bong bóng thoại hợp lệ theo mobile layout.
- **Đà Nẵng Discovery (12 nhóm):** **9/12 lên `FULL`** (`SC02 Destination Film`, `SC03 Climate Explorer`, `SC03 Climate Canvas`, `SC04 Nature Master Timeline`, `SC04 Ocean Shader/2D Fallback`, `SC05 Iconic Attractions`, `SC06 Culinary Journey`, `Commerce Gateway`, `SC07 Brand Ending`); còn **3 `PARTIAL`** (`SC01` clip ratio & cabin mouse parallax, `SC04` Ocean mouse-follow slider vs touch drag, `Dock` desktop hover preview — thuộc `WEB-PERF-10`).
- **Phú Quốc Discovery (5 nhóm):** **4/5 lên `FULL`** (`SC01 Living Island 7-layer + canvas`, `SC02 Island Postcards`, `SC03 Tropical Climate + wave`, `SC04 Into the Blue + all 3 fish layers + optics canvas`); còn **1 `PARTIAL`** (`SC01` pointer parallax `<1024px` — thuộc `WEB-PERF-10`).
- **Hà Nội Discovery (7 nhóm):** **6/7 lên `FULL`** (`SC01 Awakening Hero`, `SC02 Old Quarter`, `SC03 Heritage Chamber`, `SC04 Taste3D`, `SC05 Seasons3D`, `SC07 Itinerary Sticky + SVG path`); còn **1 `PARTIAL`** (`SC10 TripBuilder` ẩn side visual rail `<=960px` cho bố cục gọn).
- **7 Coming Soon Destinations (1 nhóm) & Phú Quốc Services (1 nhóm):** **2/2 lên `FULL`** nhờ kế thừa `SharedSignatureBrandEnding` đã khôi phục.
- **Homepage (9 nhóm):** `HeroBanner Swiper` (**FULL**), `SignatureJourneys` FLIP stagger (**FULL** — từ `DISABLED` mobile), `PremiumServices/WhyChooseUs/TravelReviews` (**PARTIAL**); còn **2 `DISABLED` trên Mobile/WebGL-off** (`HeroWebGLStage`, `SignaturePhotoWebGL` → **WEB-PERF-09**) và **4 `PARTIAL` Mouse/Hover** (`Hero` mouse parallax, `useMagnetic`, `ProductCollection` pointer tilt, `DestinationNavigation` hover glow → **WEB-PERF-10**).
- **Commerce Hub / Marketplace / PDP / Blog / My Trip / Guest Account / Admin Login (11 nhóm):** `DaNangEssentials`, `CommerceQuickPreviewDrawer`, `ProductMediaGallery`, `SignatureTravelJournal`, `MyTrip`, `AccountDialog`, `Admin Login` đạt **`FULL`**; còn `DestinationCommerceHub` hover zoom, `PremiumProductCard` pointer tilt, `SignatureConciergeCta` mouse spotlight (`WEB-PERF-10`) và `SignatureItineraryViewer` vertical→horizontal indicator (`PARTIAL`).
- **Auth-Protected Routes (3 nhóm):** **`NOT TESTED`**.

---

## 5. Kết Quả Kiểm Chứng 17 Viewport Mobile & Tablet (Portrait + Landscape)

Toàn bộ **17/17 viewport** kiểm thử trên production build (`apps/web/dist`) với `hasTouch: true` cho thiết bị cảm ứng:

| Viewport | Nhóm | Đà Nẵng Pins (SC01–SC07) | Phú Quốc Pins (SC01–SC04+SC07) | PQ SC04 BgFish & Canvas | Hà Nội Pins (SC05 & End) | OverflowX | Page Errors |
|---|---|---:|---:|---|---:|---|---|
| `320×568` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `360×640` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `360×800` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `375×667` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `390×844` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `393×852` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `412×915` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `430×932` | Mobile Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `600×960` | Tablet Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `768×1024` | Tablet Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `820×1180` | Tablet Portrait | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `1024×768` | Tablet Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `1180×820` | Tablet Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `568×320` | Mobile Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `667×375` | Mobile Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `844×390` | Mobile Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |
| `932×430` | Mobile Landscape | **7/7** | **5/5** | ✅ / ✅ | **8** (SC05 ✅, End ✅) | `false` | 0 |

- **Xoay màn hình / Resize giữa chừng (`390×844 → 844×390 → 390×844`):** `7 → 7 → 7` pin-spacers (`noDuplicates: true`, không nhân đôi `ScrollTrigger`, không gãy timeline).
- **Scene-by-Scene `0/25/50/75/99%` + Reverse Scroll + Live Canvas Pixel Output:**
  - `390×844` Mobile Portrait: `surface` (`inset(0%)`) → `blue` (`inset(0% 0% 100%)`, `3,468` mẫu pixel vẽ) → `coral` (`3,518`) → `finale` (`3,466`), reverse về `surface` (`inset(0%)`); Đà Nẵng SC02 pinned ✅.
  - `844×390` Mobile Landscape: `surface` → `coral` (`3,887` mẫu pixel vẽ) → `finale` (`4,031`), reverse về `surface`; Đà Nẵng SC02 pinned ✅.
  - `768×1024` Tablet Portrait: `surface` → `blue` (`3,836`) → `coral` (`4,009`) → `finale` (`4,060`), reverse về `surface`; Đà Nẵng SC02 pinned ✅.
- **KO/VI trên Mobile (`390×844`):** Chuyển đổi thành công (`switched: true`), `viOverflow: false`.

---

## 6. Desktop Non-Regression, Automated Tests & Build

- **4K (`3840×2160 @ DPR 1.5`):** `5/5` PQ pins, `maxCanvasMP: 2.40` (giữ nguyên ngân sách `WEB-PERF-07`), `BgFish: true`, `0` overflowX.
- **Super Ultrawide (`5120×1440 @ DPR 1.5`):** `5/5` PQ pins, `maxCanvasMP: 1.84`, `BgFish: true`, `0` overflowX.
- **WebGL OFF (`1920×1080`):** `5/5` PQ pins, `maxCanvasMP: 2.07`, `BgFish: true`, `sc04Static: false`.
- **`prefers-reduced-motion` (`1920×1080`):** `0` pins, `sc04Static: true`, `sc07Canvas: false`, `0` overflowX.
- **Automated Tests:** `test:perf` **28/28 PASS** (bổ sung test `ResponsiveCinematicContract` & `reassessWebGLCapability`/`requestSafeRecovery`), unit tests **39/39 PASS** (**67/67 PASS**).
- **Production Build:** `npm --workspace @superez/web run build` **PASS (`9.60s`)**.

---

## 7. Bằng Chứng Screenshot Trực Quan (Lưu Ngoài Repo)
- Mobile Portrait `390×844` — Phú Quốc SC04 (`50%`): `perf08-mob390-pq-sc04-50.png` · Đà Nẵng SC02: `perf08-mob390-dn-sc02.png`
- Mobile Landscape `844×390` — Phú Quốc SC04 (`50%`): `perf08-land844-pq-sc04-50.png` · Đà Nẵng SC02: `perf08-land844-dn-sc02.png`
- Tablet Portrait `768×1024` — Phú Quốc SC04 (`50%`): `perf08-tab768-pq-sc04-50.png` · Đà Nẵng SC02: `perf08-tab768-dn-sc02.png`
*(Toàn bộ 6 ảnh đã được rà soát trực quan, lưu ngoài repository theo Artifact Retention Policy và không commit vào git.)*

---

## 8. Source Files Changed
- `apps/web/src/core/performance/ResponsiveCinematicContract.js` *(new)*
- `apps/web/src/core/performance/AdaptiveRenderingEngine.js`
- `apps/web/src/core/performance/index.js`
- `apps/web/src/core/performance/performanceFoundation.test.js`
- `apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.jsx` & `.css`
- `apps/web/src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.jsx` & `.css`
- `apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx`
- `apps/web/src/features/destinations/components/IconicAttractions/SignatureIconicAttractions.jsx`
- `apps/web/src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.jsx` & `.css`
- `apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.jsx` & `.css`
- `apps/web/src/features/destinations/components/Hanoi/HanoiAwakeningHero/buildHanoiHeroTimeline.js`
- `apps/web/src/features/destinations/components/Hanoi/HanoiSeasons3D/buildSeasonsTimeline.js` & `HanoiSeasons3D.css`
- `apps/web/src/features/destinations/components/ItinerarySticky/ItineraryStickyTimeline.jsx`
- `apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.css`

---

## 9. Những Trường Hợp Chưa Kiểm Thử & Lộ Trình Còn Lại (`WEB-PERF-09` & `WEB-PERF-10`)
- **Chưa kiểm thử thực tế (`NOT TESTED`):**
  1. Thiết bị Apple iOS Safari thật / iPadOS Safari thật (thanh địa chỉ dynamic thực tế & cảm biến GPU Apple Silicon — không đánh đồng Chromium simulation với Safari thật).
  2. Màn hình vật lý 4K/5K/Ultrawide & Firefox thật.
  3. 3 nhóm route yêu cầu phiên đăng nhập (Signed-in Customer Account, 5 Marketplace Admin Preview routes, 24 Admin Workspace routes).
- **Còn thiếu thuộc `WEB-PERF-09` (WebGL Renderer Migration):**
  - `HeroWebGLStage` & `SignaturePhotoWebGL` trên Homepage hiện vẫn là WebGL-only (`DISABLED` trên Mobile/Tablet/WebGL-OFF) — cần bổ sung 2D Canvas / CSS shader-equivalent fallback trong `WEB-PERF-09`.
- **Còn thiếu thuộc `WEB-PERF-10` (Touch & Input Interaction Parity):**
  - 12 hiệu ứng phụ thuộc mouse/hover (`useMagnetic`, `HeroBanner` mouse parallax, `AirplanePortal` cabin mouse parallax, `PhuQuocLivingIsland` pointer parallax, `DestinationNavigation` hover glow, `ProductCollection` pointer tilt, `SignatureConciergeCta` mouse spotlight, `PremiumProductCard` pointer tilt, `CinematicNavigationDock` hover preview, `DestinationCommerceHub` hover zoom, `Ocean` mouse-follow vs touch-drag, `SignatureItineraryViewer` mobile sliding pill) cần cơ chế scroll-velocity / active-viewport / tactile feedback tương đương trên thiết bị cảm ứng.

**WEB-PERF-08_UNIVERSAL_RESPONSIVE_CINEMATIC_READY_FOR_OWNER_REVIEW**
