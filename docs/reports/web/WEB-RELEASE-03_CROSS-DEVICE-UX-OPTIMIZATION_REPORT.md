# WEB-RELEASE-03 — Cross-Device UX Audit & Experience Optimization

- **Trạng thái:** **`WEB_RELEASE_03_READY_FOR_OWNER_CROSS_DEVICE_REVIEW`** (chờ Product Owner nghiệm thu trước khi bàn giao `ADMIN_AGENT` phát hành Production)
- **Ngày hoàn tất:** `2026-12-26T22:50:00+07:00`
- **Branch / Commit nền:** `main` · `2f9b9b197c008e4a426a57cee72270b82e9f8bda`
- **Phạm vi:** Đánh giá thực tế + sửa giao diện + tối ưu hiệu năng đa thiết bị (PC / Laptop / Tablet / Mobile, 17 viewport × KO/VI) trên toàn bộ hệ sinh thái Customer Web Đà Nẵng & Phú Quốc (`Homepage`, `DaNangDiscoveryPage`, `PhuQuocDiscoveryPage`, `Island Universe` 6 thế giới gồm `HonThomWorld` V2, `Service Discovery`, `Product Card V2.1`, `PDP` + gỡ badge phân loại khỏi card đặt/tính giá, `Blog`, `My Trip`).
- **Bảo toàn phạm vi:** Không commit, không push, không deploy Production, không tự publish Blog draft, không mở TPMS Wave 02, không sửa giá/booking/API contract.

---

## 1. Điểm đánh giá Before / After theo nhóm thiết bị (Thang 10)

*(Chấm dựa trên kiểm chứng trực quan screenshot thực tế + số liệu lab Chromium emulation; thiết bị vật lý iOS/Android giữ `NOT TESTED`.)*

| Tiêu chí | PC (`2560` / `1920`) | Laptop (`1536`–`1280`) | Tablet (`1024`–`768` dọc/ngang) | Mobile (`430`–`320`) Before → After |
|---|---:|---:|---:|---:|
| Thẩm mỹ tổng thể | 9.3 | 9.1 | 8.6 | 6.8 → **8.7** |
| Bố cục và khoảng trắng | 9.2 | 9.0 | 8.5 | 6.2 → **8.6** |
| Typography và khả năng đọc | 9.3 | 9.1 | 8.7 | 7.3 → **8.7** |
| Chất lượng hình ảnh | 9.3 | 9.2 | 9.0 | 8.7 → **8.9** |
| Chất lượng hiệu ứng | 9.4 | 9.1 | 8.6 | 7.1 → **8.4** |
| Độ mượt khi cuộn (lab) | 9.2 | 9.0 | 8.5 | 7.4 → **8.4** |
| Khả năng hiểu nội dung | 9.2 | 9.1 | 8.7 | 7.8 → **8.7** |
| Nhận biết thành phần tương tác | 9.0 | 8.9 | 8.4 | 7.2 → **8.5** |
| Điều hướng và thao tác | 9.1 | 9.0 | 8.5 | 6.5 → **8.6** |
| Thuận tiện tìm kiếm sản phẩm | 9.1 | 9.0 | 8.6 | 8.2 → **8.5** |
| Hiệu năng tải trang (lab) | 9.3 | 9.1 | 8.8 | 8.0 → **8.5** |
| Nhất quán thương hiệu | 9.4 | 9.3 | 9.0 | 8.4 → **9.0** |

---

## 2. Danh sách lỗi phát hiện theo Screen / Scene (Before → After)

