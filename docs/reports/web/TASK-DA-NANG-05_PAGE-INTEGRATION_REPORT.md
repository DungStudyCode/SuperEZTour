# Report DA_NANG_CONTEXTUAL_COMMERCE_TASK_05

## Status
- **Task ID:** `DA_NANG_CONTEXTUAL_COMMERCE_TASK_05`
- **Owner:** `WEB_AGENT`
- **Trạng thái:** `REVIEW` (`COMPLETE_WITH_LIMITATIONS` — sẵn sàng demo nghiệm thu trên dev preview nội bộ; giữ fail-closed đối với fixture trên bản build production cho tới khi có catalog xác thực thương mại).

## Delivered
1. **Tích hợp 12 sections chuẩn hóa tại `/destinations/da-nang`** trong [DaNangExperiencePage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx):
   - Thứ tự thực tế: `01 #hero` (`AirplanePortalScene`, bảo toàn `#hero-portal` nội bộ) → `02 #discover` (`FlyThroughScene`) → `03 #accommodation` (`Accommodation3DScene`) → `04 #private-packages` (`DaNangPrivatePackages`) → `05 #attractions` (`Interactive3DMap`) → `06 #daily-tours` (`DaNangDailyTours`) → `07 #culinary` (`CulinaryFilmScene`) → `08 #vouchers` (`DaNangVouchers`) → `09 #itinerary` (`ItineraryStickyTimeline`) → `10 #essentials` (`DaNangEssentials`) → `11 CustomerStories` (`storiesData={[]}`, tự ẩn sạch) → `12 #trip-builder` (`TripBuilderMorph`) + `DestinationFooter` + `DaNangCommerceOverlay`.
   - Gỡ mount 6 scene phụ trùng lặp khỏi JSX Đà Nẵng mà **không sửa/xóa** source gốc trên đĩa (`CinematicEndingScene` trên Hà Nội vẫn hoạt động nguyên vẹn).
2. **Cô lập state tương tác bằng `DaNangCommerceHost`** tại [DaNangCommerceHost.jsx](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx):
   - Tách `DaNangCommerceSectionSlot` (chỉ nhận callback tham chiếu ổn định) và `DaNangCommerceOverlay` (giữ toàn bộ state `useCommerceQuickPreview` + `ProductQuickPreview`), đảm bảo đóng/mở Drawer / Bottom Sheet hoặc đổi tùy chọn không bao giờ làm re-render hay reset `<canvas>` WebGL / GSAP ScrollTrigger.
   - Đóng `ProductQuickPreview` trước một nhịp macrotask rồi mới mở `QuoteModal` khi chuyển tiếp tư vấn, bảo toàn vòng đời `Lenis`, `document.body.style.overflow`, thuộc tính `inert` và trả focus đúng về thẻ sản phẩm gốc khi đóng modal.
   - Phân giải `visibilityContext` chỉ dựa trên cờ môi trường tin cậy (`import.meta.env.DEV` hoặc `VITE_ENABLE_COMMERCE_PREVIEW === 'true'`); bản build production mặc định (`npm run build:web`) luôn về `PUBLIC` fail-closed.
3. **Đồng bộ Quick Navigation 7 mục, Header, Footer, URL `#hash` và Back/Forward**:
   - Cập nhật riêng nhánh `'da-nang'` trong [destinationNav.config.js](../../../apps/web/src/features/destinations/data/destinationNav.config.js) và bổ sung đầy đủ khóa song ngữ `KO/VI` tại [ko.json](../../../apps/web/src/locales/ko.json) / [vi.json](../../../apps/web/src/locales/vi.json) (`discover`, `private-packages`, `attractions`, `daily-tours`, `vouchers`, `essentials`, `trip-builder`).
   - Nâng cấp [DestinationHeader.jsx](../../../apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx) và [DestinationHeader.css](../../../apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css): lọc động theo các section đang mount thực tế trong DOM (`MutationObserver`), đồng bộ `history.pushState` / `popstate` / `hashchange`, xử lý deep-link `#hash` khi mở trang (tự gỡ hash ẩn như `#stories` hoặc `#essentials` ở chế độ `PUBLIC`), tôn trọng `prefers-reduced-motion`, ẩn hotline chưa xác minh trên Đà Nẵng và co giãn gọn cho 7 mục menu `375px–1920px`.
   - Cập nhật [DestinationFooter.jsx](../../../apps/web/src/features/destinations/components/DestinationFooter/DestinationFooter.jsx): ánh xạ các liên kết dịch vụ `02`, `03`, `04` của Đà Nẵng sang `#essentials` khi section hiển thị và tự động fallback sang `#trip-builder` khi ở chế độ `PUBLIC` fail-closed (giữ nguyên nhánh Hà Nội).

