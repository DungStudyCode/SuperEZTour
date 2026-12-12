# WEB-UX-12 — Screen 04 · Signature Nature & Landscapes Report (PA4)

- **Task ID:** `WEB-UX-12` (PA4 — *Signature Nature & Landscapes · The Elements of Da Nang*, approved by Product Owner)
- **Owner:** `WEB_AGENT`
- **Route:** `/destinations/da-nang` (Screen 04 · `#nature`, đặt ngay sau Screen 03 `#climate`)
- **Demo URL:** https://localhost:3443/destinations/da-nang#nature
- **Status:** `READY_FOR_OWNER_UI_UX_REVIEW`
- **Date:** 2026-12-12

---

## 1. Concept & Kết quả triển khai thực tế (3 Phân cảnh)

Thay thế `Interactive3DMap` (Discovery Atlas) và `#discovery-atlas-bridge` trên trang Khám phá Đà Nẵng bằng trải nghiệm khám phá thiên nhiên thuần túy theo định hướng **Luxury Travel Editorial × Cinematic Nature Documentary × Interactive Landscape Experience**, không chứa giá bán, sản phẩm thương mại hay CTA đặt tour.

| Phân cảnh | Bố cục & Bản sắc thị giác | Hiệu ứng & Tương tác |
|---|---|---|
| **01 · Where Mountains Meet the Sea** *(KO: 산과 바다가 만나는 곳 / VI: Nơi núi rừng gặp biển cả)* | Mở màn toàn màn hình (`92svh`, tràn viền bleed `120%`) với ảnh toàn cảnh vịnh Đà Nẵng, bãi biển và núi rừng nhìn từ bán đảo Sơn Trà; chuyển sắc dịu từ nền Ivory của Screen 03 sang Deep Coastal Navy. | GSAP ScrollTrigger multi-layer parallax (ảnh nền & lớp mây/sương chuyển động lệch tốc độ), reveal tiêu đề serif KO/VI ngắn gọn, không kéo dài scroll và không khóa wheel. |
| **02 · Explore the Elements** | Sân khấu cảnh quan gần toàn màn hình (`96svh` desktop, natural flow tablet/mobile) tích hợp **Thanh điều hướng 6 yếu tố thiên nhiên** bên trái bằng **6 Signature SVG Icons** duotone riêng (và dạng pill cuộn ngang trên tablet/mobile): `01 Ocean` (*Turquoise Blue*), `02 Forest` (*Emerald Green*), `03 Mountains` (*Misty Blue*), `04 Stone & Caves` (*Warm Stone*), `05 Rivers` (*River Blue*), `06 Waterfalls & Streams` (*Deep Jade*). | Chuyển ảnh **2-layer decoded WebP crossfade** không nhấp nháy; lớp **NatureAtmosphereCanvas (2D Canvas)** vẽ hiện tượng tự nhiên riêng cho từng yếu tố (ánh nắng lấp lánh mặt biển, tia nắng & lá rừng rơi nhẹ, biển mây trôi Đèo Hải Vân, god rays & hạt bụi ánh sáng Động Huyền Không, phản chiếu mặt sông, hơi sương suối thác — tự dừng ngoài viewport / `prefers-reduced-motion`); **Gallery 3 ảnh thật/chủ đề** (`18` ảnh); hỗ trợ chuột, chạm, bàn phím (`Arrow`/`Home`/`End`); **Âm thanh thiên nhiên tùy chọn** (Web Audio API, mặc định **TẮT**, chỉ phát khi khách chủ động bật và tự tắt khi rời viewport); không tự chuyển chủ đề và không ép xem hết 6 chủ đề mới được cuộn tiếp. |
| **03 · A Closer Look** *(KO: 작은 디테일 속의 경이로움 / VI: Vẻ đẹp từ những điều nhỏ bé)* | Chuyển sang nền **Warm Ivory (`#F7F5EF`)** theo phong cách **Fine Art Nature Photography × Luxury Magazine**: bố cục 12 cột bất đối xứng với 6 khung ảnh đa tỷ lệ (*Voọc chà vá chân nâu Sơn Trà*, *Vân đá Ngũ Hành Sơn*, *Những tầng rừng nhiệt đới*, *Ánh sáng Động Huyền Không*, *Sóng biển & bờ cát Non Nước*, *Dòng nước Suối Mơ*). | GSAP ScrollTrigger clip-path image masking reveal, micro-interaction hover; **Fine Art Lightbox** (Portal `role="dialog"`, ảnh nguyên khung `object-fit: contain`, câu chuyện ngắn KO/VI, ghi nhận nguồn ảnh, nút Trước/Sau, bàn phím `ArrowLeft`/`ArrowRight`/`Escape`, vuốt chạm touch swipe, khóa/mở `Lenis` và khôi phục chính xác `scrollY` + `focus` khi đóng). Kết thúc bằng đường dẫn chuyển tiếp nhẹ sang Screen 05 (`#culinary`). |

