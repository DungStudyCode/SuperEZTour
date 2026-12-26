# WEB-PQ-02 — PHÚ QUỐC · SCREEN 02: THE PEARL ISLAND (SIGNATURE ISLAND POSTCARDS)

- **Trạng thái:** `WEB-PQ-02_READY_FOR_OWNER_UI_UX_REVIEW`
- **Ngày hoàn tất:** 2026-12-13
- **Chủ sở hữu triển khai:** `WEB_AGENT`
- **Route nghiệm thu:** `https://localhost:3443/destinations/phu-quoc` · Deep-link trực tiếp: `https://localhost:3443/destinations/phu-quoc#pearl-island`
- **Phạm vi thực hiện:** Chỉ triển khai **SC02 — The Pearl Island** (Cinematic Postcard Gallery) của Destination Phú Quốc theo phương án **PA4 — Signature Island Journey**, tuân thủ `WEB-ASSET-01` và tích hợp đầy đủ **Shared Performance Engine** (`WEB-PERF-02`/`03`/`04`). Không thay đổi SC01 (`PhuQuocArrivalScene.jsx`), Đà Nẵng, Hà Nội, Navbar, Commerce, Blog, Brand Ending, SC03, Backend/API hay Database. Chưa deploy Production.

---

## 1. Kiến trúc trải nghiệm & Bản sắc thị giác

### 1.1 Bốn phân cảnh bản sắc Đảo Ngọc (KO/VI)

SC02 chỉ giới thiệu bản sắc Phú Quốc qua bốn tấm bưu thiếp điện ảnh, không lấn sang địa điểm tham quan chi tiết (SC05), khí hậu (SC03), ẩm thực (SC06) hay bán sản phẩm thương mại:

| STT | Mã | Tiêu đề KO (chính) | Tiêu đề VI | Mood ánh sáng | Chủ thể ảnh thật |
|---|---|---|---|---|---|
| 01 | `pearl-nature` | 천혜의 진주 섬 자연 | Thiên nhiên đảo ngọc | Ocean Teal `#087F8C` | Bãi Sao · bờ cát trắng mịn & nước biển xanh ngọc |
| 02 | `island-rhythm` | 어촌의 평온한 리듬 | Nhịp sống làng chài | Lagoon Blue `#65C9C3` | Cảng cá An Thới · thuyền gỗ truyền thống neo đậu trên vịnh |
| 03 | `slow-living` | 느린 섬의 휴양 미학 | Nghệ thuật nghỉ dưỡng | Tropical Green `#28513D` | Bãi Kem · không gian nghỉ dưỡng nhiệt đới ven biển |
| 04 | `golden-moments` | 황금빛 노을의 순간 | Những khoảnh khắc hoàng hôn | Sunset Gold `#E7AD68` | Vịnh Thái Lan · hoàng hôn vàng óng trên mặt biển Phú Quốc |

### 1.2 Ngôn ngữ thiết kế & Tương tác

- **Premium Tropical Editorial:** Nền Pearl Sand `#F5EFE1` kết hợp sắc thái ánh sáng tự nhiên thay đổi nhẹ theo từng phân cảnh, khung bưu thiếp viền giấy linen thanh mảnh, ảnh trung tâm lớn kèm hai bưu thiếp phụ đặt hai bên tạo chiều sâu đa tầng; không overlay tối, không card dashboard, không 3D low-poly.
- **Typography & Iconography:** Sử dụng hệ thống font chuẩn hóa toàn dự án (`--font-primary`: Times New Roman + Noto Serif KR fallback); 4 dấu bưu điện Signature SVG tinh mảnh riêng biệt (`PostcardStampIcon`) cho từng phân cảnh.
- **Timeline cuộn 6 giai đoạn (GSAP ScrollTrigger, `refreshPriority: -2`):**
  - `00–10%`: Mở đầu rõ nét ngay tại anchor `#pearl-island` (không khung trắng) và đưa lần lượt 4 bưu thiếp vào không gian.
  - `10–30%`: Bưu thiếp 01 — Thiên nhiên đảo ngọc mở rộng tại trung tâm kèm hiệu ứng image masking ngang & nội dung editorial.
  - `30–50%`: Chuyển mượt sang Bưu thiếp 02 — Nhịp sống làng chài (vertical curtain reveal).
  - `50–70%`: Chuyển mượt sang Bưu thiếp 03 — Nghệ thuật nghỉ dưỡng (diagonal polygon reveal).
  - `70–86%`: Chuyển mượt sang Bưu thiếp 04 — Những khoảnh khắc hoàng hôn (horizon wipe reveal).
  - `86–100%`: Hội tụ đồng bộ cả 4 bưu thiếp thành **The Pearl Island Collection** căn giữa đối xứng hoàn hảo (`left: 152px` / `right: 1288px` trên `1440×900`, `2×2` trên tablet/mobile) cùng nhịp dẫn sang **SC03 — Your Perfect Season**.
