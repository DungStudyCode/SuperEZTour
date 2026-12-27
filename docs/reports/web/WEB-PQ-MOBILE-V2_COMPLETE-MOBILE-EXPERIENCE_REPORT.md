# WEB-PQ-MOBILE-V2 — Complete Mobile Experience Report (Phú Quốc)

- **Trạng thái:** **`WEB_PQ_MOBILE_V2_DEPLOYED_READY_FOR_OWNER_REVIEW`** (cập nhật SHA & release live ngay sau deploy)
- **Phạm vi:** `/destinations/phu-quoc` (SC01–SC07, SC05 Island Universe Map, **6 khu vực bao gồm Hòn Thơm V2 — 12 scenes**), kiểm tra hồi quy `/destinations/phu-quoc/itinerary` và `/destinations/phu-quoc/blog`.
- **Bảo vệ phạm vi:** Giữ nguyên **100% Desktop (`1280–2560px`), Tablet (`768–1024px`), Đà Nẵng (giữ nguyên `ce2ddd3`), Hà Nội, Homepage, Admin, API, DB và media gốc**. Không đụng vào file đang sửa dở của agent khác trong working tree.

---

## 1. Kết quả Audit Production trước khi sửa (`https://superez.site/destinations/phu-quoc`, `390×844` KO)

| Khu vực | Phát hiện thực tế (Before) | Mức độ |
|---|---|---|
| **Global** | 3 lớp nổi chồng chéo (`FloatingActions` + `↑` + bong bóng chat) che prompt SC01, mô tả postcard SC02, CTA SC04, nút dịch vụ SC05, card SC06 và **nhân đôi mascot Zizi / cắt `이용약관` ở SC07** | **P0** |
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
6. **SC07 (`SharedSignatureBrandEnding.css`):** Giữ đúng **1 mascot Zizi chính thức duy nhất**, căn giữa footer 2 dòng gọn gàng (`footerOverflow: false`), không còn dock hay mascot trùng.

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
