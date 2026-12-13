# WEB-UX-13 V3 — SCREEN 05: SIGNATURE ATTRACTIONS EXPLORER (PA3)

- **Trạng thái:** `WEB-UX-13_V3_READY_FOR_OWNER_UI_UX_REVIEW`
- **Ngày hoàn tất:** 2026-12-13
- **Route Demo Localhost:** `https://localhost:3443/destinations/da-nang#attractions`
- **Phạm vi triển khai:** Thay thế hoàn toàn kiến trúc PA4 cũ (Cable Car 3D / 4-Scene) bằng **PA3 — Cinematic Spotlight & Destination Collection** gồm **Scene 01 — Iconic Destinations**, **Scene 02 — Explore All**, **Shared Immersive Quick View + Lightbox**, và **Dock Navigation V2 (2 Scene + Bỏ qua)**. Chỉ tác động Screen 05; bảo toàn Screen 01–04 (`#nature`), Screen 06 (`#culinary`), Hà Nội, Itinerary/Commerce và Backend/API/Database. Không deploy Production.

---

## 1. Dọn Bỏ Phương Án Cũ & Kiến Trúc PA3 Mới

### 1.1. Thành phần PA4 cũ đã gỡ bỏ
- Xóa khỏi render tree và source code 4 tệp độc quyền của PA4 cũ:
  - `BaNaCableCarCanvas.jsx` (Three.js Cable Car 3D — giữ nguyên dependency `three` dùng chung toàn repo).
  - `baNaAmbientSound.js`.
  - `GoldenBridgeScene.jsx`.
  - `BaNaFilmstripScene.jsx`.
- Bảo toàn toàn bộ 14 ảnh WebP Bà Nà Hills thực tế có giá trị tái sử dụng trong `da-nang.media.js`.
- Cập nhật lộ trình Screen 05 PA3 trong `docs/ROADMAP.md`.

### 1.2. Kiến trúc nguồn dữ liệu & Component PA3 mới (tái sử dụng cho 10 điểm đến)
- `apps/web/src/features/destinations/data/attractions/da-nang.attractions.js`:
  - `ATTRACTION_CATEGORIES` (6 danh mục: `Tất cả`, `Điểm đến biểu tượng`, `Văn hóa & Tâm linh`, `Vui chơi & Giải trí`, `Trải nghiệm địa phương`, `Khám phá lân cận`).
  - `DA_NANG_ATTRACTIONS_COLLECTION` (19 bản ghi có cấu trúc thống nhất: **17 địa điểm `published`** và **2 địa điểm `pending_media`** fail-closed). Đã loại bỏ hoàn toàn `Cố đô Huế` và `Lăng Cô` khỏi danh sách Đà Nẵng (giữ nguyên toàn bộ media & dữ liệu Destination Huế), giữ Hội An, Mỹ Sơn, Cù Lao Chàm, Rừng dừa Bảy Mẫu và VinWonders Nam Hội An trong nhóm `Khám phá lân cận`. Phân tách rõ `Cầu Vàng` (`parentAttractionId: 'ba-na-hills'`) thuộc quần thể `Bà Nà Hills`.
- `apps/web/src/features/destinations/components/IconicAttractions/AttractionSpotlightScene.jsx`:
  - **Scene 01 — Iconic Destinations:** 6 địa danh nổi bật theo thứ tự (`Bà Nà Hills & Cầu Vàng` → `Chùa Linh Ứng Sơn Trà` → `Cầu Rồng` → `Ngũ Hành Sơn` → `Phố cổ Hội An` → `Mikazuki Water Park`).
  - Hiệu ứng riêng tôn trọng kiến trúc/môi trường cho từng địa danh: mây trôi & camera dolly (Bà Nà Hills), architectural mask reveal & nắng núi (Chùa Linh Ứng), animated SVG line tracing bám sát kết cấu cầu thật kết hợp phản chiếu sông Hàn (Cầu Rồng), tia sáng xiên qua khe đá (Ngũ Hành Sơn), đèn lồng phát sáng tuần tự đúng vị trí dải đèn & ánh sông Hoài (Phố cổ Hội An), chuyển động mặt nước, ánh sáng khúc xạ (caustics) và water splash tự nhiên (Mikazuki Water Park). Không phủ tối toàn ảnh, không watermark chữ khổng lồ.
  - Dải 6 thumbnail ngang phía dưới với viền Champagne Gold, mở rộng thumbnail active, progress bar 60fps, click nhảy trực tiếp không nhấp nháy địa danh trung gian, cuộn tiếp mượt từ đúng điểm vừa chọn, Mobile vuốt ngang tự căn giữa.
