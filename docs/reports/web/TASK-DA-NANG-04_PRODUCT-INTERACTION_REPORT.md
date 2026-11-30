# Report `DA_NANG_CONTEXTUAL_COMMERCE_TASK_04`

## Status
- **Task ID:** `DA_NANG_CONTEXTUAL_COMMERCE_TASK_04` — *Product Interaction (Shared Commerce)*
- **Owner:** `WEB_AGENT`
- **Task Status:** `REVIEW` (`READY_FOR_LEAD_REVIEW` · dừng hoàn toàn trước `TASK_05`)
- **Last Updated:** `2026-11-30`

## Delivered
1. **Shared Product Quick Preview UI (`apps/web/src/features/commerce/components/`):**
   - `ProductQuickPreview.jsx` & `ProductQuickPreview.css` (100% scoped dưới tiền tố `.sez-qp`):
     - **Desktop (`>= 768px`):** Slide-over Drawer căn phải (`width: min(520px, 92vw)`, `height: 100dvh`).
     - **Mobile (`< 768px`):** Bottom Sheet công thái học (`max-height: 91dvh`, bo góc trên `24px`, grabber bar, sticky CTA footer tôn trọng `safe-area-inset-bottom`).
     - Hỗ trợ đầy đủ chọn gói dịch vụ (`SINGLE_SELECT`, `MULTI_ADDON`), tăng/giảm số khách người lớn/trẻ em, chọn khung chiều cao trẻ em (`HEIGHT_BANDS`), chọn hạng xe/chiều đi (`PER_VEHICLE`), chọn số lượng đơn vị (`PER_UNIT`), chọn ngày khởi hành dự kiến (`min = seoulToday()`), bảng chi tiết tạm tính từng hạng mục, cảnh báo dữ liệu minh họa và thông báo lý do `QUOTE_REQUIRED`.
     - Quản lý lifecycle overlay chuẩn mực: đặt `inert = true` trên phần tử nền ngang cấp, khóa `document.body.style.overflow = 'hidden'`, tạm dừng/khôi phục `Lenis` (`lenis.stop()` / `lenis.start()`), `data-lenis-prevent` trên vùng cuộn nội bộ, focus trap `Tab` / `Shift+Tab`, đóng bằng `Escape` / backdrop click, bảo toàn vị trí cuộn (`scrollY`) và trả focus về đúng nút kích hoạt (`{ preventScroll: true }`).
     - Tôn trọng `@media (prefers-reduced-motion: reduce)` và kiểm tra fail-closed `isProductVisible()` (ẩn hoàn toàn dữ liệu mẫu ở chế độ mặc định `PUBLIC`).
2. **State & Scroll Restoration Hook (`apps/web/src/features/commerce/hooks/useCommerceQuickPreview.js`):**
   - Quản lý trạng thái lựa chọn theo khóa `product.id` (`selectionsByProductId`), bảo toàn 100% tùy chọn, số lượng khách, khung chiều cao trẻ em, ngày khởi hành và tổng tiền KRW khi chuyển đổi ngôn ngữ `KO ↔ VI` hoặc đóng/mở lại cùng sản phẩm trong phiên.
   - Chặn mở Quick Preview đối với sản phẩm không hiển thị theo `publicationPolicy` (`PUBLIC` mode).
3. **Consultation Adapter (`apps/web/src/features/commerce/adapters/commerceConsultationAdapter.js`) & Targeted Prefill (`apps/web/src/context/ConsultationContext.jsx`):**
   - Ánh xạ dữ liệu sản phẩm, tùy chọn và tổng tạm tính sang `ConsultationContext.openNewConsultation(options)` tương thích 100% với `@superez/contracts` (`ENTRY_SOURCES`: `'signature-journey'` / `'premium-services'`, `KNOWN_DESTINATIONS`, `isValidCalendarDate`, `seoulToday`), giới hạn tóm tắt `<= 900` ký tự NFC sạch ký tự điều khiển và tự động gắn nhãn `[예시 상품 상담 / 참고 견적]` / `[Tư vấn sản phẩm minh họa / Báo giá tham khảo]` cho fixture.
   - Chỉnh sửa có mục tiêu tại `apps/web/src/context/ConsultationContext.jsx` để nhận `options.departureDate` hợp lệ (`isValidCalendarDate`), giữ nguyên hành vi mặc định `''` cho toàn bộ caller cũ (100% backward compatible).
4. **Automated Interaction Tests (`apps/web/src/features/commerce/commerceInteraction.test.js`):**
   - Bổ sung `5` nhóm kiểm thử chuyên sâu (`I01–I05`) bên cạnh `26` kiểm thử nền tảng (`S01–A01`), tổng cộng `31` ca kiểm thử tự động trong `features/commerce/`.

