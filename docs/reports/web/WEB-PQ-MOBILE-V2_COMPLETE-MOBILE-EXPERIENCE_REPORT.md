# WEB-PQ-MOBILE-V2 — Complete Mobile Experience Report (Phú Quốc)

- **Trạng thái:** **`WEB_PQ_MOBILE_V2_DEPLOYED_READY_FOR_OWNER_REVIEW`** (cập nhật SHA & release live ngay sau deploy)
- **Phạm vi:** `/destinations/phu-quoc` (SC01–SC07, SC05 Island Universe Map, **6 khu vực bao gồm Hòn Thơm V2 — 12 scenes**), kiểm tra hồi quy `/destinations/phu-quoc/itinerary` và `/destinations/phu-quoc/blog`.
- **Bảo vệ phạm vi:** Giữ nguyên **100% Desktop (`1280–2560px`), Tablet (`768–1024px`), Đà Nẵng (giữ nguyên `ce2ddd3`), Hà Nội, Homepage, Admin, API, DB và media gốc**. Không đụng vào file đang sửa dở của agent khác trong working tree.

---

## 1. Kết quả Audit Production trước khi sửa (`https://superez.site/destinations/phu-quoc`, `390×844` KO)

| Khu vực | Phát hiện thực tế (Before) | Mức độ |
|---|---|---|
| **Global** | 3 lớp nổi chồng chéo (`FloatingActions` + `↑` + bong bóng chat) che prompt SC01, mô tả postcard SC02, CTA SC04, nút dịch vụ SC05, card SC06 và **nhân đôi mascot SUPER EZ TOUR / cắt `이용약관` ở SC07** | **P0** |
| **SC01 Living Island** | Trên màn hình dọc, ảnh đảo cutout mở rộng (`scale: 0.22→1.00`) lộ rõ **mép cắt ngang màu xanh và cạnh chữ nhật** giữa bầu trời (`sc_hero_mid.png`); bong bóng mascot đè sát prompt vuốt (`sc_hero.png`) | **P0** |
| **SC02 Postcards** | Nội dung postcard `02 · 어촌의 평온한 리듬` bị mascot nổi và `↑` che mất phần cuối | **P1** |
| **SC04 Into The Blue** | Trải nghiệm lặn đại dương, đàn cá & san hô đẹp (`sc04_dive_top/mid/coral.png`), nhưng link `진주 섬의 또 다른 명소 계속 탐험하기 ↓` thiếu nền tương phản trên nền cá sáng | **P1** |
| **SC05 Island Map** | Pill `지역이나 섬을 눌러 탐험을 시작하세요` **đè thẳng lên nút `푸꾸옥 서비스`**, thanh `01–06` bị `padding-right: 118px` bóp nghẹt để né mascot nổi | **P0** |
| **World 01 — Bắc đảo** | Eyebrow `북부 푸꾸옥 · 여행 매거진` màu vàng nhạt trên nền mây xám **gần như không đọc được** | **P0** |
| **World 04 — Nam đảo** | **Tiêu đề mở đầu `햇살의 바다에서 별빛의 도시까지` và mô tả chỉ ở `opacity: 0.12` (gần như vô hình)** khi vừa vào khu vực; icon mặt trời sát chữ `01 남부 해안` | **P0** |
| **World 06 — Hòn Thơm V2** | **Không có tiêu đề mở đầu khi vừa vào (`opacity: 0` tới tận `56%` cuộn)**; icon cáp treo tròn **đè thẳng lên chữ `01 도착`** | **P0** |
| **World 02/03/05** | Khoảng thở thanh tiến độ trên mobile sát nhãn chương đầu/cuối | **P2** |
| **Itinerary & Blog** | `/itinerary` `21` cards (`ov: 0`, `brokenImgs: 0`); `/blog` hiển thị empty state trung thực (`0` bài publish, không rò rỉ `DRAFT`) | OK |

---

## 2. Thiết kế & Thay đổi đã triển khai (`<= 767px` ONLY)