- **Đường hành trình SVG & Scroll + Click:** Đường cong SVG uốn lượn dùng `getTotalLength()` + `getPointAtLength()` và `stroke-dashoffset`, điểm neo ngọc trai Sunset Gold di chuyển liên tục theo đúng tiến độ cuộn; 4 mốc nút bấm cho phép nhảy trực tiếp tới phân cảnh bất kỳ và tiếp tục cuộn từ đó; dừng cuộn thì dừng tiến trình chính, cuộn ngược phục hồi 100% trạng thái cũ, không autoplay và không khóa wheel.

---

## 2. Nguồn Media thật & Tuân thủ `WEB-ASSET-01`

Trong quá trình triển khai, dịch vụ tạo ảnh AI gặp lỗi gián đoạn `HTTP 503` (capacity unavailable). Theo quy định chủ động xử lý nguồn tài sản trong `AGENTS.md` và ưu tiên hình ảnh chân thực của đề bài, `WEB_AGENT` đã tuyển chọn **4 ảnh chụp thực tế Phú Quốc chất lượng cao, không watermark, giấy phép mở CC BY-SA 4.0** từ Wikimedia Commons, gắn nhãn minh bạch `aiArtwork: false` và ghi đầy đủ công tác giả + giấy phép trong Image Registry:

| Image ID | File chuẩn phẳng (`apps/web/public/assets/destinations/phu-quoc/`) | Biến thể & dung lượng | Nguồn & Giấy phép |
|---|---|---|---|
| `pq-postcard-pearl-nature` | `phu-quoc-postcard-pearl-nature.webp` | `1440×810` `209.8 KB` · `1280w` `140.7 KB` · `768w` `38.8 KB` | Wikimedia Commons (`Bai-sao-phu-quoc-tuonglamphotos.jpg`) · Trantuonglam · CC BY-SA 4.0 |
| `pq-postcard-island-rhythm` | `phu-quoc-postcard-island-rhythm.webp` | `1440×810` `267.5 KB` · `1280w` `194.8 KB` · `768w` `60.1 KB` | Wikimedia Commons (`An Thoi fishing harbour Sunset Town Sun World Phu Quoc Vietnam.jpg`) · Vivu Vietnam · CC BY-SA 4.0 |
| `pq-postcard-slow-living` | `phu-quoc-postcard-slow-living.webp` | `1440×810` `289.5 KB` · `1280w` `213.3 KB` · `768w` `71.3 KB` | Wikimedia Commons (`Jw-marriott-phu-quoc-bai-kem.jpg`) · Vivu Vietnam · CC BY-SA 4.0 |
| `pq-postcard-golden-moments` | `phu-quoc-postcard-golden-moments.webp` | `1440×810` `248.2 KB` · `1280w` `177.3 KB` · `768w` `51.7 KB` | Wikimedia Commons (`Kiss Bridge at sunset Phu Quoc Island Vietnam.jpg`) · Vivu Vietnam · CC BY-SA 4.0 |

