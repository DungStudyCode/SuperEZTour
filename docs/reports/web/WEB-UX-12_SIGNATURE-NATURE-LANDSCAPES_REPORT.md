# WEB-UX-12 — Screen 04 · Signature Nature & Landscapes Report (PA4 V2 · Scene 02 PA2+PA3 Navigation Upgrade)

- **Task ID:** `WEB-UX-12` (PA4 — *Signature Nature & Landscapes · The Elements of Da Nang*, Scene 01 `OWNER_APPROVED`, Scene 02 V2 + **PA2+PA3 Cinematic Nature Selector & Premium Vertical Photo Navigation**)
- **Owner:** `WEB_AGENT`
- **Route:** `/destinations/da-nang` (Screen 04 · `#nature`, đặt ngay sau Screen 03 `#climate`)
- **Demo URL:** https://localhost:3443/destinations/da-nang#nature
- **Status:** `WEB-UX-12_SCENE_02_NAVIGATION_READY_FOR_OWNER_REVIEW`
- **Date:** 2026-12-13

---

## 1. Tổng quan triển khai 3 Phân cảnh

Thay thế `Interactive3DMap` (Discovery Atlas) và `#discovery-atlas-bridge` trên Discovery Đà Nẵng bằng trải nghiệm khám phá thiên nhiên cao cấp theo định hướng **Cinematic Nature Documentary × Luxury Travel Editorial × Immersive Interactive Experience** — hoàn toàn không chứa sản phẩm, giá bán, booking, bộ chọn lịch trình hay số liệu độ cao giả lập.

### Kiến trúc Master Pinned Scroll Timeline (Scene 01 Frozen · PA2+PA3 Selector & Photo Nav · Scene 02 V2 · Scene 03 Frozen)
- **Desktop (`>= 1025px`):** Một **Master Pinned ScrollTrigger Timeline `1320vh`** (`id: 'da-nang-nature-landscapes'`, `scrub: 0.45`, `refreshPriority: -3` xếp chính xác sau `#climate` có `refreshPriority: -2`), phản hồi mượt cả cuộn xuôi lẫn cuộn ngược, không khóa wheel, không tự đổi chủ đề theo scroll và không reset chủ đề khi cuộn ngược:
  - **`0..300` (`300vh` · FROZEN / OWNER APPROVED):** *Scene 01 — Pure Panorama & Strict Scroll-Driven Sequential Reveal*: Giữ nguyên 100%.
  - **`300..360`:** *Transition 01 → 02 Selector*: Mở nền Warm Ivory sang màn giới thiệu 6 miền thiên nhiên.
  - **`360..600` (`240vh` · PA2 + PA3 CINEMATIC NATURE SELECTOR):**
    - **Stage 1 — Reveal (`360..430`):** Tiêu đề `다낭의 여섯 가지 자연` / `Sáu miền thiên nhiên Đà Nẵng` reveal bằng line masking; 6 khung ảnh lớn (`Biển · Rừng · Núi · Hang động · Sông · Suối thác`) mở lần lượt từ trái sang phải bằng `clip-path`, kèm Signature SVG Icon và tên KO/VI.
    - **Stage 2 — Reading & Selection Hold (`430..520`):** Giữ ổn định cả 6 khung; hover mở rộng nhẹ khung chọn (`flex: 1.55`) trong khi các khung khác thu hẹp vừa phải (`flex: 0.89`) mà không làm tối ảnh; click trực tiếp bất kỳ khung nào mở Shared-Element Photo Morph đi thẳng vào Act 1 của chủ đề đó.
    - **Stage 3 — Scroll-Driven Morph Transformation (`520..600`):** Toàn bộ 6 khung ảnh thu nhỏ và bay theo tọa độ hình học thực (`getBoundingClientRect()`) về khớp 1:1 vào 6 thumbnail ảnh của **Vertical Photo Navigation** bên phải, đồng thời môi trường đang chọn (mặc định Biển) mở rộng thành nền toàn màn hình; hoàn tất chuyển tiếp kích hoạt **1 lượt Attention Shimmer** tinh tế lướt từ thẻ 1 → 6 (không lặp lại) rồi mới reveal Act 1 nội dung chủ đề.
  - **`600..1020` (`420vh` · Scene 02 V2 3-Act Experience — bảo toàn nguyên thời lượng):** `0–30%` Immersive Intro → `30–40%` Transition → `40–70%` Interactive Experience 6 chủ đề → `70–80%` Editorial Transition → `80–100%` Warm Ivory Discover More (3–4 ảnh lớn + FLIP Lightbox).
  - **`1020..1100`:** *Transition 02 → 03*: Nối mượt Warm Ivory sang triển lãm Scene 03.
  - **`1100..1260` (`160vh` · FROZEN):** *Scene 03 — Scrolling Photo Exhibition* (giữ nguyên 100%).
  - **`1260..1320` (`60vh` · FROZEN):** *Exit Transition* sang Screen 05 `#culinary` (giữ nguyên 100%).