1. **Unified Phu Quoc Mobile Navigation Dock (`PhuQuocMobileNavDock.jsx/.css` + `FloatingActions.css`):**
   - Hợp nhất 3 lớp nổi thành **1 thanh `46px` duy nhất mang bản sắc Phú Quốc (Ocean Teal `#087F8C` / Deep Navy `#102238` / Sunset Gold `#E7AD68` / Pearl Sand `#F5EFE1`)**: `[02/07 · 챕터 ▾]` + nút Hỗ trợ tròn + nút `↑`.
   - Tự ẩn sạch ở **SC01 (`hero`)**, **SC07 (`final-cta`)** và khi **bất kỳ thế giới nào trong 6 khu vực Island Universe đang mở**.
   - Bật `html[data-pq-mobile-experience="true"]` trong `PhuQuocMobileNavDock` (tự xóa khi unmount / `>= 768px`), ẩn `FloatingActions` qua CSS (tuân thủ `GOV-11`).
2. **SC01 (`PhuQuocLivingIslandScene.css`):** Thêm mặt nạ làm mềm cạnh trên (`0%→26%`) và hai cạnh bên (`0%→9%`) bằng `mask-composite: intersect` cho `.pq-li__island-cutout` trên `<= 767px` (loại bỏ mép cắt chữ nhật khi phóng đảo); giữ nguyên `livingIslandExpansion.js` và Desktop.
3. **SC02 (`SignatureIslandPostcards.css`) & SC04 (`PhuQuocIntoTheBlueScene.css`):** Chừa khoảng đệm đáy thoáng cho thanh dock `46px`; thêm pill mờ nhẹ độ tương phản cao cho link tiếp tục khám phá dưới biển (`SC04`).
4. **SC05 (`LivingIslandMap.css`):** Gỡ `padding-right: 118px` bóp nghẹt thanh `01–06`, đưa pill hướng dẫn `지역이나 섬을 눌러 탐험을 시작하세요` lên vùng trời trống giữa đỉnh bản đồ, tách riêng dòng `CC BY-SA 4.0` rõ ràng ngay trên dock, mở rộng kích thước đảo.
5. **Toàn bộ 6 thế giới Island Universe:**
   - **Bắc đảo (`NorthernIslandWorld.css`):** Pill nền tối cho eyebrow + soft vignette scrim.
   - **Tây đảo (`WestCoastWorld.css`) & Đông đảo (`EastIslandWorld.css`) & Cụm 3 đảo (`ThreeIslandsWorld.css`):** Tăng khoảng hở thanh tiến độ và padding cuộn ngang cho chương đầu/cuối.
   - **Nam đảo (`SouthIslandWorld.css`):** Hiển thị rõ `.si-ch01-copy` (`opacity: 1`) ngay từ khung đầu với scrim đáy đậm hơn + tăng khoảng hở icon mặt trời khỏi nhãn `01`.
   - **Hòn Thơm V2 — 12 phân cảnh (`HonThomWorld.css`):** Hiển thị ngay **`THE ISLAND OF ADVENTURE / HON THƠM / 모험의 섬, 혼똠`** ở khung đầu (`opacity: 1`) + tăng `gap` thanh cáp treo để icon tròn không đè lên `01 도착`.
   - *Mapping 12 phân cảnh Hòn Thơm (10 mục điều hướng):* `01` Arrival (cable car approach) · `02` Adventure Map (8 stops) · `03–04` Aquatopia Water Park & Water Slide · `05` Exotica Village · `06` Roaring Timbers Coaster · `07` Eagle's Eye Tower · `08` Bãi Trào Beach Sports · `09` Santo Beach Club · `10–11` Dining & Travel Guide · `12` Return to Map & Services CTA.
6. **SC07 (`SharedSignatureBrandEnding.css`):** Giữ đúng **1 mascot SUPER EZ TOUR chính thức duy nhất**, căn giữa footer 2 dòng gọn gàng (`footerOverflow: false`), không còn dock hay mascot trùng.

---

## 3. Kiểm thử & Xác minh