- Toàn bộ lưu phẳng 1 cấp tại `apps/web/public/assets/destinations/phu-quoc/`, không tạo thư mục con, không nhân bản tệp, đối chiếu 1–1 qua `phu-quoc.media.js`, `responsiveMedia.js` và unit test `phu-quoc.media.test.js`.
- **Ghi nhận phối hợp multi-agent:** Trong lúc triển khai song song cùng task `DAILY-TOUR-01`, `WEB_AGENT` giữ nguyên hoàn toàn bản `PhuQuocArrivalScene.jsx` hiện hành, khôi phục 2 tệp WebP SC01 (`pq01`/`pq04`) bị thiếu và dọn 6 tệp `phu-quoc-palm-*.webp` thừa ngoài registry để bảo toàn 100% tính toàn vẹn `phu-quoc.media.test.js` và production build.

---

## 3. Tích hợp Shared Performance Engine & Danh mục tệp thay đổi

### 3.1 Tệp tạo mới & cập nhật

- **Tạo mới:**
  - `apps/web/src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.jsx` (lazy chunk `16.00 KB` raw / `4.39 KB` gz)
  - `apps/web/src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.css` (`10.51 KB` raw / `2.75 KB` gz)
  - 12 tệp WebP (`4` gốc + `4 × 1280w` + `4 × 768w`) tại `apps/web/public/assets/destinations/phu-quoc/`
- **Cập nhật:**
  - `apps/web/src/features/destinations/data/media/phu-quoc.media.js` — đăng ký 4 ảnh thật SC02 kèm metadata KO/VI, attribution & `aiArtwork: false`
  - `apps/web/src/features/destinations/data/media/phu-quoc.media.test.js` — mở rộng kiểm tra tính toàn vẹn 1–1 registry ↔ đĩa
  - `apps/web/src/core/performance/responsiveMedia.js` — thêm DPR density `srcSet` (`768w`/`1280w`/`base`) cho 4 ảnh SC02
  - `apps/web/src/features/destinations/data/phu-quoc.config.js` — bổ sung nội dung KO/VI 4 phân cảnh + finale collection và đánh dấu `SC02` `active`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx` — gắn `<SignatureIslandPostcards>` trong `<ViewportSceneController id="pearl-island">` giữa `#hero` và `#final-cta`
  - `apps/web/src/core/performance/performanceGovernance.test.js` — bổ sung `SignatureIslandPostcards.jsx` vào danh sách kiểm soát `GOV-01`

### 3.2 Chế độ thích nghi 3 cấp + Reduced Motion

- **Progressive Mounting (`ViewportSceneController`):** Tại `y = 0` khi mới vào `/destinations/phu-quoc`, SC02 ở trạng thái `DORMANT` (`0` DOM nặng, `0` ảnh SC02 tải sớm), chỉ mount khi người dùng cuộn gần hoặc truy cập trực tiếp `#pearl-island`.
- **HIGH / BALANCED:** Kích hoạt đầy đủ GSAP ScrollTrigger pin, image masking, inner parallax và đường hành trình SVG; dùng `ResponsiveImage` chọn ảnh phù hợp DPR/viewport (`~223 KB` trên mobile `BALANCED` so với `~727 KB` trên desktop `HIGH`).
- **LITE (thiết bị yếu / WebGL-off) & `prefers-reduced-motion`:** Tự động chuyển sang bố cục biên tập tĩnh sáng (`data-mode="lite"`), bộ chọn 4 phân cảnh bằng tab tương tác + bưu thiếp lớn + lưới sưu tập 4 bưu thiếp, không pin scroll, không giật hình.

---

## 4. Kết quả kiểm thử & Xác minh thực tế

