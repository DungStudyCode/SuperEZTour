# WEB-UX-10 (V2 · PA4) — Screen 02 · Signature Immersive Storytelling Report

- **Task ID:** `WEB-UX-10` (V2 — PA4 approved by Product Owner)
- **Owner:** `WEB_AGENT`
- **Route:** `/destinations/da-nang` (Screen 02 · `#discover`)
- **Demo URL:** https://localhost:3443/destinations/da-nang
- **Status:** `READY_FOR_OWNER_UI_UX_REVIEW`
- **Date:** 2026-12-12

---

## 1. Mục tiêu & Kiến trúc PA4 (Signature Immersive Storytelling)

Thiết kế lại toàn bộ Screen 02 (`#discover`) trên trang Khám phá Đà Nẵng theo phong cách **Luxury Travel Magazine × Cinematic Documentary × Interactive Storytelling**, ưu tiên tiếng Hàn tự nhiên (`Korean-first`) song song tiếng Việt chuẩn biên tập, nhằm truyền cảm hứng khám phá Đà Nẵng mà không đưa sản phẩm thương mại hay giá bán vào màn giới thiệu.

### 5 phân cảnh liên tục (Master Timeline Desktop = `980vh`)

Một master `GSAP ScrollTrigger` duy nhất (`pin: true`, `pinSpacing: true`, `scrub: 0.45`, `refreshPriority: -1`, `invalidateOnRefresh: true`) ánh xạ chính xác `980` đơn vị timeline (`1 đơn vị = 1vh`), đảm bảo tỷ lệ **10% vào · 10% ảnh · 10% chữ · 60% khoảng đọc tĩnh · 10% chuyển cảnh ra**:

| Phân cảnh | Khoảng cuộn | Tỷ lệ đọc tĩnh (60%) | Bố cục & Chuyển động đặc trưng |
|---|---:|---:|---|
| **Scene 01 — First Impression** | `0–140vh` (`140vh`) | `42–126vh` (`84vh`) | Panorama toàn màn hình Đà Nẵng (`da-nang-arrival-panorama.jpg`) + typography `DA NANG` kích thước lớn với **SVG depth masking bám sát đường sống núi Sơn Trà** (`viewBox="0 0 1600 900"`), camera tiến rất chậm; tại `0%` chỉ hiển thị ảnh, chữ xuất hiện hoàn toàn theo thao tác cuộn. |
| **Scene 02 — Why Da Nang?** | `140–360vh` (`220vh`) | `206–338vh` (`132vh`) | **Luxury Editorial Asymmetric 3-Layer Collage** (biển Mỹ Khê/Sơn Trà + thành phố Cầu Rồng/Sông Hàn + con người/ẩm thực ven biển) bên trái với clip-path reveal & depth parallax nhẹ ngược chiều, nội dung biên tập bên phải đứng yên hoàn toàn trong khoảng đọc. |
| **Scene 03 — Designed for Your Holiday** | `360–600vh` (`240vh`) | `432–576vh` (`144vh`) | **4 khung ảnh đứng tương tác** (`Family`, `Couple`, `Golf`, `Relaxation`) mở rộng mượt khi hover, click, chạm hoặc điều hướng bàn phím (`aria-expanded`), nội dung xuất hiện mềm mại; không chứa sản phẩm/giá thương mại. |
| **Scene 04 — The Beauty of Central Vietnam** | `600–820vh` (`220vh`) | `666–798vh` (`132vh`) | **Horizontal documentary storytelling điều khiển bằng cuộn dọc** đi qua 4 điểm đến: **Đà Nẵng → Hội An → Mỹ Sơn → Huế**, đi kèm thanh tiến độ tuyến miền Trung bấm nhảy trực tiếp tới từng điểm dừng. |
| **Scene 05 — Travel at a Glance** | `820–980vh` (`160vh`) | `868–964vh` (`96vh`) | **Chuyển sắc nền sang Trắng Ngà Tạp Chí (`#F7F5EF`)** với 6 nhóm thông tin thực tế đã xác minh (thời gian bay từ Hàn Quốc, chênh lệch múi giờ, di chuyển từ sân bay, thời lượng gợi ý, tiền tệ, ngôn ngữ), lưới phân tách hairline 2×3 (không card dashboard) và **6 Signature SVG Icons** duotone Navy/Champagne Gold. |

