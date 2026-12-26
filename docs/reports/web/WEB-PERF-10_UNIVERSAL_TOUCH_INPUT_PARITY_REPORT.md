# WEB-PERF-10 — UNIVERSAL TOUCH & INPUT INTERACTION PARITY REPORT

- **Task ID:** `WEB-PERF-10`
- **Status:** `WEB-PERF-10_UNIVERSAL_TOUCH_INPUT_PARITY_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-19
- **Baseline:** `WEB-PERF-09` (`37/54 FULL`, `17 PARTIAL`, `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `3 NOT TESTED`)
- **Protected Scope Verified:** Không redesign · Không đổi màu sắc, hình ảnh, typography, nội dung hay choreography đã nghiệm thu · Không đổi Backend/API/Database · Không sửa chức năng quản lý sản phẩm · Không triển khai Phú Quốc SC05/SC06 · Không thêm hiệu ứng ngoài thiết kế hiện tại · Không deploy Production · **Không tự nghiệm thu Global Effect Parity** (giữ nguyên `3` nhóm auth `NOT TESTED` và tách bạch minh bạch `5` nhóm responsive layout chờ Product Owner quyết định).

---

## 1. Global Input Dependency Inventory

Kiểm toán toàn bộ website (`apps/web/src` & `apps/admin/src`) theo chuẩn **ALL INPUT METHODS** xác định đúng **12 nhóm hiệu ứng phụ thuộc input (`PARTIAL` từ `WEB-PERF-09`)** và **5 nhóm thay đổi bố cục responsive**:

| ID | Component & Route | Phụ thuộc Input trước `WEB-PERF-10` | Phân loại | Trạng thái sau `WEB-PERF-10` |
|---|---|---|---|---|
| `EF-11` | `HeroBanner.jsx` (`/`) | Chỉ lắng nghe `pointermove`; thiếu phản hồi touch & scroll-driven parallax trên thiết bị không chuột | Effect removal | **FULL** (Mouse + Touch + Scroll-driven + Settle) |
| `EF-12` | `useMagnetic.js` (Shared CTAs) | `if (coarse) return undefined;` tắt sạch trên thiết bị cảm ứng; thiếu keyboard focus | Effect removal | **FULL** (Mouse pull + Touch tactile 0-shift + Keyboard focus) |
| `EF-13` | `ProductCollection.jsx` (`/`) | `window.innerWidth >= 768` & `e.pointerType === 'touch'` chặn toàn bộ tilt/sheen trên mobile/touch | Effect removal | **FULL** (Mouse + Touch tilt/glare + `pointercancel` settle + Focus) |
| `EF-14` | `DestinationNavigation.jsx/.css` (`/`) | `onMouseEnter` chỉ kích hoạt khi `(hover: hover)`; thiếu focus/touch glow | Effect removal | **FULL** (Hover + Touch tap + Keyboard focus + Active glow) |
| `EF-19` | `AirplanePortalScene.jsx` (`/destinations/da-nang`) | `window.innerWidth <= 768` chặn hoàn toàn Cabin Parallax & Magnetic CTAs | Effect removal | **FULL** (Mouse + Touch + Scroll-driven cabin depth + CTA tactile) |
| `EF-25` | `NatureElementsStage.jsx` (`/destinations/da-nang#nature`) | `viewportMode !== 'desktop'` khóa Mouse Follow trên tablet/hybrid; thiếu khóa ý định vuốt ngang | Interaction gap | **FULL** (Mouse/Pen mọi kích thước + `touch-action: pan-y` intent-locked drag) |
| `EF-26` | `CinematicNavigationDock.jsx/.css` (SC04/05/06) | `canHoverPreview = viewportMode === 'desktop'` & CSS `display: none` trên `<=767px` | Interaction removal | **FULL** (Hover + Keyboard focus + Touch press-and-hold `240ms`, 1-tap navigate) |
| `EF-31` | `PhuQuocLivingIslandScene.jsx` (`/destinations/phu-quoc`) | `window.innerWidth < 1024` & `pointerType !== 'mouse'` chặn foliage parallax | Effect removal | **FULL** (Mouse + Touch + Scroll-driven palm foliage depth + Settle) |
| `EF-43` | `DestinationCommerceHub.css` (`/destinations/da-nang/itinerary`) | Image zoom `1.08` & viền vàng chỉ dựa vào `:hover` không cô lập | Sticky-hover risk | **FULL** (`@media (hover: hover)` + `.is-active` + `:active` + `:focus-visible`) |
| `EF-47` | `PremiumProductCard.jsx/.css` (Shared Catalog) | Toàn bộ elevation/zoom/arrow shift khóa trong `@media (hover: hover) and (pointer: fine)` | Effect removal | **FULL** (Mouse tilt + Touch `data-input-active` tilt/zoom + `pointercancel` + Focus) |
| `EF-48` | `SignatureItineraryViewer.css` (Shared PDP) | Mobile thiếu transition mượt & phản hồi tap trên thanh chỉ báo ngang | Animation gap | **FULL** (Horizontal sliding indicator `260ms` + Keyboard `ArrowLeft/Right` + Tap) |
| `EF-49` | `SignatureConciergeCta.jsx/.css` (PDP) | `onMouseMove`/`onMouseLeave` desktop-only; thiếu spotlight & touch/keyboard parity | Effect removal | **FULL** (Dynamic radial spotlight `--scc-spot-x/y/op` trên Mouse + Touch + Focus) |