- **PA3 — Premium Vertical Photo Navigation & Responsive Carousel:**
  - **Desktop (`>= 1025px`):** 6 thumbnail ảnh thật full-bleed dọc mép phải dưới tiêu đề `자연 탐험` / `Khám phá thiên nhiên` (không có khối nền Navy bao ngoài): `196×74px` (`180×62px` trên `1366×768`), bo góc `10–12px`, gradient cục bộ đọc chữ, Signature SVG Icon `26px`, tên chủ đề luôn hiển thị. Active mở rộng sang trái `24px` (`20px` trên `1366×768`), viền Champagne Gold `2px` + thanh chỉ báo dọc; Hover mở rộng nhẹ `-10px` không gây layout shift + zoom ảnh + micro-animation icon; **Explored State** gắn dấu check SVG nhỏ riêng biệt và giữ nguyên qua chuyển đổi `KO ↔ VI`; click thumbnail chạy **Shared-Element Photo Morph** và đi thẳng vào Act 1 (không lặp lại màn 6 khung ảnh).
  - **Tablet (`768–1024px`):** Màn giới thiệu **3×2** + Horizontal Photo Carousel gọn phía trên (lộ phần thẻ tiếp theo gợi ý vuốt, tự căn active vào vùng nhìn thấy).
  - **Mobile (`<= 767px` · Natural Flow):** Màn giới thiệu **2×3** + Sticky Horizontal Photo Carousel (lộ phần thẻ tiếp theo, không che Bottom Dock).
  - **Unified Bottom Quick Navigation Dock (`snl-master-dock`):** Giữ nguyên cấu trúc 3 Scene SVG Icons + thanh tiến trình Champagne Gold `2.5px` + nút Bỏ qua `#culinary`.

### Scene 01 — Where Mountains Meet the Sea (`NatureOpeningScene.jsx` — Visual Correction)
- **Panorama nguyên bản 100% (0 lớp phủ):** Đã loại bỏ hoàn toàn Navy overlay, dark gradient trái/phải/dưới, vignette, color tint, dark filter (`filter: none`), watermark `DA NANG`, toàn bộ lớp mây/sương giả, canvas/sunlight overlay và pseudo-element `::before`/`::after` trên ảnh `opening-panorama.webp` — trả lại độ sáng, màu sắc và độ sắc nét nguyên bản.
- **Zero-Overlap Scroll Choreography:** Hệ thống GSAP ScrollTrigger điều khiển 100% bằng tiến độ cuộn (không `setTimeout`, dừng cuộn là dừng reveal, cuộn ngược khôi phục chính xác thứ tự ngược lại): 4 annotation địa lý (`15–65%`) rút sạch hoàn toàn về `0` ở `65–72%` trước khi cụm tiêu đề editorial bắt đầu reveal tại `72–80%`, đảm bảo tuyệt đối không tồn tại bất kỳ frame nào vừa hiện annotation vừa hiện tiêu đề lớn.
- **Typography & SVG Leader Lines sắc nét:** Chữ trắng nguyên bản kết hợp `text-shadow` mềm cho độ đọc cao mà không làm tối ảnh; SVG leader lines dùng tọa độ pixel thực `1:1` (`ResizeObserver`) giúp đường kẻ liền mạch sắc nét trên mọi tỷ lệ khung hình desktop và tablet.

### Scene 02 V2 — Explore the Elements (`NatureElementsStage.jsx` — Immersive Redesign)
Tái thiết kế toàn diện cả 6 chủ đề thiên nhiên: loại bỏ hoàn toàn lớp phủ tối Navy/scrim/vignette, loại bỏ toàn bộ thanh thumbnail nhỏ kiểu dashboard và thanh bottom dock trùng lặp, thay bằng hành trình **3 trạng thái cuộn (Immersive Intro → Interactive Experience → Warm Ivory Discover More)** và **Vertical Nature Navigation** bên phải.

#### Bảng đối chiếu 6 Chủ đề Thiên nhiên (Scene 02 V2 — Hiệu ứng, Tương tác & Discover More)