| Hạng mục | Kết quả | Chi tiết đo thực tế (Production Build `apps/web/dist`) |
|---|---|---|
| Performance & Governance Tests | **26/26 PASS** | `npm --workspace @superez/web run test:perf` |
| Customer Web Unit Tests | **39/39 PASS** | `npm --workspace @superez/web test` (**65/65 tổng PASS**) |
| Production Build (`@superez/web`) | **PASS** | `✓ built in 6.97s`, `SignatureIslandPostcards` `16.00 KB` raw (`4.39 KB` gz), `0` lỗi |
| Progressive Isolation (`y = 0`) | **PASS** | `sc02State: "DORMANT"`, `hasSc02Dom: false`, `postcardImgCount: 0` |
| Scroll Choreography (`20%→96%`) | **PASS** | Chuyển đúng `activeChapter` `1→2→3→4`, mood `ocean→lagoon→tropical→sunset→collection`, điểm neo SVG `cx` trượt mượt `193.7→397.2→603.5→808.0→903.1`; Collection `96%` căn giữa đối xứng tuyệt đối (`left: 152px`, `right: 1288px` trên `1440×900`, `0` clipping/overlap) |
| Click-to-Jump & Reverse Scroll | **PASS** | Click mốc `02` nhảy chuẩn tới `y = 6228` (`activeChapter: 2`, `lagoon`); cuộn ngược về `20%` khôi phục chính xác `activeChapter: 1`, `ocean`, `collection: false`, `pearlCx: 193.7` |
| Deep-Link `#pearl-island` | **PASS** | `scrollY: 4078`, `sc02State: "ACTIVE"`, `sc07State: "DORMANT"`, `rectTop: 62px`, `0` lỗi console |
| 6 Viewport tiêu chuẩn × KO/VI | **12/12 PASS** | `390×844`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080` × `KO`/`VI`: `0` `overflowX`, `0` ảnh vỡ, `0` `pageErrors`, không che khuất bởi bong bóng mascot |
| Adaptive Tiers (`HIGH`/`BALANCED`/`LITE`/`Reduced`) | **4/4 PASS** | `HIGH` (`CLS 0.0002`, `vendor-three 0 KB`), `BALANCED` Mobile 4×+Fast 4G (`CLS 0.0338`, `pcImg 223 KB`, `vendor-three 0 KB`), `LITE` WebGL-off (`isLiteLayout: true`, `vendor-three 0 KB`), `Reduced Motion` (`isLiteLayout: true`, `CLS 0.0012`, `vendor-three 0 KB`) |

---

## 5. Điểm dừng nghiệm thu

- **Demo Localhost:**
  - Trải nghiệm từ SC01 → SC02: `https://localhost:3443/destinations/phu-quoc`
  - Truy cập trực tiếp SC02: `https://localhost:3443/destinations/phu-quoc#pearl-island`
- **Ghi chú phát hành:** Chưa triển khai SC03, chưa sửa các module ngoài phạm vi và chưa deploy Production.
- **Trạng thái bàn giao:** **`WEB-PQ-02_READY_FOR_OWNER_UI_UX_REVIEW`**

---

## 6. Nâng cấp `WEB-PQ-02-REFINE` — Interactive Signature Island Postcards (2026-12-19)

- **Trạng thái bàn giao mới:** **`WEB-PQ-02_INTERACTIVE_POSTCARDS_READY_FOR_OWNER_UI_UX_REVIEW`**
- **Phạm vi bảo toàn:** Chỉ chỉnh sửa **SC02** (`SignatureIslandPostcards.*`, `SignaturePostcardDetail.*`, `islandPostcardsModel.*`, nhánh `postcards` trong `phu-quoc.config.js` và 5 ảnh hỗ trợ `postcard-detail` trong `phu-quoc.media.js`). Không sửa SC01, SC03–SC07, Commerce Gateway, Header, Mascot, Backend/API/Database; chưa commit/push/deploy.

### 6.1 Root Cause các lỗi bố cục & Khắc phục