### Điều hướng nhanh, Mobile & Khả năng tiếp cận

- **Quick Scene Navigation Dock + Skip Button (Desktop):** Thanh điều hướng nổi tối giản phía dưới gồm 5 nút nhảy nhanh vào vùng đọc của từng phân cảnh (dùng `getLenis().scrollTo(...)`) và nút `건너뛰기` / `Bỏ qua` trượt thẳng sang Screen 03 (`#attractions`); tự động đổi theme `dark ↔ ivory` khi bước vào Scene 05.
- **Tablet (`<=1024px`), Mobile (`<=768px`), màn hình thấp (`<=619px`) & `prefers-reduced-motion: reduce`:** Tự động chuyển sang bố cục cuộn tự nhiên `.sdf-flow` (không pin, không can thiệp wheel), giữ đầy đủ 5 phân cảnh (Depth Hero, 3-photo collage, 4 thẻ chạm mở rộng, thanh vuốt ngang `scroll-snap` miền Trung, bảng thông tin nền trắng ngà).
- **Tối ưu tải & bảo vệ LCP:** Chunk `DaNangDestinationFilm` tách riêng qua `React.lazy`, ảnh Scene 02–04 preload âm thầm trong `requestIdleCallback` nên không ảnh hưởng Screen 01 và không nháy khung trống khi cuộn ngang.

---

## 2. Danh sách file thay đổi

### Mã nguồn React, CSS & Dữ liệu biên tập
- [DaNangDestinationFilm.jsx](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.jsx)
- [DaNangDestinationFilm.css](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.css)
- [daNangFilm.data.js](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/daNangFilm.data.js)
- [DestinationFilmIcons.jsx](../../../apps/web/src/features/destinations/components/DaNang/DestinationFilm/DestinationFilmIcons.jsx)
- [DaNangDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx) (mount `DaNangDestinationFilm` trong `<Suspense>` cho `#discover`)

### Bộ 11 ảnh tư liệu địa phương (`apps/web/public/assets/destinations/da-nang/film/`)
- `da-nang-arrival-panorama.jpg` (Scene 01 & Scene 04 Đà Nẵng)
- `da-nang-identity-nature.jpg`, `da-nang-identity-modern.jpg`, `da-nang-why-people.jpg` (Scene 02 Collage)
- `da-nang-holiday-family.jpg`, `da-nang-holiday-couple.jpg`, `da-nang-holiday-golf.jpg`, `da-nang-holiday-relaxation.jpg` (Scene 03 Interactive Frames)
- `da-nang-identity-heritage.jpg`, `central-my-son.jpg`, `central-hue.jpg` (Scene 04 Hội An, Mỹ Sơn, Huế)

### Phạm vi bảo vệ
- Giữ nguyên tuyệt đối Screen 01 (`AirplanePortalScene`), Shared Destination Navbar, Screen 03+ (`Interactive3DMap`, `CulinaryFilmScene`, `CinematicEndingScene`, `SharedFooter`), `/destinations/da-nang/itinerary`, My Trip, Shared Commerce, Hà Nội, Backend, Database, API và không thay đổi `package.json` / dependencies.

---

## 3. Kết quả kiểm thử & Bằng chứng trực quan

### Production Build
- `npm run build --workspace @superez/web`: **PASS** (`✓ built in 8.67s`, chunk `DaNangDestinationFilm` tách riêng `43.71 kB` / `13.50 kB` gzip; CSS `17.46 kB` / `4.18 kB` gzip; 0 warning/error).

### Kiểm thử trình duyệt Chrome trực tiếp tại `https://localhost:3443/destinations/da-nang`