| Chủ đề | Hiệu ứng môi trường thực tế | Tương tác Act 2 (`40–70%`) | Discover More Act 3 (`80–100%` · Warm Ivory) | Trạng thái thực tế |
|---|---|---|---|---|
| **01 · Ocean (Biển)** | **WebGL GLSL Water Shader** (`NatureOceanShaderCanvas.jsx`, fallback 2D Canvas) tạo sóng phản chiếu ánh nắng, caustic refraction và bọt sóng trên nền ảnh nguyên bản | **Dawn & Daylight Comparison Slider:** Hai ảnh đồng trục chân trời (`ocean-3.webp` ↔ `ocean-main.webp`), mặc định chính giữa `50%`, đồng bộ tuyệt đối handle (`aria-valuenow`) với `clip-path`, đường phân cách xuyên suốt vùng ảnh, 1 nhịp demo nhẹ theo scroll (`40–52%`), hỗ trợ drag chuột/chạm/phím mũi tên | 3 ảnh lớn bất đối xứng: **Mỹ Khê**, **Non Nước**, **Vòng cung Sơn Trà** + câu chuyện riêng, credit Wikimedia & mở FLIP Lightbox | **Đạt 100% (Đã xác minh Chrome)** |
| **02 · Forest (Rừng)** | **Multi-layer foreground foliage parallax** + **Golden canopy god rays** + lá rừng rơi, sương nhẹ & hạt sáng (`NatureElementEffects.jsx`) | **Forest Discovery Hotspots:** 4 điểm khám phá trực tiếp trên tán rừng Sơn Trà; chọn từng điểm cập nhật **Floating Warm Ivory Specimen Card** (ảnh cận cảnh, tên khoa học, tầng sinh thái, câu chuyện bảo tồn & nút phóng to) | 4 ảnh lớn: **Rừng nguyên sinh Sơn Trà** (`forest-3.webp`), **Voọc chà vá chân nâu** (`closer-douc.webp`), **Chim rừng Sơn Trà** (`closer-bird-yuhina.webp`), **Hoa Đào Chuông** (`closer-flora-bana.webp`) | **Đạt 100% (Đã xác minh Chrome)** |
| **03 · Mountains (Núi)** | **Camera altitude lift** (`scale 1.18`, 0 hở mép đáy) + mây núi trôi nhiều tầng tăng mật độ theo độ cao (`fogDensity: 0.22 → 0.88`) | **Elevation Explorer:** Trục điều khiển độ cao dọc bên trái (Ven biển & Chân núi → Cung đường chữ S → Sườn núi cao → Đỉnh núi & Biển mây, **0 số liệu mét giả**) kèm chú thích ngắn gọn | 4 ảnh lớn Đèo Hải Vân: **Chân núi ven vịnh**, **Cung đường chữ S**, **Panorama núi biển**, **Biển mây đỉnh đèo** | **Đạt 100% (Đã xác minh Chrome)** |
| **04 · Stone & Caves (Hang động)** | Intro (`0–30%`) giữ ảnh Động Huyền Không sáng nguyên bản; **Softly feathered volumetric light rays** & bụi sáng lấp lánh quanh vùng đèn | **Follow the Light:** Nguồn sáng mềm di chuyển theo con trỏ/chạm soi vân đá (chỉ bật ở Act 2), kèm nút chuyển **Xem toàn cảnh đủ sáng** (`Full Light`) và 3 nút chọn không gian hang động | 4 ảnh lớn: **Ngũ Hành Sơn toàn cảnh**, **Động Huyền Không**, **Cửa hang lộ thiên**, **Địa chất & Vân đá cẩm thạch** (`closer-marble.webp`) | **Đạt 100% (Đã xác minh Chrome)** |
| **05 · Rivers (Sông)** | **Water reflection** ánh sáng mặt sông + **Interactive expanding ripples** theo con trỏ chuột và thao tác chạm trên mặt nước | **Follow the River:** Dải **Animated SVG path** gọn gàng dọc đáy trái nối 4 điểm đúng địa lý (**Sông Cu Đê → Đôi bờ Sông Hàn → Sông Hàn hướng Sơn Trà → Cửa vịnh Đà Nẵng**) | 4 ảnh lớn: **Sông Cu Đê**, **Đôi bờ Sông Hàn**, **Sông Hàn hướng Sơn Trà**, **Cửa sông Hàn · Vịnh Đà Nẵng** | **Đạt 100% (Đã xác minh Chrome)** |
| **06 · Waterfalls & Streams (Suối thác)** | Dòng nước đổ hướng xuống + **Water spray & mist particles** + ánh sáng phản chiếu trên đá ướt | **Nature Soundscape Studio:** Bảng hòa âm 4 kênh Web Audio (**Tiếng nước · Tiếng chim · Tiếng gió · Tiếng lá**) kèm **live waveform** (`AnalyserNode`), **mặc định TẮT** (`aria-pressed="false"`) và tự tắt khi rời viewport | 3 ảnh lớn kèm ghi chú xác minh địa lý minh bạch: **Suối Mơ · Hòa Vang, Đà Nẵng**, **Thác Đỗ Quyên · Dãy Bạch Mã giáp ranh**, **Thung lũng rừng thượng nguồn** | **Đạt 100% (Đã xác minh Chrome)** |

### Scene 03 — A Closer Look (`NatureCloserLookScene.jsx`)
- **Warm Ivory Fine Art Exhibition (`#F7F5EF`):** Bố cục tạp chí nghệ thuật 12 cột bất đối xứng (kết hợp `panorama-hero`, `macro-square`, `portrait-tall`, `macro-landscape`, `wide-luminous`, `aerial-wide`), tuyệt đối không dùng grid đồng đều kiểu template.
- **12 tác phẩm ảnh thật đã xác minh:** Đủ cả 6 nhóm nội dung yêu cầu (Voọc chà vá chân nâu mẹ con & chân dung cận cảnh, chim khướu mào cổ hung, bướm rừng Punchinello, hoa Đào Chuông Bà Nà, vân đá & rễ cây Ngũ Hành Sơn, ánh sáng Động Huyền Không, vòng cung Mỹ Khê từ Sơn Trà, sóng Non Nước, sương núi Hải Vân, ráng chiều Sông Cu Đê, dòng Suối Mơ).
- **Tương tác chuyên sâu:**
  - Bộ lọc nhóm thiên nhiên thanh mảnh (`Tất cả 12`, `Rừng & Sinh vật 5`, `Đá & Hang động 2`, `Biển & Bờ cát 2`, `Núi & Mây 1`, `Sông nước 1`, `Suối thác 1`).
  - GSAP ScrollTrigger `clip-path` image masking reveal + **depth parallax** lệch tốc độ giữa các khung ảnh trên desktop.
  - **Interactive Optical Magnifying Lens (`2.4×`):** Kính lúp viền Champagne Gold hoạt động trên 7 ảnh chi tiết/macro (`Voọc`, `Chim`, `Bướm`, `Hoa Đào Chuông`, `Vân đá`, `Suối Mơ`).
  - **Shared Element Transition (FLIP)** từ khung ảnh nhỏ vào fullscreen **Fine Art Lightbox** có **Zoom `1× ↔ 2×` + kéo thả pan**, nút Trước/Sau, vuốt chạm swipe, `ArrowLeft`/`ArrowRight`/`+`/`-`/`Escape`, khóa `Lenis` và khôi phục chính xác `scrollY` (`0px` sai lệch) & `focus`.

---

