# WEB-UX-14 — SCREEN 06: THE TASTE OF DA NANG (CULINARY JOURNEY)

- **Trạng thái:** `WEB-UX-14_READY_FOR_OWNER_UI_UX_REVIEW`
- **Ngày hoàn tất:** 2026-12-13
- **Route Demo Localhost:** `https://localhost:3443/destinations/da-nang#culinary`
- **Phạm vi triển khai:** Chỉ triển khai Screen 06 (`#culinary`) ngay sau Screen 05 (`#attractions`) và trước Screen 07 (`#final-cta`), tái sử dụng 100% dữ liệu ẩm thực hiện có. Bảo toàn Screen 01–05, Navbar, Screen 07 & Footer, các điểm đến khác, Itinerary/Commerce và Backend/API/Database. Không deploy Production.

---

## 1. Dữ Liệu Ẩm Thực Tái Sử Dụng (Single Source of Truth)

Truy xuất nguyên bản từ `apps/web/src/features/destinations/data/da-nang.config.js` và `apps/web/src/locales/destinations/da-nang/vi.json` thông qua adapter trình bày dùng chung `apps/web/src/features/destinations/data/culinary/da-nang.culinary.js` (không tạo bộ dữ liệu độc lập, không xóa món ăn, không bịa thông tin mới):

- **Số lượng món ăn tái sử dụng:** **5/5 món** (bảo toàn trọn vẹn `id`, `chapter`, `name`, `nameKr`, `category`, `categoryLabel`, `slogan`, `desc`, `highlights`, `flavorNotes`, `spot` cho cả KO & VI, cùng tính năng lưu sở thích `useTripBuilder` / `toggleCulinary`):
  1. `mi-quang` — KO: `전통 미꽝 국수` · VI: `Mì Quảng Ếch Niêu Đất Trứ Danh` (`specialty`)
  2. `banh-trang-thit-heo` — KO: `양끝 껍질 수육 라이스페이퍼 쌈` · VI: `Bánh Tráng Cuốn Thịt Heo Hai Đầu Da Đại Lộc` (`specialty`)
  3. `hai-san-tuoi` — KO: `당일 조업 산지 직송 활 해산물 만찬` · VI: `Đại Tiệc Hải Sản Tươi Sống Bên Bờ Biển Mỹ Khê` (`seafood`)
  4. `bun-cha-ca` — KO: `다낭 정통 수제 어묵 쌀국수` · VI: `Bún Chả Cá Đà Nẵng Nước Dùng Thanh Ngọt` (`specialty`)
  5. `banh-xeo-nem-lui` — KO: `반쎄오 & 넴루이` · VI: `Bánh xèo miền Trung & Nem lụi` (`grilled-wraps`, thay thế `la-maison-1888` theo yêu cầu Product Owner; đã xóa 2 tệp ảnh `da-nang-culinary-fine-dining*.webp` sau khi xác minh không còn tham chiếu ở module nào khác)
- **Danh mục:** 4 danh mục (`all`, `specialty`, `seafood`, `grilled-wraps`).

---

## 2. Kiến Trúc 3 Scene, Quick View & Hiệu Ứng Triển Khai

- **Scene 01 — A Feast for the Senses (`CulinaryFeastScene.jsx` · `00–25%`):**
  - Bàn tiệc nhìn từ trên cao điều khiển bằng scroll: camera chuyển mượt từ góc nghiêng 3D (`22deg`) sang góc nhìn overhead (`0deg`), 5 đĩa món ăn lần lượt xuất hiện với bóng đổ đồng bộ cùng họa tiết rau thơm/chén chấm tinh tế.
  - Tiêu đề editorial (`THE TASTE OF DA NANG` + `title` + `subtitle`) reveal mượt sau khi bố cục bàn ăn ổn định; camera zoom vào đĩa `Mì Quảng` để chuyển cảnh vào Scene 02. Có thể click trực tiếp từng đĩa trên bàn tiệc để nhảy tới món tương ứng.