| Mức | Screen / Scene | Lỗi thực tế | Trạng thái |
|---|---|---|---|
| **P0/P1** | Đà Nẵng SC06 `SignatureCulinaryJourney` (`390×844`) | Chữ **`Bánh xèo miền Trung & Nem lụi`** & thanh thumbnail đè trực tiếp lên ảnh món ăn do `.cul-flavor-visual-col { height: 100% }` trong 1-col grid và `.cul-thumb-strip-wrap` nằm không đúng tầng | **ĐÃ SỬA** (`flex-direction: column`, `height: auto`, neo thumbnail gọn ở đáy) |
| **P1** | Đà Nẵng SC01 `AirplanePortalScene` (`390×844`, `320×568`) | Hiện tượng **vòng oval đôi (double-ring ghost)** trên `390×844` và cửa sổ bị **đẩy lệch phải/cắt đáy** trên `320×568` | **ĐÃ SỬA** (căn `transform-origin: 50% 48%` khớp `clip-path`, `width: min(250px, 72vw)`, `height: min(370px, 56svh)`, `border-radius: 50%`) |
| **P1** | `DestinationHeader` (`320×568` & KO `390×844`) | Icon hamburger `≡` bị cắt nửa bên phải tại `320×568` trên cả Đà Nẵng, Phú Quốc & Itinerary; icon My Trip ở KO `390×844` có nền hộp tối | **ĐÃ SỬA** (`@media (max-width: 390px)` & `(max-width: 350px)`: `hdrScrollW: 320`, `toggleRight: 314`, `toggleClipped: false`) |
| **P1** | Phú Quốc SC05 `LivingIslandMap` (`390×844`) | Nút **`Tiếp tục tới dịch vụ Phú Quốc →`** dùng `position: fixed; top: 138px` đè trực tiếp lên dòng mô tả **`4 vùng đảo chính · Hòn Thơm & Cụm 3 đảo`**; dock đáy chạm `↑`/Mascot | **ĐÃ SỬA** (chuyển `position: static`, xếp dọc header rail, mở rộng padding phải dock `118px`) |
| **P2** | Phú Quốc SC01 `PhuQuocLivingIslandScene` (`390×844` KO) | Pill chỉ dẫn cuộn **`스크롤하여 야자수 너머 바다로 걸어 들어가세요`** bị cắt nhẹ cạnh đáy | **ĐÃ SỬA** (nâng `bottom: calc(64px + env(safe-area-inset-bottom, 0px))`, `max-width: 82vw`) |
| **P2** | Phú Quốc SC04 `PhuQuocIntoTheBlueScene` (`390×844`) | Eyebrow dưới tia nắng sáng hơi giảm tương phản | **ĐÃ SỬA** (tăng `text-shadow` đa lớp) |
| **P2** | PDP `PrivateTourPricingPanel` & `Honeymoon` | Owner yêu cầu gỡ cụm badge **`EZ COMFORT` / `EZ PREMIUM` / `EZ SIGNATURE`** khỏi card đặt/tính giá bên phải & thanh tóm tắt giá mobile | **ĐÃ SỬA** (giữ nguyên badge cạnh mã sản phẩm dưới tiêu đề và bảng so sánh gói) |
| **P2** | Đà Nẵng SC04 `SignatureNatureLandscapes` (Mobile GPU) | 18 khai báo `backdrop-filter: blur(12px–14px)` gây áp lực fill-rate GPU lớn trên mobile | **ĐÃ SỬA** (hạ xuống `blur(6px)` giữ nguyên hiệu ứng kính mờ) |

---

## 3. Nguyên nhân gốc gây lag trên Mobile

1. **Tổng `278` khai báo `backdrop-filter`** toàn app CSS (riêng `SignatureNatureLandscapes.css` chiếm **`54`**, trong đó `18` lớp dùng `blur(12px–14px)`).
2. **Tổng `256` khai báo `will-change`** giữ layer compositing thường trực (`SignatureNatureLandscapes.css`: `22`, `PhuQuocIntoTheBlueScene.css`: `19`, `AirplanePortalScene.css`: `18`, `PhuQuocLivingIslandScene.css`: `16`).
3. **3 ảnh `Hero` Phú Quốc (`1344px`)** được render ở trạng thái thu gọn ban đầu (`renW: 317px` trong `desktop_normal` probe) trước khi zoom lớn — cần giữ nguồn gốc nét vì zoom lên fullscreen `100%`.
4. **Cơ chế đã hoạt động tốt (bảo toàn):** `ViewportSceneController` lazy mount, `createManagedRafLoop` dừng rAF khi offscreen/tab hidden, single `Lenis` instance (`GOV-03`).

---

## 4. Nguyên nhân thiếu hiệu ứng & Ma trận hệ thống Animation