## 2. Cấu trúc kỹ thuật, Lazy Loading & Bảo toàn Phạm vi

- **Module tách biệt:**
  - Data: [da-nang.nature.js](../../../apps/web/src/features/destinations/data/nature/da-nang.nature.js)
  - Orchestrator & Lightbox: [SignatureNatureLandscapes.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx) + [SignatureNatureLandscapes.css](../../../apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.css)
  - Scene 01: [NatureOpeningScene.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureOpeningScene.jsx)
  - Scene 02 (Lazy chunk `42.87 kB` / `13.47 kB` gzip): [NatureElementsStage.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureElementsStage.jsx), [NatureOceanShaderCanvas.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx), [NatureElementEffects.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureElementEffects.jsx), [natureSoundscapeEngine.js](../../../apps/web/src/features/destinations/components/NatureLandscapes/natureSoundscapeEngine.js)
  - Scene 03 (Lazy chunk `4.84 kB` / `1.95 kB` gzip): [NatureCloserLookScene.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureCloserLookScene.jsx)
  - Icons: [NatureLandscapeIcons.jsx](../../../apps/web/src/features/destinations/components/NatureLandscapes/NatureLandscapeIcons.jsx)
  - Media local: **33 ảnh WebP** tối ưu cục bộ trong `apps/web/public/assets/destinations/da-nang/nature/` (100% Wikimedia Commons `CC0`/`Public domain`/`CC BY`/`CC BY-SA`, đã kiểm tra trực quan từng tấm).
- **Cleanup & Hiệu năng:** WebGL `deleteBuffer`/`deleteProgram`/`deleteShader`, `cancelAnimationFrame`, `IntersectionObserver` pause khi ngoài viewport, Web Audio `stop()`/`close()` khi rời viewport hoặc unmount, hỗ trợ `prefers-reduced-motion` và fallback 2D Canvas khi thiết bị không hỗ trợ WebGL.
- **Bảo toàn phạm vi:** Giữ nguyên Screen 01–03, Screen 05+, `Interactive3DMap` (dùng cho Hà Nội `/destinations/ha-noi#attractions`), `da-nang.config.js`, `TripBuilderContext`, `/destinations/da-nang/itinerary`, Backend/API/DB và công việc của Agent khác. Đã gỡ `Interactive3DMap` và bridge liên quan khỏi Discovery Đà Nẵng; routing `#climate`, `#nature` và legacy `#attractions` → `#nature` riêng Đà Nẵng hoạt động chuẩn.

---

## 3. Kết quả Build, Unit Test & Kiểm thử Chrome 6 Viewports

- **Production Build (`npm run build --workspace @superez/web`):** **PASS (`9.18s`)** — `SignatureNatureLandscapes` (`150.26 kB` / `45.23 kB` gzip) + CSS (`65.57 kB` / `12.46 kB` gzip).
- **Routing Unit Tests (`destinationRoutes.test.js`):** **4/4 PASS**.

---

## 4. Scene 02 V3 — Cinematic Nature Selector & Sequential Scroll + Click Experience (2026-12-13)

- **Tích hợp 6 ảnh đại diện nghệ thuật mới (từ `Scene02-Web.zip`):** Lưu riêng tại `apps/web/public/assets/destinations/da-nang/nature/covers/{ocean,forest,mountains,caves,rivers,streams}.webp`, cấu trúc dữ liệu tách biệt hoàn toàn `coverImage` / `coverPosition` (`desktop`/`tablet`/`mobile`) / `selectorPosition` / `thumbnailPosition` khỏi `discoverMore` (4 ảnh nội dung) và media tương tác. Chỉ sử dụng 6 cover mới cho (A) PA2 Selector, (B) PA3 Thumbnail Navigation, (C) State A Cinematic Cover mở đầu kèm nhãn KO/VI (`일러스트 · 다낭 자연 아트워크` / `Tranh minh họa nghệ thuật`) và (D) chuyển cảnh chủ đề.
- **Bảo toàn 100% tư liệu thật bên trong:** Toàn bộ 33 ảnh Wikimedia Commons xác thực giữ nguyên hoàn toàn không xóa/ghi đè — State B (so sánh bình minh↔ban ngày Mỹ Khê, hotspot Sơn Trà, Elevation Hải Vân, Follow-the-Light Ngũ Hành Sơn, Follow-the-River Sông Hàn/Cu Đê, Nature Soundscape Suối Mơ) và State C (đủ **4 ảnh nội dung lớn** mỗi chủ đề kèm attribution gốc) không rò rỉ cover nghệ thuật (`coversLeakedIntoDiscover = false`).
- **Single-Source-of-Truth Scroll + Click (`natureScrollNav.js` + Master Timeline `2760vh` Desktop / `1720vh` Tablet):**
  - `0..300` (`300vh`): Scene 01 (`OWNER_APPROVED`, đóng băng).
  - `300..350`: Transition `01 → 02 Selector`.
  - `350..590` (`240vh`): PA2 Cinematic Nature Selector (`6` cover mới, staggered clip-path reveal, hover accordion, live-geometry morph thành Vertical Photo Navigation).
  - `590..2390` (`1800vh` = `6 × 300vh` bằng nhau): Chuỗi tuần tự bắt buộc `Biển → Rừng → Núi → Hang động → Sông → Suối thác`; mỗi chủ đề đi qua 3 trạng thái không chồng chéo (`State A Cover 0–30%` → `State B Interactive 34–70%` → `State C Discover More 72–94%` → **5 màn chuyển cảnh môi trường riêng biệt** `.snl-v3-topic-bridge` cho 5 cặp ranh giới). Render 60fps bằng direct DOM update (`applyTopicVisuals`), không re-render React theo từng frame scroll, thanh progress Champagne Gold 2.5px hiển thị ngay đáy thumbnail đang active (`--topic-progress`).
  - `2390..2500` (`110vh`): Exit Transition `Suối thác → Scene 03`.
  - `2500..2760` (`260vh`): Scene 03 Photography Exhibition & Exit (bảo toàn 100%).
  - **Click trực tiếp:** Click bất kỳ thẻ Selector hay thumbnail nào nhảy tức thì (qua Lenis `immediate: true` + snap scrub tween) vào đúng State A Cover của chủ đề đó mà không chạy qua chủ đề trung gian; tiếp tục cuộn đi sang chủ đề kế tiếp hoặc cuộn ngược về chủ đề trước đó.
  - **Explored State thực chất:** Chỉ gắn dấu check SVG sau khi dừng thực sự ở State B/C (`>= 680ms`) hoặc thao tác tương tác/mở Lightbox — cuộn nhanh qua 6 chủ đề cho `explored = []`; giữ nguyên trạng thái qua đổi `KO ↔ VI`.
  - **Resize Preservation:** Lưu & khôi phục chính xác `progress` của ScrollTrigger khi đổi chiều cao viewport (`1920×1080 → 1440×900` giữ nguyên `mountains → mountains`).
  - **Mobile Natural Flow (`<= 767px` & `prefers-reduced-motion`):** PA2 `2×3` Selector + Sticky Horizontal Photo Carousel (`overflow-x: clip`) + 6 chủ đề xếp dọc tuần tự tự nhiên, `IntersectionObserver` đồng bộ thumbnail active và tạm dừng hiệu ứng ngoài vùng nhìn thấy, click thumbnail cuộn mượt qua Lenis.