| Hạng mục kiểm thử | Kết quả | Chi tiết xác minh |
|---|---|---|
| Chưa cuộn tới chưa hiển thị chữ (`t = 0`) | **PASS** | `s1TitleOpacity: 0`, `s1CaptionOpacity: 0`, `s2..s5Opacity: 0`, `navVisible: "false"` |
| Khoảng đọc tĩnh 60% ở cả 5 phân cảnh | **PASS** | Đầu và cuối mỗi hold window (`Scene 01–05`) giữ `opacity: 1`, `discoverTop: 0`, chữ đứng yên hoàn toàn |
| Depth Masking Scene 01 (chữ sau núi Sơn Trà) | **PASS** | Đường cắt SVG bám sát pixel sống núi, không có viền trắng/halo trên mọi tỷ lệ màn hình |
| Tương tác 4 khung đứng Scene 03 | **PASS** | Hover/click/focus mở rộng mượt (`aria-expanded="true"`), ảnh không bị che chủ thể |
| Cuộn ngang 4 điểm miền Trung Scene 04 | **PASS** | `s4TrackX: 0 → -854px`, thanh tiến độ đồng bộ Đà Nẵng → Hội An → Mỹ Sơn → Huế |
| Chuyển ngôn ngữ KO ↔ VI giữa trang | **PASS** | `langScrollDeltaPx: 0` (không nhảy cuộn), hiển thị đầy đủ KO và VI chuẩn biên tập |
| Điều hướng nhanh, cuộn ngược & Skip | **PASS** | Click dock Scene 02 → `activeScene: 1`; cuộn ngược về Scene 01 giữ đầy đủ hiệu ứng; Skip trượt tới `#attractions` |
| Responsive đa kích thước & Reduced Motion | **PASS** | `1920×1080`, `1440×900`, `1366×768` (`clearOfDock: true`, cách dock 61px), `768×1024`, `390×844`, `prefers-reduced-motion: reduce` (`overflowX: 0`, 0 broken images) |
| Console / Page Errors | **PASS** | `0` console errors, `0` page errors |

### Bằng chứng ảnh chụp & video (`audit-evidence/web-ux-10/`)
- **Video trải nghiệm cuộn thực tế 5 phân cảnh:** [da-nang-screen02-pa4-storytelling.webm](../../../audit-evidence/web-ux-10/da-nang-screen02-pa4-storytelling.webm) (`3.24 MB`)
- **Scene 01 — First Impression:** [scene-01-first-impression.png](../../../audit-evidence/web-ux-10/scene-01-first-impression.png) · [desktop-1920-scene-01.png](../../../audit-evidence/web-ux-10/desktop-1920-scene-01.png)
- **Scene 02 — Why Da Nang?:** [scene-02-why-da-nang.png](../../../audit-evidence/web-ux-10/scene-02-why-da-nang.png)
- **Scene 03 — Designed for Your Holiday:** [scene-03-holiday-styles.png](../../../audit-evidence/web-ux-10/scene-03-holiday-styles.png) · [scene-03-holiday-styles-couple.png](../../../audit-evidence/web-ux-10/scene-03-holiday-styles-couple.png) · [laptop-1366-scene-03.png](../../../audit-evidence/web-ux-10/laptop-1366-scene-03.png)
- **Scene 04 — The Beauty of Central Vietnam:** [scene-04-central-vietnam-start.png](../../../audit-evidence/web-ux-10/scene-04-central-vietnam-start.png) · [scene-04-central-vietnam-end.png](../../../audit-evidence/web-ux-10/scene-04-central-vietnam-end.png)
- **Scene 05 — Travel at a Glance (KO & VI):** [scene-05-travel-at-a-glance-ko.png](../../../audit-evidence/web-ux-10/scene-05-travel-at-a-glance-ko.png) · [scene-05-travel-at-a-glance-vi.png](../../../audit-evidence/web-ux-10/scene-05-travel-at-a-glance-vi.png) · [desktop-1920-scene-05.png](../../../audit-evidence/web-ux-10/desktop-1920-scene-05.png) · [laptop-1366-scene-05.png](../../../audit-evidence/web-ux-10/laptop-1366-scene-05.png)
- **Tablet (`768px`) & Mobile (`390px`):** [tablet-768-scene-01.png](../../../audit-evidence/web-ux-10/tablet-768-scene-01.png) · [tablet-768-scene-03.png](../../../audit-evidence/web-ux-10/tablet-768-scene-03.png) · [tablet-768-scene-05.png](../../../audit-evidence/web-ux-10/tablet-768-scene-05.png) · [mobile-390-scene-01.png](../../../audit-evidence/web-ux-10/mobile-390-scene-01.png) · [mobile-390-scene-03.png](../../../audit-evidence/web-ux-10/mobile-390-scene-03.png)

---

## 4. Hạn chế còn tồn tại & Ghi chú nghiệm thu