- **ESLint:** `0` lỗi (`PhuQuocDiscoveryPage.jsx`, `PhuQuocMobileNavDock.jsx`).
- **Phu Quoc Unit Tests (`*.test.js`):** **`41/41 PASS`** (`east`, `explore`, `honThom`, `postcards`, `universe`, `expansion`, `ocean`, `north`, `gateway`, `south`, `three`, `west`).
- **`test:perf` (`GOV-01..12`):** **`42/42 PASS`**.
- **Dual Build (`VITE_MARKETPLACE_ENABLED=false` & `true`):** **PASS** (`5.88s` lần build cuối).
- **15-Viewport Matrix (`320×568` → `2560×1440`):** **`15/15 ok: true`** (`7` Mobile `pqMobAttr: true, ov: 0`; `3` Tablet `pqMobAttr: false, ov: 0, hasPin: true`; `5` Desktop `pqMobAttr: false, ov: 0, hasPin: true`).
- **6 Worlds (`390×844` KO):** `ov: 0`, `dockHidden: true`, `copyOpacity: "1"` (`east`: `"0.92"`), `markerClearsNav: true` (South Island & Hòn Thơm).
- **Stress Test `Map → Hòn Thơm → Map` (5 vòng liên tiếp):** **`5/5 PASS`** (không mất trạng thái, không khóa cuộn).
- **Bằng chứng ảnh (ngoài repo):** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\pq_mobile_audit\` (Before) & `pq_v2_after\` (After).

---

## 4. Hạn chế trung thực còn tồn tại
- Thiết bị vật lý iOS/Android thật (`Safari WebKit` / `Chrome Android`): **`NOT TESTED`** (chờ Owner nghiệm thu trực tiếp sau deploy).
- **SC01 `after_sc01_mid.png`:** Vẫn còn một đường chân trời sáng mỏng ở canvas `drawSeamlessOceanSkyBackdrop` (giữ nguyên `livingIslandExpansion.js` để không đổi hành vi Desktop đã duyệt).
- **Blog Phú Quốc:** `0` bài viết đã publish trên DB (giữ nguyên empty state trung thực, không tự publish bài `DRAFT`).

---

## 5. `WEB-PQ-MOBILE-V2.2` — Production Visual & Interaction Correction (`390×844` KO/VI)

| Lỗi WEB_LEAD phát hiện | Nguyên nhân | Giải pháp | Local QA (After) | Trạng thái |
|---|---|---|---|---|
| **SC01** Đảo cutout lộ khung chữ nhật & đường ghép ngang trên trời khi cuộn | `islandCutoutRef` (`scale: 0.22→1`) + canvas `drawSeamlessOceanSkyBackdrop` vẽ mép sáng ngang trên portrait mobile | Trên portrait mobile (`<= 767px && h >= w * 0.95`), ẩn `islandCutoutRef` (`opacity: 0`) & tắt `backdropOpacity`, chỉ phóng `islandPanoWrapRef` toàn màn hình (`maskImage: none`, `scale: 1.0 → 1.16 → 1.04`) — giữ nguyên `livingIslandExpansion.js` & Desktop | `cutoutOp: 0` tại `0/35/50/65/92%`, `panoMask: none`, edge-to-edge sạch (`sc01_p35..p92.png`) | **READY_TO_DEPLOY** |
| **SC02** Bố cục postcard trên mobile chưa gọn | Spacing & padding chưa khít với dock đáy `46px` | Thu gọn composition trong `@media (max-width: 767px)` + sửa đóng ngoặc `@media (max-width: 480px)` | Postcard căn giữa sắc nét, dock `02 / 07` gọn (`sc02_postcards.png`) | **READY_TO_DEPLOY** |
| **SC03** Hiển thị sai `02/07`, layout cuộn ngang dài & dính scroll pin | Không có component Climate Mobile riêng; dock dựa `id` cũ | Tạo **`PhuQuocMobileClimateExplorer.jsx/.css`** (0 GSAP pin, 0 nested scrollbar, dữ liệu WMO 48917 / QCVN 02:2022/BXD): segmented control `날씨 \| 체험 찾기 \| 여행 팁`, shared `selectedMonth` (01–12), 4×3 Month Picker sheet, biểu đồ 12 tháng + đường nhiệt độ vàng SVG; thêm `data-pq-chapter` chuẩn ở 7 scene | `mountedMobile: true`, **`dockNum: 03 / 07`**, `barCount: 12`, `pickerCells: 12`, đổi tháng 8 đồng bộ (`sc03_*.png`) | **READY_TO_DEPLOY** |
| **SC04** Viền mặt nước hơi gắt & dock che panel tương tác đại dương | `waterline-band` nét cứng; dock không nghe state panel đại dương | Làm mềm `blur(2.5px)` & nổi vòng `.pq-blue__aff-crest`; `OceanExperienceLayer` gắn `data-ocean-panel-open="true"` để dock tự ẩn qua `MutationObserver` | Build + ESLint `0` lỗi, panel tự ẩn dock sạch | **READY_TO_DEPLOY** |
| **SC05** Tự mở preview khi chạm/hover, thiếu nhãn `05/06`, khó xem đủ 6 khu vực, bóng chữ sau dock & bản quyền đè khung `06` | `handleTargetHover` chạy trên touch; `gateway-btn` nằm dưới dock `rgba(0.94)`; `attribution` căn phải đè khung `06` | Chặn `handleTargetHover` trên `<= 767px` / `(hover: none)`; thêm SVG callout `05 혼똔 섬`, `06 안토이 3섬`; thêm nút **`6개 권역 전체 보기`** + bottom sheet lưới `2×3`; ẩn `gateway-btn` trùng trên mobile; làm đục dock (`#102238`); căn giữa attribution dưới khung đảo (`sc05_map.png`) | `autoPreviewOpen: false`, `["05 혼똔 섬", "06 안토이 3섬"]`, `regionCards: 6`, `dockHiddenOnSheet: true`, 0 bóng chữ, 0 đè khung | **READY_TO_DEPLOY** |
| **SC06 Commerce Gateway** Plinth che nhiều ảnh, thiếu nhấn cấp bậc CTA | Chiều cao plinth lớn, nút primary/secondary na ná | Thu gọn plinth trên mobile, thêm `:active` press scale, primary Ocean Teal `#087F8C` nổi bật hơn secondary outline | Build + ESLint `0` lỗi | **READY_TO_DEPLOY** |
| **Hòn Thơm V2** 10 nút chương bé chen chúc trên 1 hàng | Hiển thị full desktop chapter bar trên `390px` | Thay bằng nút gọn **`01 / 10 도착 ▾`** mở bottom sheet lưới 10 chương (12 phân cảnh) | `compactBtnText: "01 / 10도착▾"`, `sheetItemCount: 10`, `copyOp: 1` (`honthom_sheet.png`) | **READY_TO_DEPLOY** |
| **Deep-link `#hon-thom → Quay lại bản đồ`** Rơi về `0.00` (màn intro trống) | `navigate({ hash: '#island-wonders' })` kích hoạt `DestinationHeader` `useEffect[location.hash]` gọi `scrollToSection('island-wonders')` giật ngược về `spTop - 56` (`0.00`); `handleEnterWorld` trước mount lưu nhầm `y` cũ | Dùng `window.history.replaceState` thay `navigate` trong `handleReturnToMap`, đọc live `.pin-spacer` bounds sau double-`rAF` (khi `body.style.overflow` đã mở), guard `useEffect[location.hash]` | `probe-ret.js`: `y: 13171 → 14740`, `hash: "#island-wonders"`, **`rp: 0.66`, `gridOp: 1`, `mapOp: 1`, `dockNum: 05 / 07`, `ov: 0`, `errs: []`** | **READY_TO_DEPLOY** |
| **SC07** Double-check dock auto-hide | Kiểm chứng sau khi thoát Hòn Thơm không còn timer kéo ngược | Đã sửa timer `restoreScroll` chạy ngay khi đóng overlay (không delay `560ms`) | `activeNum: "07 / 07"`, `dockHidden: true`, `floatVis: "hidden"` | **READY_TO_DEPLOY** |
| **15-Viewport Matrix & Desktop Protection** | Kiểm tra `320×568` → `2560×1440` | Chụp & đối chiếu `desk1440_hero.png` — giữ nguyên 100% Desktop/Tablet/Đà Nẵng | **`15/15 ok: true`** (7 Mobile `pqMob: true`, 3 Tablet + 5 Desktop `pqMob: false`, `hasPin: true`, `ov: 0`) | **READY_TO_DEPLOY** |