- **Build & Live Chrome QA 6 Viewports (`https://localhost:3443/destinations/da-nang#nature`):**
  - Production Build (`npm run build --workspace @superez/web`): **PASS (`12.05s`)**, `SignatureNatureLandscapes` (`168.84 kB` / `50.15 kB` gzip) + CSS (`81.17 kB` / `15.22 kB` gzip). Unit test `destinationRoutes.test.js`: **4/4 PASS**.
  - Kiểm thử Chrome zoom 100% đủ 6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`): `overflowX = 0`, `pnavOverflowsRight = false`, `pageErrors = 0`, `0` console error mới.
  - Đạt đủ 9 kịch bản Click/Scroll/Tương tác: (1) Biển → click Hang động → cuộn xuống Sông / cuộn lên Núi; (2) Suối thác → click Rừng → cuộn xuống Núi; (3) Núi → click Biển → cuộn lên Selector; (4) Selector → click Suối thác → cuộn xuống Scene 03; (5) Click liên tục nhiều thumbnail không đua trạng thái; (6) Cuộn ngược giữa cầu chuyển cảnh `forest ↔ mountains`; (7) Đổi `KO ↔ VI` giữ nguyên chủ đề, `explored` và `scrollDelta = 0`; (8) Resize `1920×1080 → 1440×900` giữ đúng `mountains`; (9) Tương tác slider Mỹ Khê (`58`), âm thanh Suối thác tắt mặc định (`aria-pressed="false"`), Lightbox `scrollDelta = 0`.
  - Scene 01 & Scene 03 không regression; đã dọn sạch toàn bộ scratch ngoài repo (`0` screenshot kiểm thử trong repository).

- **Cập nhật & Xác minh trực tiếp 12/12 ảnh nền tương tác (`Scene02-Interaction.zip` · 2026-12-13):**
  - **Sự cố & Khắc phục:** Đã phát hiện 4 tệp source (`da-nang.nature.js`, `NatureElementsStage.jsx`, `SignatureNatureLandscapes.jsx`, `SignatureNatureLandscapes.css`) bị khôi phục về bản trước lúc thay ảnh khi phiên/editor khởi động lại lúc `08:25` trong khi 12 ảnh WebP trong `nature/inside/` vẫn còn nguyên trên đĩa. Đã áp dụng lại toàn bộ 12 đường dẫn `/assets/destinations/da-nang/nature/inside/*.webp`, biến CSS đồng bộ Biển `--snl-ocean-pos` (`0–100%`, `bgDrift` scale `1`) và ghi công tái dựng AI KO/VI.
  - **Xác minh Runtime Chrome (`https://localhost:3443/destinations/da-nang#nature`, Hard Reload + Disable Cache):** Đủ **12/12** ảnh tải HTTP `200 OK` đúng đường dẫn `/assets/destinations/da-nang/nature/inside/*.webp` và hiển thị trực quan đúng ảnh mới (riêng `mountain-cloud.webp` khớp chính xác SHA-256 `065a9e465576d50f81dbd5ee186f63a8f85f1796be1cc2565d7db9351b4b2e11` qua HTTPS), cuộn ngược/click trực tiếp không khôi phục ảnh cũ, `boxDeltaPx = 0` tại `0/25/50/75/100%` thanh kéo Biển, bảo toàn 6 cover, 24 ảnh gallery, Hang động, 4 ảnh động thực vật, Thác Đỗ Quyên & Thung lũng. Lưu ý pháp lý trước khi phát hành công khai: 7/11 ảnh tham chiếu gốc dùng giấy phép `CC BY-SA 3.0/4.0`.

**Trạng thái:** `WEB-UX-12_INTERACTION_MEDIA_12_OF_12_VERIFIED` (Scene 01 & Scene 03 bảo toàn nguyên trạng; chưa triển khai Screen 05; không commit, push hay deploy Production).

---

## Mountain Elevation Journey V2 (2026-12-13)

Chỉ nâng cấp phần tương tác **Núi (Mountains · State B)** trong Screen 04 / Scene 02 — bảo toàn nguyên trạng Cover mở đầu chủ đề Núi, 5 chủ đề thiên nhiên còn lại, Vertical Photo Navigation bên phải, Gallery phía sau, Scene 01 (frozen), Scene 03 và các Screen khác.

- **Premium Interactive Elevation Timeline (bên trái viewport):** Loại bỏ hoàn toàn khung chữ nhật kiểu dashboard; thay bằng đường cong SVG uốn lượn lấy cảm hứng từ đèo Hải Vân (`#DFC183` / `#C49D52`), 4 điểm neo căn khớp `0.0px` trên đường cong và điểm sáng di chuyển mượt `60fps` theo tiến trình cuộn. Mỗi tầng dùng trực tiếp ảnh từ `da-nang.media.js` (không nhân bản asset) kèm 4 Signature SVG Icons mới (`MountainCloudIcon`, `MountainRidgeIcon`, `MountainRoadIcon`, `MountainCoastIcon`), mở rộng mượt khi active với lưới cố định chống layout shift và giữ nguyên màu sắc nguyên bản của ảnh.
- **Scroll-Driven Sequential Journey (Top → Bottom) + Direct Click:** Mở rộng trọng số riêng cho chủ đề Núi (`620` đơn vị trong master timeline `3080` đơn vị; 5 chủ đề còn lại giữ nguyên `300` đơn vị) với đúng thứ tự bắt buộc:
  1. `01` **Đỉnh núi & Biển mây** (`da-nang-mountain-hai-van-cloud.webp`) — sương mây chuyển động nhẹ.
  2. `02` **Sườn núi cao** (`da-nang-mountain-hai-van-ridge.webp`) — hạ độ cao xuyên tầng sương qua vertical clip-path wipe.
  3. `03` **Cung đường sườn núi** (`da-nang-mountain-hai-van-road.webp`) — directional diagonal pass-road masking + depth parallax.
  4. `04` **Ven biển & Chân núi** (`da-nang-mountain-hai-van-base.webp`) — horizon-expanding reveal mở rộng toàn cảnh vịnh Đà Nẵng.
- **Đồng bộ Click & Scroll:** Click trực tiếp từng tầng nhảy thẳng tới vị trí scroll của tầng đó (không chạy qua tầng trung gian), cuộn tiếp đi xuống tầng kế tiếp, cuộn ngược khôi phục tầng trước; chạm/cuộn hủy ngay tween click để người dùng tiếp quản tức thì. Tiêu đề, mô tả và thông tin ảnh thu hồi trước khi reveal nội dung mới.
- **Copy hướng dẫn KO/VI:** `Cuộn để khám phá từ đỉnh núi xuống biển` / `스크롤하며 산 정상에서 바다까지 만나보세요`.
- **Xác minh thực tế Chrome (`https://localhost:3443/destinations/da-nang#nature`, Disable Cache):**
  - Cuộn xuôi đủ `01 → 02 → 03 → 04` (orb trượt đều `25.22 → 95.61 → 191.01 → 274.81`, Vertical Photo Nav giữ active `Núi`), cuộn ngược đủ `04 → 03 → 02 → 01`.
  - Click trực tiếp tầng `02` → đổi ngôn ngữ KO/VI giữ nguyên tầng `02` → cuộn tiếp sang tầng `03` → chuyển Hang động và quay lại Núi qua navigation bên phải: **PASS**.
  - Kiểm tra hình học & trực quan đủ 6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844` mobile flow): **0 overlap, 0 overflowX, 0 page errors**.
  - Production build `@superez/web`: **PASS**; `da-nang.media.test.js` + `destinationRoutes.test.js` (**7/7 PASS**).

---

## Scene 01 Localized Anchor Fix — Dãy Trường Sơn · Bà Nà (2026-12-13)

Chỉnh sửa cục bộ duy nhất annotation `truongson` (**Dãy Trường Sơn · Bà Nà**) trong Scene 01 theo phản hồi trực tiếp của Product Owner; giữ nguyên tuyệt đối vị trí hộp chú thích (`labelX: 75, labelY: 18`), nội dung, animation, scroll timeline và 3 annotation còn lại (`coastline`, `bay`, `sontra`).

- **Nguyên nhân:** Tọa độ phần trăm viewport tĩnh (`85%, 31%`) trước đây không bù phép cắt `object-fit: cover` (`object-position: 50% 54%`) trên ảnh gốc `1600×1067` và mức zoom camera reading hold (`1.038`), khiến điểm neo trượt xuống vùng tòa nhà đô thị trên khung hình `16:9`.
- **Giải pháp:** Bổ sung hàm chiếu tọa độ `resolveCalloutTarget` trong `NatureOpeningScene.jsx` tính trực tiếp từ tọa độ pixel chuẩn trên thân núi của ảnh gốc (`anchorImage: { x: 87.2, y: 31.6 }` cho khung hình ngang; tự động chuyển `anchorImagePortrait: { x: 63.0, y: 34.2 }` khi phần rìa phải bị cắt trên khung hình dọc như `768×1024`), đồng bộ cả anchor dot, vòng pulse và SVG leader line.
- **Xác minh trực quan Chrome đủ 6 viewport (`https://localhost:3443/destinations/da-nang#nature`):**
  - `1920×1080`, `1536×864`, `1366×768` (`16:9`): neo `88.61%, 27.19%` — đặt chính giữa thân núi Bà Nà · Trường Sơn phía trên đường chân trời đô thị.
  - `1440×900` (`16:10`): neo `88.61%, 29.94%` — giữ khóa chính xác cùng điểm thân núi.
  - `768×1024` (Tablet dọc): neo `76.98%, 34.20%` — đặt rõ trên sườn núi phía sau thành phố, đường nối gọn gàng không cắt hộp chú thích.
  - `390×844` (Mobile): `leadersDisplay: none`, bố cục sạch, `0` `overflowX`.
  - Production build `@superez/web`: **PASS**; đã dọn sạch ảnh chụp kiểm thử tạm ngoài repository.

---

## Ocean Mouse Follow Slider (2026-12-13)

Chỉnh sửa duy nhất Image Comparison Slider của chủ đề **Biển** trong Screen 04 → Scene 02:

- **Desktop Mouse Follow (`0%–100%`, mặc định `50%`):** Thanh phân cách bám mượt theo tọa độ X con trỏ chuột trong vùng ảnh so sánh qua `pointermove` + `requestAnimationFrame` cập nhật trực tiếp biến CSS `--snl-ocean-pos` (0 React state update mỗi pixel, độ trễ thấp, giữ nguyên vị trí cuối khi chuột rời ảnh và bám tiếp khi quay lại). Bỏ qua hoàn toàn khi rê qua navigation, Bottom Dock, mascot hoặc nút điều khiển khác; giữ đồng bộ `0.0px` giữa đường phân cách, nút tròn (hiệu ứng sáng Champagne Gold khi hover) và `clip-path` hai ảnh.
- **Mobile/Tablet & Accessibility:** Giữ nguyên chạm và kéo ngang (`touch-action: pan-y` không xung đột cuộn dọc) cùng điều khiển bàn phím (`ArrowLeft`/`ArrowRight`/`Home`/`End`).
- **Cập nhật hướng dẫn KO/VI:** Desktop (`Di chuyển chuột để khám phá Mỹ Khê từ bình minh đến ban ngày.` / `마우스를 움직여 미케 해변의 일출부터 한낮까지 만나보세요.`) và Mobile (`Vuốt ngang để khám phá hai thời điểm trong ngày.` / `좌우로 밀어 두 시간대의 풍경을 비교해 보세요.`).
- **Xác minh Chrome (`https://localhost:3443/destinations/da-nang#nature`) & Production build `@superez/web`:** **PASS** (`syncDriftPx: 0`, `0` page errors).

---

## Interactive River Journey V2 — Scroll-Driven SVG Path (2026-12-13)

Nâng cấp riêng phần tương tác chủ đề **Sông** trong Screen 04 / Scene 02 — Explore the Elements (bảo toàn Cover Sông, 5 chủ đề còn lại, Discover More, Scene 01/03, Vertical Photo Navigation và 4 ảnh nền tương tác mới):

- **Master Timeline & Phân bổ tiến trình Sông:** Mở rộng slot 4 (`rivers`) trong `natureScrollNav.js` & `SignatureNatureLandscapes.jsx` lên `620` đơn vị (`MASTER_UNITS = 3400`, `DESKTOP_SCROLL_VH = 3400`, `TABLET_SCROLL_VH = 2120`), dành riêng vùng tương tác `localP = 0.19..0.81` (`384vh` desktop) chia 7 nhịp chính xác (`00–15%` giữ `01 Sông Cu Đê`, `15–28%` chạy `01→02`, `28–42%` giữ `02 Đôi bờ Sông Hàn`, `42–55%` chạy `02→03`, `55–69%` giữ `03 Sông Hàn hướng Sơn Trà`, `69–82%` chạy `03→04`, `82–100%` giữ `04 Cửa sông Hàn · Vịnh Đà Nẵng`). Giữ nguyên nội dung điểm hiện tại khi điểm neo đang di chuyển, giữ active chủ đề `Sông` suốt 4 điểm và không chuyển sớm sang Suối thác.
- **Đường cong SVG & Điểm neo bám đường cong (`getTotalLength()` + `getPointAtLength()`):**
  - Đường cong `viewBox="0 0 600 94"` căn thẳng 4 điểm neo trên 4 thẻ phía dưới; tính lại tọa độ chính xác khi resize (`ResizeObserver` + `window.resize`).
  - Đường chưa đi qua: nét đứt sáng dịu; đường đã đi qua: Champagne Gold liền nét qua `stroke-dashoffset`; vệt sáng ngắn bám sát phía sau điểm neo; điểm neo vàng có vòng halo + pulse nhẹ; node đã khám phá chuyển vàng, node chưa khám phá giữ trắng, node active phát vòng sóng nước lan tỏa.
  - Cập nhật 60fps trực tiếp trên DOM (0 React re-render theo pixel cuộn).
- **Chồng lấn Card 02 & Ảnh nền Zero-Flash:**
  - Thay `max-height: 76px` bị tràn bằng `.snl-v2-river-svg-box` có chiều cao kiểm soát + lề dưới rõ ràng (`curveToCardsGap: 42.6–56.3px` trên cả 6 viewport, triệt tiêu hoàn toàn lỗi đường cong chạm thẻ `02`).
  - Nâng cấp ảnh nền Sông thành 4-layer preloaded stack (`.snl-river-backdrop-stack`) + preload ảnh liền kề; đồng bộ tiêu đề, mô tả (`story`), attribution và hiệu ứng sóng gợn khi chạm mặt nước hoặc tới điểm mới.
- **Click + Scroll đồng bộ:** Click trực tiếp cả 4 node SVG và 4 thẻ phía dưới đều đưa điểm neo chạy mượt dọc đường cong tới điểm chọn, chuyển thẳng nền tương ứng (0 nhấp nháy nền trung gian), đồng bộ scroll position để cuộn tiếp/cuộn ngược tự nhiên; hủy tween click ngay khi người dùng cuộn/chạm.
- **Xác minh trực tiếp Chrome (`https://localhost:3443/destinations/da-nang#nature`, Disable Cache):**
  - Cuộn tiến đủ `01 → 02 → 03 → 04`, dừng giữa đường cong (`rP = 0.215`, `dx = 0, dy = 0` sau 500ms, giữ Stop `01`), cuộn ngược `04 → 03 → 02 → 01`: **PASS**.
  - Click Node `03` (`sawIntermediateStop2Flash: false`) → cuộn xuống `04` → cuộn ngược `03` → đổi KO/VI giữ nguyên Stop `03`: **PASS**.
  - Kiểm tra hình học & trực quan đủ 6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`): **0 overlap, 0 `overflowX`, 0 page errors, 0 asset 404**.
  - Production build `@superez/web`: **PASS** (`11.84s`); unit tests `da-nang.media.test.js` & `destinationRoutes.test.js` (**7/7 PASS**); đã dọn toàn bộ ảnh kiểm thử tạm ngoài repository.

---

## Premium Cinematic Navigation Dock V2 (2026-12-13)

Redesign toàn bộ Bottom Navigation Dock của Screen 04 thành foundation tái sử dụng cô lập (`CinematicNavigationDock.jsx` + `CinematicNavigationDock.css`, `variant="nature-v2"`), giữ nguyên 4 chức năng (`Núi & Biển`, `6 Yếu tố`, `Triển lãm ảnh`, `Bỏ qua`) và bảo toàn tuyệt đối Screen 01–03 cùng các Screen phía sau:

- **Visual Redesign:** Thanh nổi Midnight Navy translucent (`rgba(9, 22, 41, 0.84)`, `backdrop-filter: blur(18px)`), viền mảnh Champagne Gold, bo góc `24px`, kích thước Desktop `736×72px` (`15.5px` Medium/Semibold), độ tương phản cao cho trạng thái inactive (Warm Ivory `#F8F4EC` / icon `#EFE2C4`), ổn định suốt 3 Scene (chỉ xuất hiện/thu xuống mượt khi vào/rời Screen 04).
- **4 Custom Signature SVG Icons (`26–28px`, đồng nhất stroke 1.55):** `DockMountainSeaIcon` (núi + mặt trời + 2 lớp sóng trượt ngược pha), `DockSixElementsIcon` (hoa 6 cánh xoay và nở nhẹ), `DockExhibitionFramesIcon` (2 khung ảnh phong cảnh tách/ghép), `DockSkipDoubleChevronIcon` (Double Chevron Down lướt xuống khi hover). Icon active chạy micro-animation một lượt khi kích hoạt.
- **Sliding Active Indicator:** Thanh nền Champagne Gold dùng chung đo & trượt mượt theo `offsetLeft`/`offsetWidth` (`pillAlignedDx: 0–0.3px`, `0` layout shift nhờ reservation width `::after`), icon và chữ chuyển sang Deep Navy (`#08172E`).
- **3-Segment Scroll Progress tích hợp cạnh trên Dock:** 3 phân đoạn riêng (`Núi & Biển`, `6 Yếu tố` phản ánh toàn bộ 6 chủ đề + interaction bên trong, `Triển lãm ảnh`) cập nhật 60fps không re-render React, có điểm sáng nhỏ ở đầu tiến trình và thu hồi chính xác khi cuộn ngược (hỗ trợ cả Mobile Flow mode).
- **Desktop Hover / Focus Scene Preview (`204×115px`, 16:9):** Chỉ hiện khi hover/focus mục khác Scene đang xem, dùng trực tiếp ảnh từ Image Registry (`da-nang-panorama-bay-mountains.webp`, cover chủ đề active, `da-nang-wildlife-douc-family.webp`), không nhân bản asset, không nhấp nháy, ẩn trên Mobile.
- **Xác minh thực tế Chrome (`https://localhost:3443/destinations/da-nang#nature`, Disable Cache):**
  - Kiểm thử đủ KO/VI, hover preview (active giữ đóng, inactive mở đúng 16:9), cuộn xuôi/ngược 3 segment, click chuyển Scene & `Bỏ qua` (thu Dock về `visible="false"`), reduced motion: **PASS**.
  - Kiểm thử 6 viewport (`1920×1080` `736×72`, `1536×864` `736×72`, `1440×900` `736×72`, `1366×768` `696×64`, `768×1024` `604×66`, `390×844` `304×64` compact floating `minTouchTarget: 50px >= 44px`, `safe-area-inset-bottom`, né hoàn toàn Mascot): **0 overlap, 0 `overflowX`, 0 page errors, 0 asset 404**.
  - Production build `@superez/web`: **PASS** (`11.89s`); unit tests (**7/7 PASS**); đã dọn sạch toàn bộ tệp kiểm thử tạm ngoài repository.
- **Trạng thái:** `READY_FOR_OWNER_UI_UX_REVIEW`.