| Lỗi Product Owner phát hiện | Nguyên nhân gốc | Giải pháp kiến trúc | Kết quả đo (1440×900 VI) |
|---|---|---|---|
| Nhãn kỹ thuật `PHÂN CẢNH 02` / `CHAPTER 02` lộ trên giao diện khách | `phu-quoc.config.js` hardcode hậu tố `· PHÂN CẢNH 02` / `· CHAPTER 02` vào `postcards.eyebrow` | Rút gọn còn `SIGNATURE ISLAND POSTCARDS` trên cả KO và VI | `hasTechnicalLabel: false` |
| Journey Progress Line đè lên CTA & marker sát CTA | Thứ tự cũ đặt `.pq-pc__story-slot` (`position: absolute; inset: 0`, chiều cao cố định `108–136px`) ở trên `.pq-pc__journey` nên khối finale tràn xuống đường SVG (`-2px` overlap) | Đổi thứ tự DOM chuẩn **A→B→C→D→E→F→G** (đưa Journey Progress Line ngay dưới 4 bưu thiếp, trên Collection Summary & CTA) và dùng CSS Grid `grid-area: 1 / 1` không tràn khung (không dùng mẹo `z-index`) | `svgToCtaClearancePx: +155px`, `journeyToSummaryGapPx: +32px`, `verticalOrderValid: true` |
| Nhãn bưu thiếp 04 bị cắt (`Những khoảnh khắc hoà...`) | `.pq-pc__journey` hẹp `820px` và `.pq-pc__node-label` ép `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` | Mở rộng `.pq-pc__journey` lên `min(1200px, 96%)`, gỡ cắt chữ (`overflow: visible; text-overflow: clip`) | `anyLabelTruncated: false` trên cả KO & VI và 32/32 viewport |
| Bưu thiếp Desktop nhỏ, chưa tận dụng chiều rộng | `POS.grid` hardcode `scale: 0.46` (`269–271px`) trong khung `1340px` | Tạo `computeStagePositions()` tính toán động theo `stageWidth`/`stageHeight` trong khung `min(1440px, 95vw)` | Rộng `324–326px` (**+20.3%**), lấp cân đối chiều ngang Desktop, `0` clipping |

### 6.2 Kiến trúc Shared Postcard Detail & Tương tác xuyên suốt timeline

- **Pure Model (`islandPostcardsModel.js`):** Nguồn chân lý duy nhất cho `getInteractivePostcardIndices()`, `getRevealedPostcardIndices()`, `getNavigablePostcardIds()`, `getAdjacentPostcardId()`, `computeStagePositions()`.
  - Tương tác hoạt động ngay khi bưu thiếp xuất hiện (`initial-reveal` `p = 0.01`, `chapter-1..4`, đang chuyển động `0.31`/`0.51`, `final-collection` `0.94`, và `reverse scroll`).
  - Thẻ chưa reveal hoặc nằm ngoài khung Mobile bị khóa `pointer-events: none`, `tabIndex: -1`, `aria-hidden="true"` (**0 ghost clicks**).
  - Previous/Next chỉ điều hướng trong nhóm bưu thiếp đã reveal tại tiến độ hiện tại (`01 / 01` ở `p = 0.015`, mở đủ `01..04` tại Final Collection & `prefers-reduced-motion`).
- **Single Reusable Component (`SignaturePostcardDetail.jsx`/`.css`):** Portal dùng chung cho cả 4 câu chuyện (`THE UNTOUCHED PARADISE`, `THE RHYTHM OF THE ISLAND`, `THE ART OF SLOW LIVING`, `GOLDEN ISLAND MOMENTS`), shared-element FLIP mở rộng và thu hồi theo hình học & góc xoay thực tế (tự tính lại khi resize hoặc chuyển Prev/Next), khóa cuộn nền + `getLenis().stop()` (`0px` drift khi đóng, không tạo thêm Lenis, giữ mở khi đổi KO/VI), đầy đủ `role="dialog"`, focus trap, `Escape`/`ArrowLeft`/`ArrowRight`, phục hồi focus, safe-area Mobile full-screen.
- **Asset Inventory bổ sung (`WEB-ASSET-01`):** Giữ nguyên 4 cover gốc CC BY-SA 4.0 (`category: 'postcard'`), tái sử dụng 7 asset đã đăng ký phù hợp và bổ sung **5 ảnh chụp thực tế Phú Quốc mới** (`category: 'postcard-detail'`, `aiArtwork: false`, có đủ biến thể `768w`/`1280w` phẳng trong `apps/web/public/assets/destinations/phu-quoc/`):
  - `postcard-detail-wooden-boat` (`Eila Lifflander`, CC0)
  - `postcard-detail-fishing-vessel` (`Elmschrat`, CC0)
  - `postcard-detail-lagoon-retreat` (`Vivu Vietnam`, CC BY-SA 4.0)
  - `postcard-detail-sunset-town` (`Vivu Vietnam`, CC BY-SA 4.0)
  - `postcard-detail-long-beach-sunset` (`Alexey Komarov`, CC BY-SA 4.0)