---

## 2. Thay thế Discovery Atlas & Bảo toàn Phạm vi

- **Gỡ khỏi render tree Discovery Đà Nẵng:** Đã gỡ `Interactive3DMap` và `#discovery-atlas-bridge` khỏi [DaNangDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx); gắn lazy `<SignatureNatureLandscapes />` tại `#nature` ngay sau `#climate`.
- **Giữ nguyên foundation & dữ liệu:** Toàn bộ source `Interactive3DMap`, dữ liệu `da-nang.config.js` (`attractions`), `TripBuilderContext` (`selectedAttractions` đã lưu), trang Hà Nội (`/destinations/ha-noi#attractions`) và trang Lịch trình (`/destinations/da-nang/itinerary`) được giữ nguyên 100%.
- **Routing & Legacy Anchor ([destinationRoutes.config.js](../../../apps/web/src/features/destinations/data/destinationRoutes.config.js)):**
  - Bổ sung `#climate` và `#nature` vào `DISCOVERY_SECTION_HASHES`.
  - Ánh xạ legacy `#attractions` riêng cho Đà Nẵng (`LEGACY_DISCOVERY_HASH_ALIASES`) chuyển hướng sạch về `/destinations/da-nang#nature` từ cả Discovery và Itinerary, không làm vỡ liên kết cũ và không ảnh hưởng Hà Nội.
- **Tối ưu bundle:** Xác minh trực tiếp trên network Chrome tại `/destinations/da-nang#nature` — **`0` request tải `maplibre-gl`, `arcgisonline` hay `terrarium`**.

---

## 3. Danh sách file thay đổi

### Tạo mới
- [da-nang.nature.js](../../../apps/web/src/features/destinations/data/nature/da-nang.nature.js) *(module dữ liệu tách biệt tái sử dụng cho 10 điểm đến, song ngữ KO-first / VI, đầy đủ provenance ảnh)*
- [NatureLandscapeIcons.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureLandscapeIcons.jsx) *(6 Signature SVG Icons cho 6 chủ đề thiên nhiên + icon âm thanh/phóng to/điều hướng)*
- [NatureAtmosphereCanvas.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureAtmosphereCanvas.jsx) *(hiệu ứng khí quyển tự nhiên 2D Canvas theo từng chủ đề, tự tạm dừng ngoài viewport & reduced-motion)*
- [natureAmbientAudio.js](../../../apps/web/src/features/destinations/components/NatureLandscapes/natureAmbientAudio.js) *(bộ âm thanh môi trường Web Audio tùy chọn, mặc định tắt)*
- [SignatureNatureLandscapes.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx) *(component Screen 04 3 phân cảnh + Fine Art Lightbox)*
- [SignatureNatureLandscapes.css](../../../apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.css) *(hệ thiết kế responsive 6 viewport + reduced-motion)*
- `apps/web/public/assets/destinations/da-nang/nature/*.webp` *(25 ảnh thực địa thực tế tối ưu WebP cục bộ, tổng ~6.3 MB)*

### Cập nhật tối thiểu
- [DaNangDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx) *(thay slot Screen 04 sang `#nature` `SignatureNatureLandscapes`)*
- [destinationRoutes.config.js](../../../apps/web/src/features/destinations/data/destinationRoutes.config.js) & [destinationRoutes.test.js](../../../apps/web/src/features/destinations/data/destinationRoutes.test.js) *(bổ sung `#climate`, `#nature` và redirect legacy `#attractions` riêng cho Đà Nẵng)*