---

## 2. Shared Universal Input Architecture (`core/performance/UniversalInputContract.js`)

Tạo mới [`UniversalInputContract.js`](../../../apps/web/src/core/performance/UniversalInputContract.js) (export qua [`core/performance/index.js`](../../../apps/web/src/core/performance/index.js)):
- **Single Shared Passive Listener:** Theo dõi `INPUT_MODES` (`mouse`, `touch`, `pen`, `keyboard`) và chuyển đổi **Hybrid trong cùng phiên** (`isHybridCapable`, `modeSwitchCount`) mà **không dùng `window.innerWidth`** và **không reset animation**.
- **`getNormalizedPointerCoords(el, clientX, clientY)`:** Chuẩn hóa tọa độ `px/py (0..1)` & `nx/ny (-1..1)` an toàn không gây layout thrashing.
- **`bindScrollDrivenParallax({ targetEl, onUpdate, onSettle })`:** Gắn `IntersectionObserver` + passive scroll (tối đa 1 `rAF` khi đang cuộn trong viewport, **`0/sec` offscreen**), tự động settle về `0` khi dừng cuộn, tôn trọng `prefers-reduced-motion`.
- **Touch UX Protection:** Không scroll hijacking (`touch-action: pan-y`), không sticky hover (luôn dọn trên `pointerup`/`pointercancel`), không double-tap trap, không dịch hit-target nút bấm (`hitCenterShiftX: 0px`), không delay CTA, không yêu cầu quyền cảm biến gia tốc.

---

## 3. Kết Quả Kiểm Chứng Effect-by-Effect (12/12 Nhóm Tương Tác Đạt `FULL`)

Toàn bộ **12/12 nhóm** đã được đo trực tiếp trạng thái **Trước / Trong / Sau tương tác** trên production build (`apps/web/dist`) tại Mobile Touch `390×844` (`hasTouch: true`, `0 B` `vendor-three`, `0` lỗi):