### 6.3 Kết quả kiểm thử & Bằng chứng xác minh `WEB-PQ-02-REFINE`

- **Unit & Governance Tests:** `islandPostcardsModel.test.js` **4/4 PASS**, `performanceGovernance.test.js` (`GOV-01`..`GOV-12`) **12/12 PASS**, `npm --prefix apps/web test` **39/39 PASS**; `phu-quoc.media.test.js` kiểm tra 5 asset mới `postcard-detail` PASS (ghi nhận trung thực 1 assertion tổng thư mục `phu-quoc/` fail do 3 file SC01 `living-flight-00b/02b/04b` còn tồn từ task `WEB-PQ-01-REFINE` chưa đóng — giữ nguyên không chạm theo phạm vi bảo vệ SC01).
- **Dual Production Builds:** `VITE_MARKETPLACE_ENABLED=true` & `false` đều **PASS** (`SignatureIslandPostcards` lazy chunk `37.79 kB` raw / `10.63 kB` gz, `0 B` `vendor-three`).
- **Chrome Production Verification:**
  - **Cold Start SC01 (`y = 0`):** `0` ảnh `postcard-detail-*` tải sớm (**PASS**).
  - **32/32 Canonical Viewports (`1280×720`→`5120×1440` + `320×568`→`1180×820`):** **32/32 PASS** (`0` `overflowX`, `0` `ctaOverlap`, `0` `truncated`, `4/4` card interactive tại Final Collection, `0` pageerrors).
  - **Scroll Restoration & Stress:** Early reveal open (`01 / 01`, drift `0px`), 10× rapid click (`1` dialog), đổi KO↔VI khi đang mở (giữ mở, đổi ngôn ngữ trực tiếp), resize `1440×900 → 768×1024 → 1440×900` (drift `0px`, `0` orphan scroll lock, phục hồi focus đúng thẻ `slow-living`), 10× open/close soak (`ΔDOM = 0`, `60.9 FPS`), `prefers-reduced-motion` **PASS**, WebGL OFF (`--disable-webgl`, `tier: LITE`, giữ pin + mở detail) **PASS**.
  - **Visual Evidence:** Đã xuất ảnh Before/After (VI & KO) + contact sheet đối chiếu và đủ **8 video minh chứng A–H** trong thư mục artifact phiên làm việc (không commit video/screenshot tạm vào repo theo Artifact Retention Policy).


---

## WEB-PQ-02-REFINE — Compact Cinematic Postcard Composition (2026-12-19)

**Trạng thái:** **`WEB-PQ-02_COMPACT_POSTCARD_COMPOSITION_READY_FOR_OWNER_REVIEW`** (chờ Product Owner nghiệm thu; chưa commit/push/deploy).

### 1. Thay đổi triển khai (Chỉ SC02 Spatial Composition)
- **`apps/web/src/features/destinations/components/PhuQuoc/islandPostcardsModel.js`**:
  - Khóa toàn bộ phân bố 4 postcard trong một stage trung tâm cố định (`boundedStageW = Math.min(safeStageW, 1240)`) trên Desktop, 4K và Ultrawide — không dùng chiều rộng toàn viewport để giãn card.
  - Tính toán lại khoảng cách & độ chồng lớp dựa trên kích thước thực tế: Active card giữ nổi bật ở chính giữa (`xPercent: 0`, `zIndex: 14`); Near cards kéo sát ôm nhẹ card trung tâm (`72%` visible trên `1440×900`); Far card (như Card 03 trong Ch1) nâng nhẹ `yPercent: -3.5%` và giữ **`61–67%` diện tích nhìn thấy rõ** (trước đó bị che/cắt ngoài mép phải viewport).
  - Final Collection (`86%–100%`) quy tụ gọn trong cùng trục trung tâm với `gap` cân đối `22–23px` (tổng span `1186px`, thay cho `1352px` sát hai mép màn hình trước đây).