- **Scene 02 — Signature Flavors (`CulinaryFlavorsScene.jsx` · `25–90%`):**
  - Bố cục **60% hình ảnh món ăn / 40% nội dung editorial**, nền & accent color thay đổi đồng bộ theo từng món (`Warm Ivory`, `Herbal Ivory`, `Deep Navy`, `Golden Linen`, `Evening Navy`) mà không phủ tối ảnh món ăn.
  - **Ingredient Discovery theo scroll:** 4 điểm nhấn nguyên liệu (`dish.highlights`) kèm **Animated SVG Leader Lines** lần lượt vẽ quanh đĩa theo tiến độ cuộn, hỗ trợ hover/touch highlight và tự thu hồi trước khi chuyển món kế tiếp.
  - **5 hiệu ứng môi trường riêng biệt cho từng món:**
    - `mi-quang`: `rising-steam` (làn hơi nóng mảnh bốc nhẹ từ tô mì).
    - `banh-trang-thit-heo`: `ingredient-assembly` (ánh sáng rau thơm & chiều sâu lớp cuốn).
    - `hai-san-tuoi`: `macro-texture` (quét sáng than ấm & macro dolly cận cảnh).
    - `bun-cha-ca`: `broth-ripple` (gợn sáng nước dùng vàng thanh lan nhẹ).
    - `banh-xeo-nem-lui`: `crispy-steam-macro` (hơi nóng nhẹ + macro texture reveal lớp vỏ bánh xèo giòn; 4 annotation đo chuẩn xác vào `01. Lớp vỏ bánh xèo giòn`, `02. Nem lụi nướng`, `03. Rau sống và bánh tráng`, `04. Nước chấm`, xuất hiện tuần tự theo scroll với `sequentialFocus`).
  - Dải 5 thumbnail ảnh phía dưới (đồng bộ Scroll + Click, thanh progress 60fps Champagne Gold).
- **Scene 03 — Discover Every Flavor (`CulinaryMagazineScene.jsx` · Natural Scroll):**
  - Tạp chí ẩm thực bất đối xứng 12 cột trên nền Warm Ivory, sử dụng toàn bộ 5 món và 4 bộ lọc gốc kèm Signature SVG Icons (`CulinaryIcons.jsx`), chuyển lọc bằng GSAP stagger mượt, không pin dài, không trình bày kiểu danh mục sản phẩm thương mại.
- **Shared Culinary Quick View + Lightbox (`CulinaryQuickViewModal.jsx`):**
  - Dùng chung cho cả Scene 02 & Scene 03; dừng Lenis và khôi phục chính xác vị trí cuộn (`scrollDriftPx: 0`), giữ nguyên trạng thái khi đổi KO/VI, hỗ trợ gallery, Lightbox zoom 2×, Prev/Next, swipe và `Escape`.
- **Premium Navigation Dock V2 (`CinematicNavigationDock` · `variant="culinary-v1"`):**
  - 3 mục nội bộ (`Bàn tiệc`, `Hương vị`, `Tạp chí ẩm thực`) kèm 3 Signature SVG Icons + `Bỏ qua`, thanh tiến trình 3 segment Champagne Gold, Desktop 16:9 Hover Preview, tự ẩn khi mở Quick View (`refreshPriority: -7 / -8 / -9` sau Screen 05).
- **Typography:** Tuân thủ tuyệt đối chuẩn toàn dự án `var(--font-primary)` (`Times New Roman` + `Noto Serif KR`).

---

## 3. Media Governance (WEB-ASSET-01) & Danh Sách Đề Xuất Nâng Cấp Cho WEB_LEAD

Toàn bộ ảnh ẩm thực được lưu phẳng trong `apps/web/public/assets/destinations/da-nang/` (0 thư mục con riêng) và đăng ký tập trung tại `apps/web/src/features/destinations/data/media/da-nang.media.js`:

| Dish ID | Asset ID trong Registry | Nguồn & Trạng thái hiện tại | Ghi chú cho WEB_LEAD |
|---|---|---|---|
| `mi-quang` | `culinary-mi-quang`, `culinary-mi-quang-detail` | **Ảnh thực tế Đà Nẵng** (`CC BY-SA 4.0`, Christopher Crouzet & Jpatokal trên Wikimedia Commons) | Đạt chuẩn xác thực món ăn; có thể bổ sung thêm ảnh Mì Quảng Ếch niêu đất studio nếu chụp riêng |
| `banh-trang-thit-heo` | `culinary-banh-trang-thit-heo` | **AI-assisted editorial visualization (`aiArtwork: true`)** thay thế URL Unsplash cũ sai món (bát salad phương Tây `photo-1546069901-ba9599a7e63c`) | Đề xuất thay bằng ảnh chụp thực tế studio món Bánh tráng cuốn thịt heo hai đầu da Đại Lộc khi có tư liệu chính chủ |
| `hai-san-tuoi` | `culinary-seafood-feast` (+ tái sử dụng `beach-my-khe-morning`) | **Tái sử dụng ảnh gốc** `photo-1565680018434-b513d5e5fd47` đã tối ưu WebP nội bộ | Có thể nâng cấp thêm ảnh bàn tiệc hải sản Mỹ Khê thực địa |
| `bun-cha-ca` | `culinary-bun-cha-ca` | **AI-assisted editorial visualization (`aiArtwork: true`)** thay thế URL Unsplash cũ sai món (ramen Nhật `photo-1569718212165-3a8278d5f624`) | Đề xuất thay bằng ảnh chụp thực tế studio tô Bún Chả Cá Đà Nẵng khi có tư liệu chính chủ |
| `banh-xeo-nem-lui` | `culinary-banh-xeo-nem-lui`, `culinary-banh-xeo-detail` | **AI-assisted editorial visualization (`aiArtwork: true`)** bố cục đầy đủ bánh xèo giòn, nem lụi nướng, rau sống & bánh tráng, chén nước chấm; đã xóa 2 tệp ảnh `da-nang-culinary-fine-dining*.webp` không còn sử dụng | Đề xuất thay bằng ảnh chụp thực địa studio cùng bố cục 4 thành phần khi có tư liệu chính chủ |

---

## 4. Kết Quả Kiểm Thử

- **Chrome trực tiếp (`https://localhost:3443/destinations/da-nang#culinary`):**
  - **0 `pageErrors`**, **0 ảnh 404 (`failedAssets`)**, computed font xác nhận `Times New Roman` + `Noto Serif KR`.
  - **Scene 01:** 5/5 đĩa tải đầy đủ (`1152–1600px`), click đĩa chuyển thẳng vào món tương ứng tại Scene 02.
  - **Scene 02:** Đủ 5 hiệu ứng riêng (`steam`, `herb`, `ember`, `broth`, `candle`), 4 SVG leader lines + 4 interactive ingredient chips mỗi món, cuộn tiến/lùi mượt (`hai-san-tuoi` → `bun-cha-ca` → `hai-san-tuoi`), Quick View + Lightbox 2× Zoom + `Escape` khôi phục chính xác `scrollDriftPx: 0` và ẩn Dock khi mở.
  - **Cập nhật mục 05 (`banh-xeo-nem-lui`):** Xác minh trên Chrome KO & VI hiển thị `Bánh xèo miền Trung & Nem lụi` / `반쎄오 & 넴루이` đồng bộ trên Scene 01, Scene 02 (đủ 4 annotation chỉ chính xác 4 thành phần + `cul-fx-steam--banhxeo` & `cul-fx-crispy-macro`), Scene 03 (bộ lọc `Bánh & Món nướng` / `바삭 · 구이 별미`), Quick View (`galCount: 2`, `scrollDriftPx: 0`), `0` xuất hiện `La Maison 1888` trong `#culinary`, đã xóa sạch `da-nang-culinary-fine-dining*.webp`.
  - **6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** `overflowX: 0` trên cả 6 viewport; khoảng cách Thumbnail ↔ Dock đạt `+18px` đến `+20px` trên Desktop/Laptop/Tablet; Mobile chuyển sang natural flow gọn gàng.
- **Unit tests & Production Build:**
  - `node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js apps/web/src/features/destinations/data/destinationRoutes.test.js`: **7/7 PASS**.
  - `npm --workspace @superez/web run build`: **PASS** (`SignatureCulinaryJourney` lazy chunk `~13.4 kB gzip`).
  - Đã dọn toàn bộ script và screenshot kiểm thử tạm ngoài repository.