| ID | Nhóm hiệu ứng | Desktop (Mouse/Trackpad) | Mobile Touch (`390×844`) — Kết quả đo live | Keyboard | Trở về ban đầu (`pointercancel`/`up`) | Trạng thái |
|---|---|---|---|---|---|---|
| `EF-11` | Hero Multi-Plane Parallax | `pointermove` → artwork/mascot & stage | `before: none` → `during: matrix(..., 9.65, -4.31)` → `after: ~0` | Scroll parallax | Tự động settle ✅ | **FULL** |
| `EF-12` | `useMagnetic` CTAs | Magnetic pull `quickTo` | `scale(0.983)`, **`hitCenterShiftX: 0px`** → `scale(1)` | `focus-visible` lift | Settle sạch ✅ | **FULL** |
| `EF-13` | `ProductCollection` Tilt & Sheen | 3D perspective + specular glare | `--rx: 3.60deg`, `--glare-op: 0.55` → `0deg` / `0` | `focus-visible` tilt | 0 sticky hover ✅ | **FULL** |
| `EF-14` | `DestinationNavigation` Glow | Hover expand + glow | Touch `is-active: true` + glow `boxShadow` | `focus` + Arrow keys | Active rõ ràng ✅ | **FULL** |
| `EF-19` | Đà Nẵng SC01 Cabin Parallax | Cabin `-4px` / Landscape `+10px` | `cabin: (-1.31, +0.72)` / `journey: (+3.27, -1.68)` → `~0` *(đã bắt & sửa lỗi `portalRef → containerRef` nhờ kiểm chứng live!)* | CTA focus + Scroll | Settle sạch ✅ | **FULL** |
| `EF-25` | Ocean Interactive Effect | Mouse/Pen follow mọi chiều rộng | `touch-action: pan-y` + khóa ý định vuốt ngang (không chặn cuộn dọc) | Handle `ArrowLeft/Right` | Nhả tay giữ vị trí ✅ | **FULL** |
| `EF-26` | `CinematicNavigationDock` | Hover 16:9 Scene Preview | Long-press `240ms`: `.cnd-preview.is-open` (`display: block`, `width: 149px`); 1-tap điều hướng ngay | `Tab` focus / `Escape` đóng | Đóng sạch khi cancel ✅ | **FULL** |
| `EF-31` | Phú Quốc SC01 Foliage Parallax | Pointer palm sway | `.pq-li__palm--left`: `0px` → `-9px` → `0px` | Scroll parallax | Settle sạch ✅ | **FULL** |
| `EF-43` | Da Nang Commerce Hub | Hover zoom `1.08` + viền vàng | Active/Tap zoom `matrix(1.0794, ...)` → `1.08` + viền vàng | `focus-visible` zoom | Không sticky hover ✅ | **FULL** |
| `EF-47` | Shared `PremiumProductCard` | Hover tilt + zoom `1.05` + mũi tên | `data-input-active="true"`, `--ppc-rx: 1.34deg` → `null` / `0deg` | `focus-visible` lift/zoom | Dọn sạch khi cancel ✅ | **FULL** |
| `EF-48` | `SignatureItineraryViewer` | Vertical sliding indicator | Horizontal glide `12px → 232px` (`transition: 0.26s cubic-bezier(...)`, `is-ready: true`) | `ArrowRight` sang Ngày 3 (`aria-selected="true"`) | Ổn định ✅ | **FULL** |
| `EF-49` | `SignatureConciergeCta` | Spotlight theo chuột + CTA pull | Touch `--scc-spot-op: 1`, `--scc-spot-x: 40%` → `0` | CTA `focus` `--scc-spot-op: 0.9` → `0` | Tắt sạch khi blur/up ✅ | **FULL** |

---

## 4. Kết Quả Đánh Giá 5 Nhóm Layout Còn Lại (`EF-02`, `EF-03`, `EF-04`, `EF-17`, `EF-41`)

Thực hiện đánh giá trung thực theo đúng 4 loại `A / B / C / D` (giữ nguyên nhãn `PARTIAL` để Product Owner xem xét nghiệm thu tương đương, không tự đổi tiêu chí):

| ID | Component | Khác biệt Desktop vs Mobile | Phân loại | Bằng chứng nội dung, chức năng & hiệu ứng | Đề xuất cho PO |
|---|---|---|---|---|---|
| `EF-02` | `Header / MegaMenu` | Thanh ngang + MegaMenu → Drawer trượt mobile | **A — Responsive layout adaptation hợp lệ** | Giữ 100% liên kết, 10 điểm đến, tìm kiếm, KO/VI, Tài khoản, Chuyến đi, Tư vấn và chuyển động mở/đóng | Đủ điều kiện xem xét tương đương |
| `EF-03` | `DestinationHeader` | Sub-nav ngang → Burger drawer + giữ thanh progress cuộn | **A — Responsive layout adaptation hợp lệ** | Thanh tiến trình cuộn & toàn bộ anchor điểm đến hoạt động đầy đủ | Đủ điều kiện xem xét tương đương |
| `EF-04` | `FloatingActions` | Ẩn bong bóng chữ gợi ý `.seza-speech-bubble` ở `<=640px` | **A — Responsive layout adaptation hợp lệ** | Mascot kéo thả, idle bounce, mở bảng hỗ trợ và nút lên đầu trang hoạt động 100% (ẩn bong bóng tránh che nội dung trên màn nhỏ) | Đủ điều kiện xem xét tương đương |
| `EF-17` | `PremiumServices / WhyChooseUs / TravelReviews` | `WhyChooseUs` xếp cặp dọc thay 2 cột ngang (`A`); `PremiumServices` ẩn đường nét đứt nối ngang `::before` khi xếp 1 cột (`B` nhẹ) | **A + B nhẹ (đường nối trang trí)** | Toàn bộ GSAP reveal, bảng so sánh, video modal & CTA giữ nguyên 100% | Ghi nhận minh bạch; chỉ thêm đường nối dọc nếu PO yêu cầu |
| `EF-41` | `TripBuilderMorph` | Ẩn cột tóm tắt bên phải `.td-summary-col` ở `<=960px`, hiển thị thanh `.td-mobile-summary` thay thế | **A — Responsive layout adaptation hợp lệ** | Giữ 100% 7 bước, hiệu ứng chuyển bước `td-step-stage` và bản tóm tắt trực tiếp | Đủ điều kiện xem xét tương đương |