---

## 4. Nguồn Media đã xác minh & Giới hạn còn tồn tại

100% hình ảnh (25 file WebP local) là **ảnh chụp thực địa thật có giấy phép mở trên Wikimedia Commons** (`CC0`, `Public domain`, `CC BY 2.0/4.0`, `CC BY-SA 3.0/4.0`), đã được kiểm tra trực quan từng tấm (loại bỏ ảnh sai địa danh/chất lượng kém, không sử dụng ảnh AI giả lập địa danh/động vật):

| Nhóm | Địa danh thực tế | Nguồn Wikimedia Commons (Tác giả · Giấy phép) |
|---|---|---|
| **Opening** | Bán đảo Sơn Trà → Vịnh Đà Nẵng | `File:Ba Na Hills and Da Nang - DaNang10237.jpg` (lumoplank · CC0) |
| **01 Ocean** | Mỹ Khê · Đông hải Đà Nẵng · Bình minh biển | `My Khe Beach 5.jpg` (Christophe95 · CC BY-SA 4.0), `My Khe Beach Danang Coastline.jpg` (Jpatokal · CC BY-SA 4.0), `Beautiful Sunrise in Da Nang.jpg` (Raita Futo · CC BY 2.0) |
| **02 Forest** | Bán đảo Sơn Trà · Voọc chà vá chân nâu | `Son Tra Mountain 5.jpg` & `4.jpg` (Christophe95 · CC BY-SA 4.0), `Red-shanked douc langur (Pygathrix nemaeus) female Son Tra 2.jpg` (Charles J. Sharp · CC BY-SA 4.0) |
| **03 Mountains** | Đèo Hải Vân (cung đường S, đỉnh đèo, biển mây) | `The Hải Vân Pass, Vietnam (7090608927).jpg` (David McKelvey · CC BY 2.0), `Đà Nẵng, Hải Vân Pass, 2020-01 CN-01.jpg` (Steffen Schmitz · CC BY-SA 4.0), `Hai Van Pass in dense fog, Vietnam.jpg` (Vyacheslav Argenberg · CC BY 4.0) |
| **04 Stone & Caves** | Ngũ Hành Sơn · Động Huyền Không | `Cave in The Marble Mountains (45485987762).jpg` (Raita Futo · CC BY 2.0), `Sunlight Huyen Khong Cave.jpg` (Vyacheslav Argenberg · CC BY 2.0), `Da Nang Marble Mountains 2020 IMG 4008.jpg` (Kuroczynski · CC BY-SA 4.0) |
| **05 Rivers** | Sông Cu Đê · Sông Hàn · Cửa sông Hàn | `Cu Đê River, Da Nang.jpg` (Christopher Crouzet · CC BY-SA 4.0), `Han River, Da Nang, Vietnam (15428173695).jpg` (Gary Todd · CC0), `2024-12-08 Thuan Phuoc Bridge in Da Nang.jpg` (Alexkom000 · CC BY 4.0) |
| **06 Waterfalls & Streams** | Suối Mơ (Hòa Vang, chân núi Bà Nà) · Thác Đỗ Quyên & thung lũng Bạch Mã (giáp ranh phía Bắc) | `Suoi Mo-Dream Creek.jpg` (Thevu69 · CC BY-SA 3.0), `Thacdoquyen.jpg` (Lê Thy · Public domain), `Bach Ma NP2.jpg` (Duncan Wright · CC BY-SA 3.0) |
| **Scene 03 Closer Look** | 6 chi tiết thiên nhiên Sơn Trà, Ngũ Hành Sơn, Non Nước, Suối Mơ | `Red-shanked douc langur female and juvenile Son Tra.jpg` (Charles J. Sharp · CC BY-SA 4.0), `Son Tra Mountain 3.jpg` (Christophe95 · CC BY-SA 4.0), `Non nuoc Basket boats.jpg` & `Sunlight Huyen Khong Cave.jpg` (Vyacheslav Argenberg · CC BY 2.0), chi tiết đá Ngũ Hành Sơn (Raita Futo · CC BY 2.0), chi tiết suối Suối Mơ (Thevu69 · CC BY-SA 3.0) |