## Verification
- **Commerce Unit & Interaction Tests:** `node --test apps/web/src/features/commerce/commerceFoundation.test.js apps/web/src/features/commerce/commerceInteraction.test.js` → **31/31 PASS** (`0` fail).
- **Customer Web Regression Suite:** `npm run test --workspace @superez/web` → **39/39 PASS** (`0` fail).
- **Locale & Contract Validation:** `npm run validate:locales` (`433` global keys + `472` Da Nang keys) & `npm run validate:contracts` (`4` v1 artifacts) → **PASS**.
- **Production Bundle Build:** `npm run build:web` → **PASS** (`5.01s`, `0` lỗi).
- **Real Browser Chromium E2E (`E01–E06`):**
  - `E01`: Xác nhận đúng thứ tự 11 section hiển thị + `#stories` ẩn + 6 scene phụ không còn trong DOM + deep-link lạnh `/destinations/da-nang#daily-tours` tự cuộn đúng vị trí.
  - `E02`: Xác nhận đủ 7 mục Quick Nav song ngữ `KO/VI`, cập nhật `#hash`, `Back/Forward` trình duyệt, tự xóa hash ẩn `#stories` và `0` liên kết chết ở Footer.
  - `E03`: Đánh dấu thực thể `<canvas>` WebGL trong `#discover`, mở Quick Preview Drawer, tăng khách `4 → 5` người lớn, chọn ngày `2027-05-20`, đóng bằng `Escape` → `<canvas>` giữ nguyên instance (không remount/reset), `scrollY` bảo toàn, chuyển `KO ↔ VI` giữ nguyên lựa chọn & tổng tiền KRW (`2,550,000원`), chuyển tiếp sang `QuoteModal` điền sẵn điểm đến/ngày đi/ghi chú minh họa và đóng lại trả focus đúng thẻ gốc; **`0` request `/api/v1/leads`**.
  - `E04`: Kiểm tra responsive `375px`, `768px`, `1024px`, `1440px`, `1920px` (`scrollWidth <= innerWidth`) và Mobile Bottom Sheet tại `390x844`.
  - `E05`: Điều hướng `/destinations/da-nang` → `/` (Homepage) → `/destinations/ha-noi` (Hà Nội giữ đủ 6 mục nav và `#final-cta`, không rò rỉ Commerce Đà Nẵng, `0` pin-spacer thừa).
  - `E06`: Phục vụ bản build production `apps/web/dist` → `0` fixture hiển thị, Header tự rút gọn còn 3 mục thật (`다낭 탐방`, `주요 명소`, `맞춤여행 문의`), Footer tự chuyển `02–04` về `#trip-builder`, `0` console/page error.

## Limitations
- Toàn bộ 16 sản phẩm Đà Nẵng hiện là dữ liệu minh họa (`isIllustrative: true`, `publicationStatus: 'PREVIEW'`), chỉ hiển thị trong môi trường preview nội bộ (`DEV` hoặc `VITE_ENABLE_COMMERCE_PREVIEW=true`) và tự động ẩn hoàn toàn trên bản build production mặc định cho đến khi Product Owner cung cấp bảng giá/sản phẩm xác thực thương mại.
- Live intake `/api/v1/leads` của Đà Nẵng và live booking/checkout/PDP vẫn đóng theo đúng chính sách hiện hành; nút hành động trong Quick Preview chỉ mở `QuoteModal` với bản nháp tư vấn tại trình duyệt.
- Section `CustomerStories` (`11`) đang truyền mảng rỗng cho tới khi có đánh giá khách Hàn Quốc đã xác thực.

## Demo
- **Demo URL (Local Dev Preview đang chạy sẵn):** `http://127.0.0.1:3000/destinations/da-nang`
- **Deep-link thử nhanh:** `http://127.0.0.1:3000/destinations/da-nang#private-packages` · `http://127.0.0.1:3000/destinations/da-nang#daily-tours` · `http://127.0.0.1:3000/destinations/da-nang#essentials`
- **Checklist nghiệm thu dành cho Product Owner:**
  1. Mở `http://127.0.0.1:3000/destinations/da-nang`, kiểm tra thanh Header hiển thị 7 mục Quick Navigation tiếng Hàn (`다낭 탐방`, `단독 패키지`, `주요 명소`, `데이투어`, `미식 · 스파`, `여행 필수템`, `맞춤여행 문의`) và chuyển thử `KO / VI`.
  2. Bấm lần lượt các mục trên Quick Navigation, kiểm tra cuộn mượt đúng section, đổi `#hash` trên thanh địa chỉ và bấm nút `Back` / `Forward` của trình duyệt.
  3. Tại `단독 패키지`, `데이투어`, `미식 · 스파` và `여행 필수템`, bấm mở thẻ sản phẩm để kiểm tra Desktop Drawer (hoặc thu hẹp màn hình `< 768px` để xem Mobile Bottom Sheet), đổi số lượng khách/tùy chọn/ngày đi và chuyển đổi `KO ↔ VI` để xác nhận giữ nguyên lựa chọn & giá KRW tạm tính.
  4. Bấm `"선택 구성으로 상담 문의"` trong Drawer để kiểm tra `QuoteModal` mở ra với thông tin điểm đến Đà Nẵng, ngày khởi hành và tóm tắt cấu hình đã điền sẵn, sau đó đóng modal và kiểm tra trang cuộn tiếp mượt mà.
  5. Bấm logo Super EZ Tour trên Header để về Trang chủ `/` và chuyển sang `/destinations/ha-noi` để xác nhận hai trang hoạt động bình thường.

## Handoff / Next Step
- **Handoff liên quan:** `DOC-GOV-V1-WEB` đã chuyển sang `CLOSED` trong [.agents/HANDOFF.md](../../../.agents/HANDOFF.md). Không phát sinh yêu cầu Backend/Admin handoff mới.
- **Bước tiếp theo:** Chờ Product Owner / `WEB_LEAD` review và nghiệm thu demo Task 05 trước khi cấp phép mở **Task 06** (Final QA, Accessibility & Release Gate).

Cập nhật báo cáo chính hiện có khi resume, recovery hoặc remediation. Xem [quy tắc quản trị tài liệu](../../../AGENTS.md#quản-trị-tài-liệu).