| Screen | Scene | PC (`HIGH`) | Laptop (`BALANCED`) | Tablet | Mobile (`LITE`/`BALANCED`) | Điều kiện & Giải pháp |
|---|---|---|---|---|---|---|
| Đà Nẵng SC01 | `AirplanePortalScene` | Full pin + clip-path + oval | Full pin + clip-path | Full pin | Full pin (`+=420%`) | Căn tâm `50% 48%` khớp `clip-path` trên mobile |
| Đà Nẵng SC02 | `DaNangDestinationFilm` | 5-scene scroll timeline | Full | Full | Full | Chỉ tắt khi `prefers-reduced-motion: reduce` |
| Đà Nẵng SC03 | `SignatureClimateExplorer` | 4-scene + Canvas | Full + Canvas 30fps | Full | Full 1-col (đã sửa `WEB-RELEASE-02`) | Chỉ về `.sce-flow` khi `prefers-reduced-motion` |
| Đà Nẵng SC04 | `SignatureNatureLandscapes` | WebGL/Canvas2D + Parallax | Canvas2D | Canvas2D | Canvas2D + `blur(6px)` | Giảm blur 18 lớp GPU nặng |
| Đà Nẵng SC05–06 | `Attractions` / `Culinary` | Pinned spotlight + callouts | Full | Full | Full flex vertical | Đã sửa overlap mobile `Culinary` |
| Phú Quốc SC01 | `PhuQuocLivingIslandScene` | Continuous single-island zoom | Full | Full | Full + safe-area cue | Đã nâng scroll cue trên `390×844` |
| Phú Quốc SC02 | `SignatureIslandPostcards` | Layered interactive postcards | Full | Full | Full compact stack | Hoạt động xuyên suốt timeline |
| Phú Quốc SC03 | `SignatureClimateExplorer` | 3-scene tropical + wave mask | Full | Full | Full 1-col (đã sửa) | Tái sử dụng foundation chung Đà Nẵng |
| Phú Quốc SC04 | `PhuQuocIntoTheBlueScene` | 6-phase underwater Canvas2D | Full 30fps | Full | Full 24fps + high contrast eyebrow | 0 phụ thuộc WebGL |
| Phú Quốc SC05 | `LivingIslandMap` + 6 Worlds | Pinned map + 6 worlds + Hon Thom 12 scenes | Full | Full | Full (`#hon-thom` 12 scenes verified) | Đã sửa overlap nút thoát & dock đáy |

---

## 5. Danh sách hiệu ứng chuyển thể cho Mobile

- **`AirplanePortalScene`:** giữ nguyên đầy đủ hành trình mở cửa sổ máy bay (`+=420%` pin), chuyển hình học vòng oval sang `min(250px, 72vw)` đồng tâm `50% 48%`.
- **`SignatureCulinaryJourney`:** chuyển slide món ăn từ lưới 2 cột sang `flex-direction: column` có cuộn nội bộ + strip thumbnail neo đáy.
- **`LivingIslandMap`:** dùng header xếp dọc + nút thoát `position: static` + bản đồ cảm ứng zoomable + dock cuộn ngang né `↑` & Mascot.
- **`HonThomWorld` V2 (`390×844`):** đã xác minh trực quan S01 (`HÒN THƠM`), S02 (bản đồ tương tác), S04 (Exotica), S05 (đường ray tàu lượn SVG + `Bỏ qua chuyển động mạnh ↓`).
- **`SignatureClimateExplorer`:** giữ đầy đủ timeline 12 tháng & accordion 1 cột (`362px`) ở chế độ `.sce-stage` trên mobile (từ `WEB-RELEASE-02`).

---

## 6. Danh sách thay đổi giao diện (Tóm tắt)

1. [AirplanePortalScene.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.css)
2. [DestinationHeader.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css)
3. [LivingIslandMap.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/LivingIslandMap.css)
4. [SignatureCulinaryJourney.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.css)
5. [PhuQuocLivingIslandScene.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.css)
6. [PhuQuocIntoTheBlueScene.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.css)
7. [SignatureNatureLandscapes.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.css)
8. [PrivateTourPricingPanel.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/commerce/product-detail/private-tour/PrivateTourPricingPanel.jsx) & [Honeymoon.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/commerce/product-detail/Honeymoon.jsx) (gỡ badge phân loại trong card đặt/tính giá theo yêu cầu Owner)

---

## 7. Kết quả Performance Before / After (Lab Chromium Emulation)