## Verification

| Hạng mục kiểm tra | Lệnh / Phương thức | Kết quả | Bằng chứng tóm tắt |
|---|---|---|---|
| **Commerce Foundation & Interaction Unit Tests** | `node --test apps/web/src/features/commerce/commerceFoundation.test.js apps/web/src/features/commerce/commerceInteraction.test.js` | **PASS** | `31/31` PASS (`0` FAIL, `138.8ms`) — bao phủ cả 5 mô hình giá, đồng bộ chiều cao trẻ em, bảo toàn `KO ↔ VI`, giới hạn `<= 900` ký tự NFC, khóa `PUBLIC` fail-closed và audit scope `.sez-qp` |
| **Customer Web Regression Suite** | `npm run test --workspace @superez/web` | **PASS** | `39/39` PASS (`0` FAIL) — xác nhận không hồi quy `consultationModel`, `consultationIntegration` và localization |
| **KO/VI Locale Parity & Contracts** | `npm run validate:locales && npm run validate:contracts` | **PASS** | Global UI (`429` keys), Da Nang (`472` keys) và `4` contract artifacts v1 đều PASS |
| **Production Bundle Build** | `npm run build:web` | **PASS** | `vite build` (`1770` modules) biên dịch sạch sẽ, `0` lỗi |
| **Isolated Browser Interactive E2E (Chromium)** | Harness React client cô lập ngoài repo (cổng loopback tạm thời, không chạm `:3000`/`:3103`/`:4302`) | **PASS** | `7/7` kịch bản E2E PASS: (1) `PUBLIC` render `0` DOM node; (2) Desktop Drawer `520px`, `Lenis` dừng, nền `inert`, khóa `body`; (3) Tính giá động `5` người lớn + `1` trẻ em (`100–139cm`) + gói Resort = `4,620,000원`; (4) Đổi `KO ↔ VI` giữ nguyên 100% lựa chọn & tổng `4.620.000 KRW`; (5) `Shift+Tab` focus trap + `Escape` khôi phục `scrollY = 1121`, mở lại `Lenis`, trả focus về đúng card trigger; (6) Chuyển tiếp mở `QuoteModal` điền sẵn `6~10명`, `4박 5일`, `2027-01-15`, ghi chú mẫu với **`0` HTTP/API request**; (7) Mobile Bottom Sheet (`390px` & `375px`, bo góc `24px`, không tràn ngang) tính đúng xe sân bay khứ hồi `38,000원` |
| **Git Whitespace & Scope Audit** | `git diff --check` | **PASS** | Exit `0`; không sửa bất kỳ tệp Admin, Backend, shared contracts hay trang Đà Nẵng nào |

## Limitations
- Chưa gắn `ProductQuickPreview` và 4 Commerce sections vào `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx` (thuộc phạm vi `TASK_05` theo đúng lộ trình 6 bước).
- Chưa có route trang chi tiết sản phẩm (PDP) trong `App.jsx` nên `detailRoute === null` và liên kết PDP phụ được ẩn an toàn.
- Trên Đà Nẵng, `QuoteModal` mở ở chế độ xem trước (`LegacyQuoteForm`, không gửi lead thật lên server); mọi fixture chỉ hoạt động khi truyền ngữ cảnh preview nội bộ hợp lệ.

## Demo
- Trang public local `http://127.0.0.1:3000/destinations/da-nang` được giữ nguyên vẹn (không mở public preview route mới).
- Đã trích xuất 4 ảnh chụp bằng chứng tương tác trình duyệt thực tế từ isolated Chromium harness (Desktop Drawer `KO`, Desktop Drawer `VI`, `QuoteModal` prefill kèm `departureDate`, và Mobile Bottom Sheet `390x844`) lưu ngoài Git working tree để phục vụ review của `WEB_LEAD` / Product Owner.

## Handoff / Next Step
- **Backend / Contract Handoff:** Không phát sinh yêu cầu thay đổi API hay `@superez/contracts`.
- **Next Step:** Chờ `WEB_LEAD` / Product Owner review `DA_NANG_CONTEXTUAL_COMMERCE_TASK_04` (`REVIEW`) và giao **`DA_NANG_CONTEXTUAL_COMMERCE_TASK_05 — Da Nang Page Integration`** (ghép cây 12 sections, cập nhật Quick Navigation 7 neo gồm `#essentials`, đồng bộ anchor Footer Đà Nẵng và kiểm chứng GSAP/ScrollTrigger/WebGL).