---

## 5. Hybrid Input, 32-Viewport Unified Matrix, Non-Regression & Benchmarks

- **Hybrid Input Live Session (`1366×768`, `hasTouch: true`):** Chuyển trực tiếp trong cùng một phiên **Mouse (`translate3d(3.83px, 0)`) → Touch (`scale(0.982)`) → Mouse (`translate3d(...)`)** — **`ok: true`**, `0` lỗi, không reset animation hay unmount component.
- **12/12 Desktop & Ultrawide Viewports (`1280×720` → `5120×1440`):** **12/12 PASS** (`0` overflowX, `0` lỗi).
- **20/20 Mobile & Tablet Viewports hợp nhất (`WEB-PERF-08` + `WEB-PERF-09`, gồm cả `600×960`, `1180×820`, `932×430`):** `320×568`, `360×640`, `360×800`, `375×667`, `375×812`, `390×844`, `393×852`, `412×915`, `414×896`, `430×932`, `568×320`, `667×375`, `844×390`, `932×430`, `600×960`, `768×1024`, `820×1180`, `1024×768`, `1024×1366`, `1180×820` → **20/20 PASS** (`0` overflowX, `0` lỗi, **`0 B` `vendor-three`**).
- **Non-Regression:** Browser Back/Forward (`/` → `/destinations/da-nang/itinerary` → Back → Forward: `ok: true`, `0` lỗi), `prefers-reduced-motion: reduce` (`reducedMotionNoParallax: true`), bảo toàn toàn bộ `WEB-PERF-07/08/09` (Canvas Pixel Budget, Responsive Cinematic Contract, WebGL → Canvas 2D failover).
- **Performance Benchmark (Mobile Touch `390×844` trên production bundle):** **`60.4 FPS`** (`16.55 ms/frame`), JS Heap **`7.51 MB`**, `vendor-three` **`0 B`**, `0/sec` offscreen rAF.
- **Screenshot Evidence (lưu ngoài repo, đã rà soát trực quan):**
  - `perf10-prodcoll-touch-390.png` (`EF-13` tilt & specular sheen trên Mobile `390×844`)
  - `perf10-commerce-hub-390.png` (`EF-43` active category zoom & golden border trên Mobile `390×844`)
  - `perf10-pdp-itinerary-390.png` (`EF-48` horizontal active day indicator glide trên Mobile `390×844`)
  - `perf10-pdp-concierge-390.png` (`EF-49` Concierge CTA spotlight & mascot layout trên Mobile `390×844`)

---

## 6. Global Effect Parity Matrix (`EF-01`..`EF-57` — Đã Đối Soát Toán Học)

| Trạng thái (tổng chính xác = 57 nhóm duy nhất) | `WEB-PERF-06` | `WEB-PERF-08` | `WEB-PERF-09` | Sau `WEB-PERF-10` |
|---|---:|---:|---:|---:|
| **`FULL` (đồng nhất mọi thiết bị, renderer & phương thức nhập liệu)** | `10 / 54` (`18.5%`) | `35 / 54` (`64.8%`) | `37 / 54` (`68.5%`) | **`49 / 54` (`90.7%`)** |
| **`PARTIAL`** | `23 / 54` | `17 / 54` | `17 / 54` | **`5 / 54`** *(5 nhóm layout `EF-02/03/04/17/41` chờ PO duyệt tương đương)* |
| **`DISABLED` (ngoài `reduced-motion`)** | `11 / 54` | `2 / 54` | `0 / 54` | **`0 / 54`** |
| **`STATIC` (ngoài `reduced-motion`)** | `10 / 54` | `0 / 54` | `0 / 54` | **`0 / 54`** |
| **Lỗi logic (`BROKEN`)** | `4` *(riêng)* | `0` | `0` | **`0`** |
| **`NOT TESTED` (auth routes `EF-54`, `EF-55`, `EF-57`)** | `3` | `3` | `3` | **`3`** |
| **Tổng kiểm soát (`FULL + PARTIAL + DISABLED + STATIC + NOT TESTED`)** | **57** | **57** | **57** | **57** (`49 + 5 + 0 + 0 + 3 = 57`) |