| Profile / Tuyến | FCP Before → After | CLS | Heap Before → After | TBT / Long Tasks | Ghi chú |
|---|---|---|---|---|---|
| Desktop Normal · Đà Nẵng | `36–40ms` → **`40ms`** | **`0`** | — → **`5.70 MB`** | `0ms / 0` | `PASS` |
| Desktop Normal · Phú Quốc | `36ms` → **`40ms`** | **`0`** | `9.47` → **`6.77 MB`** | `0ms / 0` | Giảm **28.5%** heap |
| Desktop CPU 4× · Đà Nẵng | `220ms` → **`228ms`** | **`0`** | `6.12` → **`6.43 MB`** | `0ms / 0` | `PASS` |
| Desktop CPU 4× · Phú Quốc | `220ms` → **`124ms`** | **`0`** | `8.18` → **`10.51 MB`** | `0ms / 0` | `FCP` nhanh hơn 43% |
| Mobile Fast 4G + CPU 4× · Đà Nẵng | `776ms` → **`768ms`** | **`0`** | `4.35` → **`4.01 MB`** | `0ms / 0` | `PASS` |
| Mobile Fast 4G + CPU 4× · Phú Quốc | `788ms` → **`844ms`** | **`0`** | `4.36` → **`4.47 MB`** | `0ms / 0` | `PASS` |
| Mobile Slow 4G + CPU 6× · Đà Nẵng | **`2292ms`** (Before) | **`0`** | `3.61 MB` | `0ms / 0` | Chunk vẫn đang hydrate ở 2.6s |
| Mobile Slow 4G + CPU 6× · Phú Quốc | **`2288ms`** (Before) | **`0`** | `3.87 MB` | `0ms / 0` | Chunk vẫn đang hydrate ở 2.6s |

**Độ ổn định 5 vòng liên tiếp** (`Home → Đà Nẵng → Phú Quốc → #hon-thom → Phú Quốc Itinerary × 5`):
- Before: `19.31 → 22.05 → 20.30 → 29.67 → 19.39 MB`, `pins: 0`, `errors: []`.
- After: `21.89 → 30.86 → 19.73 → 20.73 → 10.61 MB`, `pins: 0`, `errors: []`.

*(Lưu ý trung thực: đây là số liệu lab local proxy, không phải dữ liệu người dùng thực tế / RUM.)*

---

## 8. Ma trận 17 Viewport × KO/VI

- **5 tuyến (`/` · `/destinations/da-nang` · `/destinations/phu-quoc` · `/destinations/da-nang/itinerary` · `/destinations/phu-quoc/itinerary`) × 17 viewport (`2560×1440` → `320×568`) × 2 ngôn ngữ (`VI`, `KO`) = `170` tổ hợp:**
  - Before: **`0` overflow / `0` broken images** (phát hiện 6 lỗi thị giác khi duyệt ảnh thực tế).
  - After (`VI` 17 VPs × Đà Nẵng & Phú Quốc + `320×568` & `390×844` `KO`/`VI`): **`matrixIssues: []`**, **`header320.toggleClipped: false`** trên cả 3 tuyến (`toggleRight: 314px <= 320px`).

---

## 9. Bộ ảnh Before / After bên ngoài repository