- **Giới hạn & đề xuất cho Product Owner xem xét:**
  1. **Độ phân giải gốc của chủ đề `06 Waterfalls & Streams`:** 3 ảnh thực địa xác minh được trên Wikimedia Commons (`Suoi Mo-Dream Creek.jpg` `800×535`, `Thacdoquyen.jpg` `768×1024`, `Bach Ma NP2.jpg` `991×1377`) có độ phân giải gốc khiêm tốn hơn các nhóm `4K–16K` khác; đã tối ưu Lanczos WebP gọn sạch. Khi thương hiệu có bộ ảnh chụp 4K bản quyền riêng cho Suối Mơ / Thác Tóc Tiên / Giếng Trời trước Production, chỉ cần thay thế trực tiếp 3 file cùng tên mà không cần sửa code.
  2. **Âm thanh môi trường tùy chọn:** Hiện tổng hợp bằng Web Audio API nhẹ (0 KB tải thêm, tắt mặc định). Nếu Owner muốn âm thanh thu thực địa (tiếng sóng Mỹ Khê / chim rừng Sơn Trà), có thể nạp file `.ogg`/`.mp3` lazy khi người dùng bấm bật.

---

## 5. Kết quả Build, Unit Test & Kiểm thử Chrome 6 Viewports

- **Routing Unit Tests (`node --test apps/web/src/features/destinations/data/destinationRoutes.test.js`):** **4/4 PASS** (gồm test `#climate`, `#nature`, legacy `#attractions` → `#nature` riêng Đà Nẵng, Hà Nội giữ nguyên).
- **Production Build (`npm run build --workspace @superez/web`):** **PASS** (`SignatureNatureLandscapes` chunk `59.31 kB` / `19.89 kB` gzip; CSS `20.55 kB` / `4.83 kB` gzip).
- **Live Chrome QA (zoom `100%`, `https://localhost:3443/destinations/da-nang`):**
  - **6 Viewports đạt chuẩn (`overflowX = 0`, `0` ảnh vỡ, `0` page errors, `topbarTop >= headerH`):**
    - `1920×1080`: `overflowX: 0`, `topbarTop: 99px` (Navbar `62px`), `creditBottomGap: 223px`.
    - `1536×864`: `overflowX: 0`, `topbarTop: 87px`, `creditBottomGap: 117px`.
    - `1440×900`: `overflowX: 0`, `topbarTop: 91px`, `creditBottomGap: 122px`.
    - `1366×768`: `overflowX: 0`, `topbarTop: 75px`, `creditBottomGap: 120px`.
    - Tablet `768×1024`: `overflowX: 0`, `topbarTop: 77px` (Navbar `56px`), `creditBottomGap: 81px`, rail chuyển dạng pill ngang mượt.
    - Mobile `390×844`: `overflowX: 0`, `topbarTop: 77px`, natural scroll, bố cục 1 cột dễ đọc.
  - **Chức năng & Không hồi quy:**
    - Legacy redirect `/destinations/da-nang#attractions` → `https://localhost:3443/destinations/da-nang#nature` **PASS**.
    - Đủ 6 yếu tố thiên nhiên + đổi gallery `3` ảnh/chủ đề + toggle âm thanh (`false → true → false`) **PASS**.
    - Chuyển `KO ↔ VI` giữ nguyên chủ đề đang xem (`waterfalls`) với `0px` nhảy cuộn **PASS**.
    - Lightbox mở/chuyển ảnh (`01 / 06 → 02 / 06`), đóng `Escape`, khôi phục `scrollY` (`0px` sai lệch) và `focus` đúng nút mở **PASS**.
    - Chuyển route Discovery → Itinerary → Back sạch lỗi; Hà Nội `/destinations/ha-noi#attractions` bảo toàn 100%; Screen 01–03 & Screen 05 (`#culinary`) hoạt động bình thường.
    - Network check trên riêng `/destinations/da-nang#nature`: **`0` MapLibre requests**.
  - **Artifact Hygiene:** Đã xóa toàn bộ thư mục ảnh kiểm thử tạm ngoài repository; `0` screenshot/video kiểm thử lưu trong repo.

**Trạng thái:** `WEB-UX-12 — READY_FOR_OWNER_UI_UX_REVIEW` (chưa triển khai Screen 05, không deploy Production).
