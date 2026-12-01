# Report DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1

## Status
- **Task ID:** `DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1`
- **Owner:** `WEB_AGENT`
- **Trạng thái:** `REVIEW` (`COMPLETE_WITH_LIMITATIONS` — sẵn sàng demo nghiệm thu desktop/mobile trên preview nội bộ; giữ fail-closed đối với nội dung biên tập mẫu và commerce fixture trên bản build production).

## Delivered
1. **Compact Navbar 4 mục riêng cho Đà Nẵng** (không ảnh hưởng Navbar Hà Nội):
   - Cập nhật nhánh `'da-nang'` trong [destinationNav.config.js](../../../apps/web/src/features/destinations/data/destinationNav.config.js) và từ khóa song ngữ tại [ko.json](../../../apps/web/src/locales/ko.json) / [vi.json](../../../apps/web/src/locales/vi.json) còn đúng 4 mục:
     1. `다낭 탐방` / `Khám phá` → `#discover`
     2. `추천 일정` / `Lịch trình` → `#itinerary`
     3. `트래블 저널` / `Blog` → `#journal`
     4. `맞춤 상담` / `Tư vấn` → hành động mở tư vấn tại chỗ (`action: 'consultation'`, `isHighlight: true`).
   - Lược bỏ badge `100% 프라이빗 투어 / Tour Riêng 100%` và nút CTA phải trùng lặp trên Đà Nẵng trong [DestinationHeader.jsx](../../../apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx) và [DestinationHeader.css](../../../apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css); giữ nguyên Logo, tên điểm đến, `KO/VI` switcher và thanh scroll progress. Hà Nội giữ nguyên đủ 6 mục điều hướng và nút CTA riêng.
2. **Section 11 `DaNangTravelJournal` & cấu trúc 13 sections tại `/destinations/da-nang`**:
   - Kiểm tra hiện trạng source `apps/web/src/`: chưa có hệ thống `/blog` độc lập để tái sử dụng (chỉ có modal review khách hàng ở Homepage và thẻ điểm dừng hành trình). Do đó triển khai mô-đun tạp chí chuyên biệt [DaNangTravelJournal.jsx](../../../apps/web/src/features/destinations/components/DaNang/Journal/DaNangTravelJournal.jsx), [DaNangTravelJournal.css](../../../apps/web/src/features/destinations/components/DaNang/Journal/DaNangTravelJournal.css) và [daNangJournal.data.js](../../../apps/web/src/features/destinations/components/DaNang/Journal/daNangJournal.data.js).
   - Thiết kế **Travel Magazine / Editorial Spread** bất đối xứng (`1` Cover Essay tiêu điểm bên trái + `3` bài biên tập đánh số `02–04` phân tách bằng đường kẻ mảnh bên phải, kèm trình đọc bài viết tại chỗ hỗ trợ `Lenis` pause/resume, `inert`, `Escape`, focus trap và chuyển đổi `KO ↔ VI` tức thời — hoàn toàn khác biệt với 4 bố cục Commerce và không tạo bất kỳ route `/blog/*` giả nào).
   - Ghép đủ **13 sections** theo đúng thứ tự duyệt trong [DaNangExperiencePage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx): `01 #hero` → `02 #discover` → `03 #accommodation` → `04 #private-packages` → `05 #attractions` → `06 #daily-tours` → `07 #culinary` → `08 #vouchers` → `09 #itinerary` → `10 #essentials` → `11 #journal` (`DaNangTravelJournal`) → `12 CustomerStories` (ẩn sạch khi chưa có review xác thực) → `13 #trip-builder`.
   - Áp dụng chung cơ chế kiểm duyệt `resolveVisibilityContext` từ `publicationPolicy.js`: các bài viết mẫu (`publicationStatus: 'PREVIEW'`, `isSampleEditorial: true`) chỉ hiển thị trong môi trường preview nội bộ và tự động ẩn hoàn toàn (`null`) trên bản build production mặc định; `DestinationHeader` đồng thời tự ẩn mục `#journal` khi section không mount để đảm bảo `0` liên kết chết.
3. **Cập nhật Kế hoạch & Lộ trình Task 07.1–07.3**:
   - Bổ sung mục **§34 Addendum — Task 05.1 & Task 07 Roadmap** vào [DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md](../../audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md) và cập nhật lộ trình `Task 07.1` (Shared Consultation System), `Task 07.2` (Dedicated `/consultation` Page), `Task 07.3` (Website-wide Consultation Integration) tại [ROADMAP.md](../../ROADMAP.md).