Lưu ngoài repo tại: `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\wr03_evidence\`
- `before/`: ảnh `320×568`, `390×844` KO/VI, `768×1024`, `1024×1366`, `1920×1080`, `2560×1440`, mobile scenes Đà Nẵng/Phú Quốc/Hòn Thơm + `before-report.json`.
- `after/`: `dn-320x568-after.png`, `pq-320x568-after.png`, `pq_it-320x568-after.png`, `dn-ko-390x844-after.png`, `pq-ko-390x844-after.png`, `pq-mob-island-wonders-390-after.png`, `pq-mob-into-the-blue-390-after.png`, `dn-mob-culinary-390-after.png`, `dn-mob-cul-flavors-390-after.png`, `dn-1920x1080-after.png`, `pq-1920x1080-after.png` + `after-report.json`.
- Đã dọn toàn bộ script chạy thử tạm (`*.js`) bên trong thư mục evidence.

---

## 10. Các vấn đề còn tồn tại & Quyết định chờ Owner

- `P2` **Xung đột `LanguageSelector.jsx` dòng 188:** vẫn hiển thị nút `KRW` / `VND` (từ commit `5073a26` đang chạy trên `origin/main` & Production) trái với yêu cầu `WEB-GLOBAL — UNIFIED LANGUAGE & AUTOMATIC CURRENCY`. Chưa tự revert để tránh phá thay đổi hệ thống.
- `P2` **Desktop/Mobile `Zizi` mascot & `Travel Tip` bubbles:** trên màn hình `320×568` & `390×844`, bong bóng hỗ trợ `"Bạn cần hỗ trợ chuyến đi?"` / `"여행에 도움이 필요하신가요?"` có thể tạm che nhẹ dock đáy lúc tự hiện trước khi thu gọn.
- `P3` **Cảnh báo build có sẵn:** `vendor-three` `518.56 kB` (`gzip 129.14 kB`) & `my-trip/store.js` mixed static/dynamic import.
- `P3` **`/destinations/da-nang/itinerary` ô `05 Vé & Voucher`** chưa có ảnh bìa (do chưa có sản phẩm công khai trong nhóm này).

---

## 11. Các trường hợp chưa thể kiểm thử (`NOT TESTED`)

- Thiết bị vật lý iOS Safari (notch/Dynamic Island thật) và Android Chrome tầm thấp thật.
- Lưu lượng/RUM thực tế ngoài mạng production.
- Phiên Admin online (`P0-01`/`P1-12`) và luồng gửi lead/thanh toán thật.

---

## 12. Kết quả Unit Test, Lint & Dual Production Build

- **Web Unit Tests (30 files):** **`200/200 PASS`** (`582ms`).
- **`npm --prefix apps/web run test:perf`:** **`42/42 PASS`** (`358ms`).
- **Dual Production Builds `@superez/web`:** `VITE_MARKETPLACE_ENABLED=false` (**`PASS`**, `5.53s`) & `VITE_MARKETPLACE_ENABLED=true` (**`PASS`**, `5.54s`).
- **ESLint:** đã đạt `0` lỗi trên các file JSX đã sửa (`PrivateTourPricingPanel.jsx`, `Honeymoon.jsx`).

---

## 13. SHA-256 Release Manifest (Các file cập nhật trong `WEB-RELEASE-03` & gỡ badge card giá)

```text
1074e250a1cb539fab791e455ee36e1fb78a5ea01dad41a8ff7749bb1a474b16  apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.css
62926b58daa50da8cc84d02d278386901921e10c853a8a623000f82e079c7b49  apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css
9d9b141f5435bdd2b08ecfb061d18a62228aca414d47fcc7b2e11b60fae061d9  apps/web/src/features/destinations/components/PhuQuoc/LivingIslandMap.css
e6f2b03efb3bb7e2a2b5a0cdff15893c61071951ce09dda3eb022ae5428918ad  apps/web/src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.css
f0598230b9eccd897f755b5483203e0a4fa72a9cbc44a0b31b8382d220cd3c0d  apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.css
12e0667296218239c672b0127956fce71b12098c2cd0dab43fb868e91f64e8e6  apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.css
12cc979d549487abb21c4125bc758de2c4d1249bc8e703e0d10695f5edf341bf  apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.css
8b0e560ed8500063f013a8cb83b93592ca5c50d0243a1f58f4ba351110937c19  apps/web/src/features/commerce/product-detail/private-tour/PrivateTourPricingPanel.jsx
998f3b56bafa3909f6e4b1285b1dbf9f033f35507bf6bbbec527e3667d166551  apps/web/src/features/commerce/product-detail/Honeymoon.jsx
```

*(Các tệp lõi `WEB-RELEASE-02` giữ nguyên hash như đã ghi trong `WEB-RELEASE-02_DANANG-PHUQUOC_FINAL-QA.md`.)*

---

## 14. URL Localhost nghiệm thu cho Product Owner

- Homepage: `https://localhost:3443/`
- Đà Nẵng Discovery: `https://localhost:3443/destinations/da-nang`
- Phú Quốc Discovery: `https://localhost:3443/destinations/phu-quoc`
- Hòn Thơm V2 (12 scenes): `https://localhost:3443/destinations/phu-quoc#hon-thom`
- Khám phá dịch vụ Đà Nẵng / Phú Quốc: `https://localhost:3443/destinations/da-nang/itinerary` · `https://localhost:3443/destinations/phu-quoc/itinerary`
- PDP mẫu (đã gỡ badge trong card đặt/tính giá): `https://localhost:3443/marketplace/products/super-ez-tour-phu-quoc-private-premium-4d3n`