- `apps/web/src/features/destinations/components/IconicAttractions/AttractionCollectionScene.jsx`:
  - **Scene 02 — Explore All:** Bố cục tạp chí bất đối xứng 12 cột (`panorama`, `wide`, `tall`, `standard`) trên nền Warm Ivory (`#F7F5EF`), cuộn tự nhiên không pin dài.
  - 6 bộ lọc danh mục kèm Signature SVG Icons (`IconicAttractionIcons.jsx`), chuyển đổi GSAP stagger mượt (không reload, không nhảy scroll). Mặc định hiển thị 9 mục ở `Tất cả` + nút `Xem thêm địa điểm` / `Thu gọn`.
- `apps/web/src/features/destinations/components/IconicAttractions/AttractionQuickViewModal.jsx`:
  - Dùng chung cho cả Scene 01 và Scene 02: shared-element entrance, dừng Lenis + khóa cuộn nền, khôi phục chính xác `scrollY` (`drift: 0px`), giữ nguyên danh mục, trạng thái `Xem thêm`, và giữ mở khi đổi ngôn ngữ KO/VI.
  - Đủ Hero media, nhãn khu vực/danh mục, banner liên kết quần thể cho `Cầu Vàng`, câu chuyện biên tập, điểm nổi bật, trải nghiệm nhiều chương (7 chương cho Bà Nà Hills, 6 cho Hội An, v.v.), bộ ảnh + Lightbox toàn màn hình (zoom 2×, Prev/Next, swipe, phím mũi tên & `Escape`), và địa danh liên quan có thể click chuyển trực tiếp. Tuyệt đối không có giá bán, đặt vé, giỏ hàng hay Trip Builder.
- `apps/web/src/features/destinations/components/IconicAttractions/SignatureIconicAttractions.jsx` (+ `.css`) & `CinematicNavigationDock.jsx` (+ `.css`):
  - Tích hợp Master GSAP ScrollTrigger (`refreshPriority: -4`, Desktop `540vh` / Tablet `390vh` cho Scene 01, Natural Scroll cho Scene 02), tái sử dụng `CinematicNavigationDock` (`variant="attractions-v3"`, hỗ trợ linh hoạt `--cnd-item-count: 2` cho `Điểm nổi bật`, `Tất cả địa điểm` và `Bỏ qua` tới `#culinary` mà không ảnh hưởng Dock 3 mục của Screen 04). Tự ẩn Dock khi Quick View mở.

---

## 2. Quản Trị Media (WEB-ASSET-01) & Danh Sách Chờ Tư Liệu (`pending_media`)

- Bổ sung **21 ảnh WebP xác thực CC0 / CC BY 4.0 / CC BY-SA 4.0** cùng **2 ảnh biên tập AI-assisted visualization** cho **Mikazuki Water Park 365** (`da-nang-attraction-mikazuki-waterpark.webp`, `da-nang-attraction-mikazuki-onsen.webp`, gắn cờ `aiArtwork: true` trong `da-nang.media.js`, sẵn sàng thay 1-đổi-1 bằng ảnh chính chủ khi có), lưu phẳng 100% tại `apps/web/public/assets/destinations/da-nang/`. Giữ nguyên toàn bộ media Huế (`da-nang-heritage-hue-citadel.webp`, `da-nang-attraction-hue-palace.webp`, `apps/web/public/assets/home/hero/hue.webp`).
- **17/19 địa điểm đã công khai (`published`)**; **2/19 địa điểm giữ `pending_media` (fail-closed)** chờ ảnh đúng địa danh:

| ID | Tên địa điểm (VI / KO) | Nhóm | Yêu cầu tư liệu cần bổ sung |
|---|---|---|---|
| `non-nuoc-stone-village` | Làng đá mỹ nghệ Non Nước · 논누옥 석공예 마을 | `local-life`, `culture-spiritual` | Ảnh thực tế xưởng điêu khắc & nghệ nhân làng đá Non Nước (Ngũ Hành Sơn), tỷ lệ `16:10` hoặc `16:9` (`>= 1600px`) |
| `son-tra-night-market` | Chợ đêm Sơn Trà · 선짜 야시장 | `local-life` | Ảnh rộng buổi tối cổng đèn lồng và gian hàng Chợ đêm Sơn Trà (gần Cầu Rồng), tỷ lệ `16:10` (`>= 1600px`) |

---

## 3. Kết Quả Kiểm Thử Thực Tế

- **Chrome trực tiếp (`https://localhost:3443/destinations/da-nang#attractions`):**
  - **0 `<canvas>` legacy PA4**, **0 lỗi trang (`pageErrors`)**, **0 ảnh 404 (`failedAssets`)**, **0 nội dung thương mại** (`₩`, `VND`, `USD`, đặt vé, giỏ hàng, Trip Builder).
  - **Scene 01:** 6/6 ảnh Spotlight tải đầy đủ (`naturalWidth: 1344–1920px`), Dragon Bridge SVG path hoạt động đúng, click nhảy trực tiếp sang `Cầu Rồng` / `Ngũ Hành Sơn` rồi cuộn tiếp sang `Hội An` và cuộn ngược về `Ngũ Hành Sơn` chính xác (không nhấp nháy, không reset về Bà Nà Hills).
  - **Scope Correction (Huế/Lăng Cô → Mikazuki + Khám phá lân cận):** Xác minh trên Chrome KO & VI có `0` xuất hiện `Cố đô Huế`/`Lăng Cô`/`Khám phá miền Trung`, Spotlight 06 hiển thị `Mikazuki Water Park` kèm đủ 3 lớp hiệu ứng nước/khúc xạ/water splash, Quick View Mikazuki mở đủ 5 trải nghiệm & 2 ảnh (`drift: 0px`), bộ lọc `Khám phá lân cận` (`nearby`) trả đủ 5 địa điểm (`Hội An`, `VinWonders Nam Hội An`, `Rừng dừa Bảy Mẫu`, `Mỹ Sơn`, `Cù Lao Chàm`, tổng `17` mục), bảo toàn 100% file media Huế, sửa lỗi `sectionTriggerRef` (`refreshPriority: -6`) và `CinematicNavigationDock` giữ `data-visible` khi đổi KO/VI, đồng bộ font `'Playfair Display', 'Noto Serif KR'` chuẩn dấu tiếng Việt.
  - **Shared Quick View + Lightbox:** Kiểm thử mở từ cả Scene 01 (`ba-na-hills`: 7 chương, 7 ảnh gallery, Dock tự ẩn, Lightbox mở & zoom 2×, `Escape` đóng theo lớp) và Scene 02 (`golden-bridge`: hiện banner liên kết Bà Nà Hills); đóng Quick View khôi phục chính xác vị trí cuộn (`scrollDriftPx: 0`) và giữ nguyên trạng thái `Xem thêm`.
  - **Responsive 6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** `overflowX: 0` trên toàn bộ 6 viewport; kiểm tra trực quan xác nhận khoảng cách an toàn giữa Copy, dải 6 Thumbnail, Bottom Dock V2 và Mascot (`+20px` đến `+28px`).
  - **Regression:** `/destinations/da-nang/itinerary` và Screen 01–04 hoạt động ổn định.
- **Unit tests & Production Build:**
  - `node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js apps/web/src/features/destinations/data/destinationRoutes.test.js`: **7/7 PASS**.
  - `npm --workspace @superez/web run build`: **PASS** (`6.82s`, lazy chunk `SignatureIconicAttractions` `95.15 kB / 29.47 kB gzip`, CSS `28.00 kB / 6.24 kB gzip`).
  - Đã dọn sạch toàn bộ script & screenshot kiểm thử tạm trong thư mục scratch ngoài repository.