## Verification
- **Commerce Unit & Interaction Tests:** `node --test apps/web/src/features/commerce/commerceFoundation.test.js apps/web/src/features/commerce/commerceInteraction.test.js` → **31/31 PASS**.
- **Customer Web Regression Suite:** `npm run test --workspace @superez/web` → **39/39 PASS**.
- **Locale & Contract Validation:** `npm run validate:locales` (`435` global keys + `472` Da Nang keys) & `npm run validate:contracts` (`4` v1 artifacts) → **PASS**.
- **Production Bundle Build:** `npm run build:web` → **PASS** (`7.91s`, `0` lỗi).
- **Real Browser Chromium E2E (`J01–J05`):**
  - `J01`: Xác nhận đúng 4 mục Compact Navbar song ngữ `KO/VI`, đã bỏ badge `Tour Riêng 100%` và nút CTA trùng lặp trên Đà Nẵng, đúng thứ tự 13 sections (`12` section hiển thị + `#stories` ẩn) và `0` thẻ `<a href>` giả trong `#journal`.
  - `J02`: Bấm `추천 일정` → `#itinerary`, bấm `트래블 저널` → `#journal`; bấm `맞춤 상담` mở modal tư vấn tại chỗ với `destinationId = 'da-nang'` và giữ nguyên tuyệt đối `window.scrollY`.
  - `J03`: Mở/đóng trình đọc bài viết Editorial Reader bằng `Escape` bảo toàn `scrollY`, trả focus đúng nút gốc, giữ nguyên thực thể `<canvas>` WebGL trong `#discover` và không gây hồi quy Commerce Quick Preview.
  - `J04`: Không tràn ngang trên `375px`, `768px`, `920px`, `1024px`, `1440px`, `1920px`; Mobile Drawer tại `390x844` hiển thị đúng 4 mục đánh số và không lặp nút tư vấn ở đáy drawer.
  - `J05`: Hà Nội (`/destinations/ha-noi`) giữ nguyên 6 mục nav và nút CTA riêng; Homepage `/` dọn sạch pin-spacer; bản build production (`apps/web/dist`) tự ẩn toàn bộ bài mẫu `#journal` và fixture Commerce (`0` rò rỉ nội dung mẫu, Navbar tự rút gọn còn `다낭 탐방 · 추천 일정 · 맞춤 상담`, `0` request `/api/v1/leads`, `0` page error).

## Limitations
- Bốn bài biên tập trong `DaNangTravelJournal` hiện mang trạng thái `PREVIEW` (`isSampleEditorial: true`), chỉ hiển thị ở môi trường preview nội bộ (`DEV` hoặc `VITE_ENABLE_COMMERCE_PREVIEW=true`) và tự động ẩn trên production cho đến khi ban biên tập phê duyệt nội dung xuất bản chính thức.
- Ở `Task 05.1`, mục `맞춤 상담 / Tư vấn` mở modal tư vấn tại chỗ hiện hành của trang Đà Nẵng; việc hợp nhất `QuickConsultationForm` (hiện đang gắn riêng cho Hà Nội) thành hệ thống dùng chung toàn nền tảng thuộc phạm vi **Task 07.1–07.3** sau khi đánh giá và phối hợp cùng `ADMIN_LEAD`.

## Demo
- **Demo URL (Local Dev Preview đang chạy sẵn):** `http://127.0.0.1:3000/destinations/da-nang`
- **Deep-link Travel Journal:** `http://127.0.0.1:3000/destinations/da-nang#journal`
- **Checklist nghiệm thu Desktop & Mobile:**
  1. Kiểm tra thanh Compact Navbar trên đầu trang chỉ gồm Logo + `다낭`, 4 mục (`다낭 탐방`, `추천 일정`, `트래블 저널`, `맞춤 상담`) và nút chuyển `KO / VI` (không còn badge phụ hay nút CTA thứ hai).
  2. Bấm `트래블 저널` (`Blog`) để cuộn tới Section 11 `다낭 트래블 저널`, bấm `"에디토리얼 전문 읽기"` hoặc một trong 3 bài phụ `02–04` để mở trình đọc bài viết tại chỗ và thử chuyển `KO ↔ VI`.
  3. Tại vị trí đang xem dở giữa trang, bấm `맞춤 상담` (`Tư vấn`) trên Navbar để xác nhận cửa sổ tư vấn mở ngay tại chỗ với điểm đến `다낭` đã chọn sẵn mà không làm nhảy vị trí cuộn.
  4. Thu nhỏ trình duyệt xuống kích thước Mobile (`390x844`) để kiểm tra bố cục một cột của Travel Journal và menu hamburger 4 mục.
  5. Kiểm tra nhanh `/destinations/ha-noi` để xác nhận Navbar 6 mục của Hà Nội không bị thay đổi.

## Handoff / Next Step
- **Handoff liên quan:** Không yêu cầu Backend/Admin handoff ở `Task 05.1`. Trước khi triển khai `Task 07.1` (Shared Consultation System), cần đánh giá kiến trúc và phối hợp với `ADMIN_LEAD` nếu có bất kỳ đề xuất thay đổi nào tới API, `@superez/contracts` hoặc lead lifecycle.
- **Bước tiếp theo:** Dừng tại trạng thái `REVIEW`, chờ Product Owner / `WEB_LEAD` nghiệm thu `Task 05.1` trước khi mở **Task 06** (Final QA, Accessibility & Release Gate).

Cập nhật báo cáo chính hiện có khi resume, recovery hoặc remediation. Xem [quy tắc quản trị tài liệu](../../../AGENTS.md#quản-trị-tài-liệu).