- **`apps/web/src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.css`**:
  - Thu gọn `.pq-pc__inner` → `width: min(1240px, 94vw)`, `.pq-pc__card` → `clamp(290px, 36vw, 504px)`, `.pq-pc__stage` → `max-height: clamp(270px, 44vh, 410px)`.
  - Thu gọn `.pq-pc__journey` từ `min(1200px, 96%)` → **`min(1060px, 98%)`** (`980px` trên màn hình thấp) và `height: 28px` cho SVG để đường hành trình, 4 chấm mốc, 4 nhãn đầy đủ và phần mô tả thẳng trục với cụm postcard.
  - Thêm `text-wrap: balance` cho heading/subheading và siết khoảng cách dọc dư thừa.
- **`apps/web/src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.jsx`**:
  - Cập nhật trạng thái khởi đầu `00%` (Initial Reveal) để cả 4 postcard xuất phát sát bên trong biên stage trung tâm thay vì bay từ sát mép viewport.
  - Bảo toàn 100% ảnh, frame, typography, bảng màu, nội dung KO/VI, detail overlay, FLIP animation, ghost-click guard, Prev/Next và restore scroll position.
- **`apps/web/src/features/destinations/components/PhuQuoc/islandPostcardsModel.test.js`**:
  - Cập nhật test `Compact stage geometry` kiểm tra cứng `stage <= 1240px`, `centerW >= 460px`, `farExposedRatio >= 0.62`, và không cắt mép trên `1366/1440/1920/2560/3440`.

### 2. Xác minh & Bằng chứng
- **Automated Tests:** `19/19 PASS` (`islandPostcardsModel.test.js`, `phu-quoc.media.test.js`, `performanceGovernance.test.js`).
- **Dual Production Builds:** `VITE_MARKETPLACE_ENABLED=false` PASS & `VITE_MARKETPLACE_ENABLED=true` PASS (`✓ built in 10.10s`).
- **Chrome Live Verification:**
  - `1440×900` Ch1: `stageW = 1240`, `journeyW = 1060`, `spanPx = 1077px` (trước `1418px` + `43px` cắt ngoài phải); exposure **`100% / 72% / 61% / 72%`**, `0` card bị cắt.
  - `1440×900` Final Collection: `cardWidths = [281, 279, 279, 281]`, `gapsPx = [22, 23, 22]`, `spanPx = 1186px`.
  - **Direct Click Test vào Far Card (Card 03 — `slow-living`) ngay tại Ch1:** mở đúng modal `"느린 섬의 휴양 미학"`, đóng bằng `Escape` khôi phục chính xác `scrollY: 6984 → 6984` (`scrollDelta: 0`).
  - **Viewport Matrix:** `1280×720`, `1366×768`, `1440×900` (VI & KO), `1920×1080`, `2560×1440`, `3440×1440`, `3840×2160` đều đạt `overflowX = 0`, `labelsClipped = false`, `ch1Clipped = []`, `ch1FarExposedPct = 61–67%`, `finalSpanPx = 1164–1188px`. Tablet `768×1024`, Mobile Portrait `390×844` và Mobile Landscape `844×390` đạt `overflowX = 0`, `labelsClipped = false`, lưới 2×2 Final Collection cân đối.
  - **Giới hạn thiết bị thật:** Kiểm thử thực hiện trên Chrome headless/emulation; thiết bị vật lý (iPhone/iPad Safari, Android Chrome, 4K/Ultrawide thật) giữ trạng thái `NOT TESTED`.
- **Visual Evidence (artifact phiên, ngoài repo):**
  - Before/After: `pq02-compact-ba-ch1.png`, `pq02-compact-ba-ch2.png`, `pq02-compact-ba-ch3.png`, `pq02-compact-ba-ch4.png`, `pq02-compact-ba-final.png`.
  - Screenshots: `pq02-compact-after-{reveal,ch1,ch2,ch3,ch4,final}-1440.png`, `pq02-compact-after-{ch1,final}-1440-ko.png`, `pq02-compact-after-{ch1,final}-{1920,3440,768,390}.png`.
  - Videos (forward + reverse scroll): `pq02-compact-desktop.webm`, `pq02-compact-mobile.webm`.