| Nhóm trang | Mã | Tổng | Đã kiểm thử | `FULL` | `PARTIAL` | `DISABLED / STATIC` | `NOT TESTED` | Tỷ lệ `FULL` |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Shared Global | `EF-01`..`EF-08` | 8 | 8 | 5 | 3 | 0 | 0 | 63% |
| Homepage | `EF-09`..`EF-17` | 9 | 9 | **8** | 1 | 0 | 0 | **89%** |
| Da Nang Discovery | `EF-18`..`EF-29` | 12 | 12 | **12** | 0 | 0 | 0 | **100%** |
| Phu Quoc Discovery | `EF-30`..`EF-34` | 5 | 5 | **5** | 0 | 0 | 0 | **100%** |
| Hanoi Discovery | `EF-35`..`EF-41` | 7 | 7 | 6 | 1 | 0 | 0 | 86% |
| 7 Coming Soon Destinations | `EF-42` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Da Nang Commerce Hub | `EF-43`..`EF-45` | 3 | 3 | **3** | 0 | 0 | 0 | **100%** |
| Phu Quoc Services | `EF-46` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Marketplace | `EF-47` | 1 | 1 | **1** | 0 | 0 | 0 | **100%** |
| Product Detail | `EF-48`..`EF-50` | 3 | 3 | **3** | 0 | 0 | 0 | **100%** |
| Blog / Travel Journal | `EF-51` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| My Trip | `EF-52` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Customer Account (Guest) | `EF-53` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Customer Account (Signed-in) | `EF-54` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| Marketplace Admin Previews | `EF-55` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| Admin Portal (Login) | `EF-56` | 1 | 1 | 1 | 0 | 0 | 0 | 100% |
| Admin Portal (Workspace) | `EF-57` | 1 | 0 | 0 | 0 | 0 | 1 | `NOT TESTED` |
| **TỔNG TOÀN WEBSITE** | **`EF-01`..`EF-57`** | **57** | **54** | **49** | **5** | **0** | **3** | **90.7%** |

---

## 7. Automated Tests, Build & Source Files Changed

- **Automated Tests:** `npm --workspace @superez/web run test:perf` **32/32 PASS** (bổ sung unit test `UniversalInputContract` & khóa quản trị `GOV-10`), `npm --workspace @superez/web test` **39/39 PASS** (**71/71 PASS**).
- **Production Build:** `VITE_MARKETPLACE_ENABLED=true npm --workspace @superez/web run build` **PASS (`10.38s`)**.
- **Source Files Changed:**
  - `apps/web/src/core/performance/UniversalInputContract.js` *(new)*
  - `apps/web/src/core/performance/index.js`
  - `apps/web/src/core/performance/performanceFoundation.test.js` & `performanceGovernance.test.js`
  - `apps/web/src/pages/Home/sections/HeroBanner/useMagnetic.js` & `HeroBanner.jsx`
  - `apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.jsx`
  - `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.jsx` & `.css`
  - `apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx`
  - `apps/web/src/features/destinations/components/NatureLandscapes/NatureElementsStage.jsx`
  - `apps/web/src/features/destinations/components/NatureLandscapes/CinematicNavigationDock.jsx` & `.css`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx`
  - `apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.css`
  - `apps/web/src/features/commerce/components/PremiumProductCard.jsx` & `.css`
  - `apps/web/src/features/commerce/product-detail/SignatureItineraryViewer.css`
  - `apps/web/src/features/commerce/product-detail/private-tour/SignatureConciergeCta.jsx` & `.css`

---

## 8. Những Trường Hợp Chưa Kiểm Thử & Vấn Đề Còn Lại Cho `WEB-PERF-11`

1. **Chưa kiểm thử trên phần cứng thật (`NOT TESTED` — kết quả trên là Chromium simulation):** Thiết bị vật lý iOS Safari (iPhone thật), iPadOS Safari thật (kèm Apple Pencil/Trackpad), Android thật, Firefox thật, màn hình vật lý 4K/Ultrawide & bút Stylus thật.
2. **Route yêu cầu đăng nhập (`NOT TESTED`):** `EF-54` (Signed-in Customer Account), `EF-55` (5 Admin Preview Wrappers), `EF-57` (24 Authenticated Admin Routes) — cần phiên đăng nhập hợp lệ được cấp riêng trong đợt kiểm thử tích hợp/real-device `WEB-PERF-11`.
3. **Chờ quyết định Product Owner cho 5 nhóm layout `EF-02`, `EF-03`, `EF-04`, `EF-17`, `EF-41`:** Xác nhận tương đương bố cục responsive (để tiến tới `54/54` nhóm công khai sau kiểm thử thiết bị thật tại `WEB-PERF-11`) hoặc chỉ định điều chỉnh riêng nếu cần.

**WEB-PERF-10_UNIVERSAL_TOUCH_INPUT_PARITY_READY_FOR_OWNER_REVIEW**