1. **Tài nguyên ảnh minh họa:** 11 ảnh chất lượng cao hiện tại là ảnh tư liệu số tạo riêng cho demo local (`public/assets/destinations/da-nang/film/`). Khi triển khai chính thức trên Production, có thể thay thế trực tiếp từng file cùng tỷ lệ khung hình bằng ảnh chụp thực tế có bản quyền thương mại của Super EZ Tour (nếu thay `da-nang-arrival-panorama.jpg` bằng ảnh flycam khác, cần cập nhật tương ứng `SON_TRA_RIDGE_PATH` để đường depth masking khớp đỉnh núi mới).
2. **Tinh chỉnh tốc độ cuộn theo thiết bị thực tế:** Tổng hành trình `980vh` (`140/220/240/220/160vh`) đã cân bằng tốt cho cả chuột cuộn bậc (mouse wheel) và trackpad trên `1440×900` / `1920×1080` / `1366×768`; Product Owner có thể đề nghị tinh chỉnh nhẹ từng phân cảnh sau khi trải nghiệm trực tiếp trên màn hình thực tế.
3. **Phạm vi dừng:** Dừng tại **`READY_FOR_OWNER_UI_UX_REVIEW`**. Chưa triển khai Screen 03 và không deploy Production (`Wave 02 LOCKED · Production NO-GO`).

---

## 5. Cập nhật V2.1 — Visual Refinement & Scroll Feedback (2026-12-12)

Tinh chỉnh trực tiếp 4 hạng mục theo phản hồi Product Owner (không lưu thêm screenshot/video vào repository theo Artifact Retention Policy):

1. **Scene 01 — `DA NANG` Typography & Depth Masking:** Hợp nhất toàn cảnh Đà Nẵng, chữ `DA NANG` và lớp cắt sống núi Sơn Trà trong cùng hệ tọa độ SVG `1600×900` có dải mở rộng bầu trời bình minh liền mạch (`SKY_SHIFT_Y = +112`), đảm bảo chữ trồi dần từ sau núi theo scroll, chỉ che ~10–15% chân chữ, đọc trọn vẹn `DA NANG`, không cắt bởi Navbar hay khung hình trên cả Desktop (`1920×1080`, `1536×864`, `1440×900`, `1366×768`), Tablet (`768px`) và Mobile (`390px`).
2. **Scene 03 & Cả 5 Phân Cảnh — Unified Scroll Progress Indicator:** Tích hợp 1 thanh tiến trình mảnh `2.5px` màu Champagne Gold đồng nhất ở viền trên thanh điều hướng đáy (`.sdf-dock-progress-fill`), đồng bộ 1:1 với tiến độ cuộn thực tế của phân cảnh hiện tại (`0 → 1`, tăng khi cuộn xuôi, giảm khi cuộn ngược, không tự chạy theo thời gian, không phụ thuộc card hover, tự thích ứng theme tối/trắng ngà ở Scene 05, không tạo thanh trùng lặp).
3. **Scene 04 — Central Vietnam Safe Area & Card Framing:** Đẩy cụm nội dung lên ~65px, điều chỉnh chiều cao ảnh theo viewport (`clamp(168px, 26.5vh, 276px)`), căn điểm khởi đầu `x = 0` và buffer phải `+4px`. Xác minh khoảng hở an toàn trên thanh điều hướng: `219px` (`1920×1080`), `158px` (`1536×864`), `156px` (`1440×900`), `103px` (`1366×768`) — vượt yêu cầu tối thiểu `32px`; card đầu (`다낭`) và card cuối (`후에`) không bị cắt chữ.
4. **Scene 05 — Premium Travel Facts:** Gỡ bỏ toàn bộ đường kẻ dọc chia bảng, thiết kế lại **6 Signature SVG Icons hai màu** (`48px` desktop, `44px` laptop gọn, `46px` tablet/mobile), nâng kích thước giá trị chính, rút gọn mô tả KO/VI, bổ sung họa tiết bản đồ bờ biển Việt Nam & đường bay Hàn Quốc → Đà Nẵng chìm tinh tế (`VietnamFlightMotif`) và hiệu ứng stagger reveal nhẹ theo scroll.

- **Xác minh V2.1:** `npm run build --workspace @superez/web` **PASS**; Chrome trực tiếp trên `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844` (zoom 100%, KO/VI, cuộn xuôi/ngược): `0` console errors, `0` page errors, `0px` horizontal overflow, `0px` nhảy cuộn KO ↔ VI. Dừng tại **`READY_FOR_OWNER_UI_UX_REVIEW`**.
