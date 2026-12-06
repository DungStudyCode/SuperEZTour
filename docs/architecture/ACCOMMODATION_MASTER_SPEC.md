# TPMS Accommodation V1 — Master Specification

ADMIN_AGENT · Stage 00 · 2026-11-30 · Draft for review

> **Phạm vi triển khai hiện hành:** [ACC-02 · Simplified Accommodation V1](#acc-02--accommodation-business-spec--2026-12-05) theo quyết định mới nhất của Owner về tám tab Admin. Các mục TPMS trước ACC-02 dùng để truy vết.

## 4. Approved Scope — P01–P17

P01. Giữ đầy đủ 4 giao diện Customer và 8 giao diện Admin.

P02. Accommodation dùng chung toàn bộ 10 điểm đến, triển khai Đà Nẵng đầu tiên.

P03. Quản lý nội dung, hạng phòng, tiện nghi, ảnh, chính sách và nhà cung cấp.

P04. Wave 02 dùng giá bán nhập trực tiếp theo Room Type, Rate Plan và khoảng ngày; Backend tính giá đêm, số phòng, occupancy, phụ thu và tổng tiền.

P05. Tích hợp Trip Builder, Lead Snapshot và Admin CRM.

P06. Chưa triển khai booking, thanh toán và tồn phòng realtime.

P07. Master Specification và Requirements Traceability Matrix.

P08. Duyệt prototype Customer và Admin.

P09. Contract-First Development.

P10. Hai coding agent làm song song theo source ownership.

P11. Triển khai theo 10 giai đoạn và Stage Gates.

P12. Cross-Agent Review và Owner Acceptance từng mốc demo.

P13. Persist scope, checkpoint và evidence chống mất context.

P14. Pricing, Security, RBAC và E2E Integration QA.

P15. Bảo vệ Task 03 và công việc hiện tại của WEB_AGENT.

P16. Điều chỉnh roadmap để ưu tiên Accommodation Đà Nẵng.

P17. Production NO-GO cho đến khi launch gates được duyệt.

## 6. Master Specification — D00.2

Master Specification phải mô tả đầy đủ các giao diện sau.

### Customer — ACC-W01 đến ACC-W04

ACC-W01 — Accommodation Showcase:

- Section lưu trú cinematic Đà Nẵng.
- Featured accommodations.
- Category filters.
- Cover và cinematic background.
- Tên, hạng sao, địa điểm.
- Tiện nghi và highlights.
- Giá tham khảo từ.
- Liên hệ báo giá khi thiếu giá hợp lệ.
- Xem chi tiết.
- Trạng thái lựa chọn.
- Xem tất cả.
- Responsive carousel/grid.

ACC-W02 — Accommodation Explorer:

- Danh sách lưu trú theo điểm đến.
- Tìm kiếm.
- Lọc loại, sao, khu vực, giá, tiện nghi và nhu cầu.
- Sắp xếp.
- Pagination/load more.
- Loading/empty/error states.
- Giữ lựa chọn khi điều hướng.

ACC-W03 — Accommodation Detail:

- Gallery.
- Tổng quan.
- Địa chỉ và tọa độ.
- Highlights.
- Tiện nghi.
- Danh sách hạng phòng.
- Room images.
- Diện tích, giường, sức chứa, hướng nhìn.
- Bữa sáng.
- Check-in/out.
- Chính sách trẻ em, phụ thu, hủy phòng.
- Chọn hạng phòng.
- Drawer/modal và mobile full-screen.

ACC-W04 — Room Selection & Tour Summary:

- Chọn khách sạn và hạng phòng.
- Check-in/check-out.
- Số đêm, số phòng.
- Người lớn, trẻ em, độ tuổi khi cần.
- Room allocation và capacity validation.
- Nightly pricing breakdown.
- Phụ thu.
- Tổng dự kiến.
- Thêm, sửa, loại bỏ lựa chọn.
- Repricing.
- Trip Builder và Consultation integration.

Customer Specification chi tiết do WEB_LEAD review.

Không tự quyết định thiết kế Customer cuối cùng.

### Admin — ACC-A01 đến ACC-A08

ACC-A01 — Accommodation List:

- Danh sách khách sạn, resort, villa.
- Thống kê thực.
- Tìm kiếm và bộ lọc.
- Pagination.
- Tạo mới.
- Chỉnh sửa.
- Duplicate draft.
- Preview.
- Publish/unpublish/archive.
- Trạng thái nội dung và giá.
- Row actions.
- Không hard delete sản phẩm có lịch sử nghiệp vụ.

ACC-A02 — General Information & Content:

- Tên và slug.
- Destination.
- Accommodation type.
- Star classification.
- Brand.
- Địa chỉ và tọa độ.
- Card headline.
- Short description.
- Full description.
- Highlights.
- KO/VI translations.
- SEO metadata nếu phù hợp.
- Draft save và validation.

ACC-A03 — Media & Gallery:

- Cover image.
- Cinematic background.
- Property gallery.
- Room gallery.
- Upload/select media.
- Preview.
- Reorder.
- Alt text và caption.
- Source attribution và usage rights.
- File validation.
- Safe media removal.
- Orphan media handling.
- Storage lifecycle.

ACC-A04 — Room Type Management:

- Tạo, sửa, ẩn và archive hạng phòng.
- Tên KO/VI.
- Mô tả.
- Diện tích.
- Bed configuration.
- Adult capacity.
- Child capacity.
- Maximum occupancy.
- Hướng nhìn.
- Room amenities.
- Gallery.
- Rate plan associations.
- Display order.
- Room status.

ACC-A05 — Rate Plans & Pricing:

- Rate plans theo hạng phòng.
- Khoảng ngày hiệu lực.
- Giá ngày thường.
- Giá cuối tuần.
- Giá mùa cao/thấp điểm.
- Giá ngày đặc biệt.
- Khuyến mãi nếu nằm trong quy tắc đã duyệt.
- Giá bán nhập trực tiếp theo Room Type, Rate Plan và khoảng thời gian hiệu lực.
- Currency.
- Exchange-rate metadata.
- Phụ thu.
- Bữa sáng.
- Thuế/phí.
- Conflict detection.
- Pricing preview.
- Giá hết hiệu lực.
- Price history và audit.

ACC-A06 — Amenities & Policies:

- Shared amenity catalog.
- Property amenities.
- Room amenities.
- Check-in/check-out.
- Child policy.
- Extra bed policy.
- Cancellation policy.
- Meal policy.
- Additional notes.
- KO/VI translations.

ACC-A07 — Suppliers & Internal Information:

- Supplier identity.
- Contact information.
- Partner representative.
- Contract validity.
- Internal notes.
- Commission/discount terms.
- Payment terms.
- Private contract attachments.
- Restricted access.
- Không xuất hiện trong Public API.

ACC-A08 — Publishing & Display:

- Draft.
- Published.
- Unpublished/Archived semantics.
- Publish validation.
- Preview.
- Destination listing placement.
- Destination showcase placement.
- Homepage featured placement.
- Trip Builder placement.
- Display priority.
- Publication audit.
- Missing-price behavior.
- Customer visibility synchronization.

### Existing CRM Extension

ACC-I03 — Lead Detail Extension:

- Accommodation selection.
- Room type.
- Dates.
- Room quantity.
- Guest configuration.
- Nightly price breakdown.
- Estimated total.
- Currency.
- Immutable submission snapshot.
- Current price comparison.
- Availability pending confirmation.
- Existing lead authorization boundaries.

Không xây CRM mới.

### Approved Direction

- Korean-first.
- KO/VI content.
- KRW ưu tiên hiển thị.
- Shared catalog cho 10 điểm đến.
- Đà Nẵng triển khai đầu tiên.
- Giá dự kiến do Backend xác minh.
- Giá vốn và supplier data là internal.
- Lead snapshot giữ nguyên lịch sử.
- Không booking, payment hoặc realtime inventory.
- Không tự tạo giá khi thiếu dữ liệu hợp lệ.
- Nhân viên xác nhận tình trạng phòng và báo giá cuối cùng.



## D00.1 — Source Discovery

Phân loại dựa trên checkout hiện tại. Bằng chứng schema và grant lấy từ migration và test provisioning. Trạng thái DB đang chạy và quyền trên provider thuộc gate xác minh sau. Task 03 local đã đóng với 20/20 Owner Acceptance và production NO-GO theo [báo cáo 03.5](../reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#final-acceptance).

| Component | Phân loại | Bằng chứng, dependency và lý do |
|---|---|---|
| Fastify và namespace | REUSE | [app.ts](../../apps/api/src/app.ts) đăng ký public intake, health và prefix Admin V1. Kế thừa hooks, AJV nghiêm, error envelope và pool teardown. |
| Validation, lỗi và rate limit | EXTEND | [shared/errors.ts](../../apps/api/src/shared/errors.ts), [leads/routes.ts](../../apps/api/src/modules/leads/routes.ts), [shared/contracts.ts](../../apps/api/src/shared/contracts.ts). Thêm schema và mã lỗi catalog/estimate qua contract review. |
| Auth, RBAC và CSRF | REUSE | [admin/routes.ts](../../apps/api/src/modules/admin/routes.ts), [policy.ts](../../apps/api/src/modules/admin-leads/policy.ts) xác minh phiên, role, quyền đối tượng và version. Thẩm quyền Accommodation cần policy riêng trong role hiện có. |
| Giao dịch, idempotency và audit | EXTEND | [pool.ts](../../apps/api/src/database/pool.ts), [repository.ts](../../apps/api/src/modules/leads/repository.ts) dùng transaction và khóa theo key trước khi replay. [store.ts](../../apps/api/src/modules/admin-leads/store.ts) có scoped query, row lock và audit. Giữ pattern cho snapshot và publish. |
| Runtime và pools | REUSE | [env.ts](../../apps/api/src/config/env.ts), [app.ts](../../apps/api/src/app.ts), [Development](../guidelines/DEVELOPMENT.md). Pool mặc định tách pool managed Lead, Admin/Intake có gate production. Accommodation cần gate riêng và ngân sách kết nối. |
| Destination, kiểu chung và lịch | REUSE | [contracts/index.js](../../packages/contracts/index.js), [index.d.ts](../../packages/contracts/index.d.ts) cung cấp canonical destination IDs, date helpers và entry sources. Schema 001 lưu destination_id dạng text. Dùng danh sách canonical, xem xét bảng reference khi cần FK. |
| Catalog, room, rate, media, dịch, supplier | NEW | [migrations 001–006](../../apps/api/migrations/) chỉ có lead/private/consent/idempotency/activity/outbox, identity, CRM và notifications. Chưa có bảng catalog Accommodation trong migration được kiểm tra. |
| Lead và snapshot | EXTEND | [001](../../apps/api/migrations/001_lead_foundation.sql), [003](../../apps/api/migrations/003_lead_management_state.sql), [004](../../apps/api/migrations/004_lead_management_history.sql). FK tách dữ liệu private và lịch sử, trip preferences JSONB và closure snapshot hiện có phục vụ mục đích khác. Thêm selection snapshot bất biến qua đường intake mới. |
| Grants | EXTEND | [lead-role-grants.ts](../../apps/api/tests/support/lead-role-grants.ts) cấp quyền theo schema, bảng/cột và sequence. [Supabase runbook](../operations/SUPABASE.md) quy định vai trò migration riêng và khóa quyền anon. Thêm quyền TPMS tối thiểu và đối chiếu effective grants ở QA. |
| Admin shell, screen và role UI | EXTEND | [Shell.tsx](../../apps/admin/src/app/Shell.tsx), [main.tsx](../../apps/admin/src/main.tsx) có navigation responsive và role gate Nhân viên. Route hiện tập trung Dashboard/Lead/Nhân viên/Tài khoản/Thông báo. Thêm workspace Accommodation. |
| Admin bảng, form, modal, state | REUSE | [Leads.tsx](../../apps/admin/src/features/leads/Leads.tsx), [Employees.tsx](../../apps/admin/src/features/employees/Employees.tsx), [components.tsx](../../apps/admin/src/ui/components.tsx), [client.ts](../../apps/admin/src/api/client.ts). Dùng baseline table/filter, Pager, Modal, StateView, API client. Tabs, reorder và biểu mẫu nhiều nhóm cần bổ sung. |
| Admin Lead Detail và locale | EXTEND | [LeadDrawer.tsx](../../apps/admin/src/features/leads/LeadDrawer.tsx), [Records.tsx](../../apps/admin/src/features/leads/Records.tsx), [format.ts](../../apps/admin/src/ui/format.ts). Dùng drawer và nhãn Admin tiếng Việt. Giữ nội dung KO/VI và authorization theo lead. |
| Media Admin/API | NEEDS_DECISION | Inventory Admin/API và [infrastructure](../../infrastructure/) chưa xác minh được upload service, metadata registry hoặc private signed access. Supabase PostgreSQL không xác lập provider object storage. BR19–21 chặn thiết kế provider. |
| Automated tests | REUSE | [API integration](../../apps/api/tests/integration/), [unit](../../apps/api/tests/unit/), [Admin Playwright](../../apps/admin/tests/), [disposable guard](../../apps/api/tests/support/database-target-guard.ts). Tái dùng harness với fixture synthetic. |
| Web Commerce catalog và publication | EXTEND | [catalogRepository.js](../../apps/web/src/features/commerce/catalog/catalogRepository.js), [productSchema.js](../../apps/web/src/features/commerce/catalog/productSchema.js), [publicationPolicy.js](../../apps/web/src/features/commerce/catalog/publicationPolicy.js). Dùng fail-closed và mẫu adapter. Catalog fixture Đà Nẵng dùng internal preview, dữ liệu TPMS lấy từ API. |
| Web pricing và product actions | REPLACE | [priceCalculator.js](../../apps/web/src/features/commerce/pricing/priceCalculator.js) chỉ là calculator Web cho Commerce hiện tại. Thay vai trò tính giá Accommodation bằng API. [priceFormatter.js](../../apps/web/src/features/commerce/pricing/priceFormatter.js) và quote-required labels có thể dùng sau review. Giữ các caller cũ. |
| Web quick preview/consultation | EXTEND | [ProductQuickPreview.jsx](../../apps/web/src/features/commerce/components/ProductQuickPreview.jsx), [commerceConsultationAdapter.js](../../apps/web/src/features/commerce/adapters/commerceConsultationAdapter.js) có lựa chọn và tóm tắt special requests dạng text. Dùng pattern UI/prefill, lưu snapshot có cấu trúc qua contract mới. |
| Trip Builder và public intake V1 | EXTEND | [TripBuilderContext](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) có chọn service và state theo destination. [ConsultationContext](../../apps/web/src/context/ConsultationContext.jsx) build draft/payload. [V1 schema](../../packages/contracts/consultation/v1/request.schema.json) đóng additionalProperties, chưa có typed Accommodation selection. |
| Customer Discovery và UI review | BLOCKED | Các dòng Web trên chỉ là rà dependency. Handoff ACC-00-WEB chưa có Customer Discovery, yêu cầu và prototype review do Web xác nhận. |

## D00.3 — Business Rules Register

APPROVED gồm P01–P17 và Approved Direction ở đầu tài liệu. TECHNICAL_CONSTRAINT gồm V1 schema đóng, role scope của CRM, half-open interval là đề xuất BR09, giá server authoritative, dữ liệu private tách kênh, tiền dùng phép toán chính xác, khóa và transaction Postgres. Các phương án dưới đây phục vụ review. PO là Product Owner, AL là ADMIN_LEAD, WL là WEB_LEAD.

| ID | Vấn đề | Status | Phương án và trade-off | Recommendation | Ảnh hưởng | Quyết định |
|---|---|---|---|---|---|---|
| BR01 | Currency chuẩn | KRW_DISPLAY_APPROVED | Giữ currency của selling price đã nhập; Customer ưu tiên KRW khi có giá hợp lệ theo currency đó | Currency gốc phải được hiển thị đúng nếu không có giá KRW hợp lệ; nguồn FX và làm tròn vẫn theo BR02 | P04 | PO |
| BR02 | FX nguồn, hiệu lực, rounding | NEEDS_OWNER_DECISION | Rate nhập có audit chậm cập nhật; feed tự động thêm outage | Bảng tỷ giá có nguồn, as-of, expiry, rounding policy và version. Thiếu FX hợp lệ thì báo giá | P04 | PO + AL |
| BR03 | Precision/storage | PROPOSED | Integer minor units dễ kiểm tra; decimal linh hoạt hơn với FX | bigint minor units, decimal FX chính xác, string qua JSON | P04 | AL |
| BR04 | Thuế và phí | NEEDS_OWNER_DECISION | Inclusive dễ đọc; exclusive dễ so giá vốn | Flag per rate, breakdown thuế/phí, tránh tính hai lần | P04 | PO |
| BR05 | Thứ tự pricing | NEEDS_OWNER_DECISION | Priority thủ công linh hoạt nhưng khó audit; lớp cố định dễ giải thích | Candidate special > season > weekend > base, review ví dụ trước freeze | P04 | PO |
| BR06 | Overlap | NEEDS_OWNER_DECISION | Cấm mọi overlap hạn chế mùa; cho overlap cần tie-break | Cho override giữa lớp; cùng lớp và điều kiện giao nhau thì reject | P04 | PO + AL |
| BR07 | Cuối tuần | NEEDS_OWNER_DECISION | Fri/Sat hoặc Sat/Sun khác doanh thu | Cấu hình ngày ISO theo plan, xem fixture đề xuất Fri/Sat | P04 | PO |
| BR08 | Timezone | PROPOSED | Asia/Seoul tiện Customer; property zone đúng đêm địa phương | Ngày lưu trú theo IANA zone của property, Đà Nẵng Asia/Ho_Chi_Minh | P02/P04 | AL + PO |
| BR09 | Check-out | PROPOSED | Inclusive tính thêm đêm; half-open dễ xử lý liền kề | Check-in bao gồm, check-out loại trừ | P04 | PO |
| BR10 | Thiếu giá | APPROVED | Pricing Status phản ánh bán giá hợp lệ độc lập với Publication và Sales | Published + Closed vẫn hiển thị giới thiệu khi thiếu giá; tổng null, không tạo giá hoặc mở CTA bán. Hành vi quote-required và submit vẫn theo quyền bán và phê duyệt P05 | P04/P05 | PO |
| BR11 | Giới hạn đêm | NEEDS_OWNER_DECISION | Cap chung đơn giản; theo plan đúng hợp đồng | Min/max theo plan nếu có, thêm cap kỹ thuật cho estimate | P04 | PO + AL |
| BR12 | Room allocation | NEEDS_OWNER_DECISION | Auto assign tiện nhưng phức tạp; nhập theo phòng dễ xác minh | Explicit allocation, tổng khách khớp, kiểm cả trần adult/child/tổng | P04/P05 | PO + WL |
| BR13 | Nhóm tuổi trẻ | NEEDS_OWNER_DECISION | Toàn catalog đơn giản; theo policy đúng supplier | Brackets theo plan/policy, dùng tuổi lúc check-in, hỏi cách nhập ở prototype | P04 | PO + WL |
| BR14 | Extra bed/phụ thu | NEEDS_OWNER_DECISION | Phí gộp đơn giản; item hóa dễ giải thích | Rule riêng theo đêm/phòng/khách, capacity và stack phải duyệt | P04 | PO |
| BR15 | Giá đổi trước submit | NEEDS_OWNER_DECISION | Auto accept giảm bước; xác nhận lại rõ ràng | Server trả estimate mới công khai và yêu cầu confirm bằng attempt mới | P04/P05 | PO + WL |
| BR16 | Snapshot/version | PROPOSED | Reference-only trôi lịch sử; snapshot đầy đủ lớn hơn | JSON typed/versioned, immutable, lặp tên/giá public cần CRM | P05 | AL + WL |
| BR17 | Unpublish/archive | NEEDS_OWNER_DECISION | Ẩn ngay dễ kiểm soát; grace period giữ deep link | Rút public ngay, giữ lịch sử, revalidate selection; archive terminal trừ quyết định khác | P03/P05 | PO |
| BR18 | Draft trên published | NEEDS_OWNER_DECISION | Sửa live nhanh; revision riêng giữ chất lượng | Draft working revision, atomically swap khi publish | P03 | PO + AL |
| BR19 | Public media provider | NEEDS_OWNER_DECISION | Object storage + CDN dễ scale; disk local dễ demo | Chọn sau review cost, lifecycle, usage rights, delivery và vận hành | P03 | PO + AL |
| BR20 | Private storage | NEEDS_OWNER_DECISION | Cùng bucket dễ vận hành nhưng khó cô lập; bucket private tách mạnh | Private bucket riêng, server authorization, URL ngắn hạn, audit | P03/P14 | PO + AL |
| BR21 | Retention/xóa | NEEDS_OWNER_DECISION | Giữ dài hỗ trợ audit; giữ tối thiểu giảm nghĩa vụ | Policy riêng theo loại snapshot, audit, supplier và orphan/backup, theo gate Task 03 | P03/P05/P17 | PO |
| BR22 | Publish validation | PUBLISHED_CLOSED_APPROVED | Publication, Sales và Pricing Status độc lập | Published + Closed được công khai theo gate nội dung và media hiện hành, có thể hiển thị selling price hợp lệ hoặc giới thiệu khi chưa có giá. Publish không mở bán; quy tắc trạng thái khác giữ theo gate hiện hành | P03/P04 | PO |
| BR23 | Invalidation | PROPOSED | no-store dễ nhất; version cache giảm tải | no-store ban đầu, invalidate public placement/detail khi bật cache; private luôn no-store | P03/P14 | AL |
| BR24 | Lead contract | TECHNICAL_CONSTRAINT | Thêm field V1 làm vỡ strict clients; route/version mới thêm migration effort | Giữ V1, đề xuất versioned intake mới cùng receipt shape và scope idempotency riêng | P05/P09 | AL + WL, PO duyệt cutover |
| BR25 | Consultant | NEEDS_OWNER_DECISION | Quản trị catalog rộng tăng năng lực; CRM assigned-only bảo toàn boundary | ADMIN quản trị. CONSULTANT thấy snapshot/current public price trên lead được giao, không thấy vốn/supplier | P05/P14 | PO |

## D00.4 — Pricing Engine

Admin nhập trực tiếp selling price có currency theo Room Type, Rate Plan và khoảng thời gian hiệu lực. Backend là nguồn tính có thẩm quyền cho cả Admin preview và Customer. Pricing Engine xác thực selling price, chọn giá áp dụng từng đêm, kiểm số phòng và occupancy, áp phụ thu được duyệt rồi trả breakdown và tổng tiền. Resolve đúng product/room/plan và revision, tính từ check-in đến trước check-out theo policy đã duyệt. Thiếu giá, hết hiệu lực hoặc xung đột rule trả trạng thái phù hợp và tổng null; không tạo giá giả hay suy ra giá bán từ dữ liệu khác.

Customer hiển thị giá Backend xác nhận và ưu tiên KRW. Các fixture FX vẫn là đề xuất theo BR02, không phải yêu cầu engine Wave 02 tự đổi tiền. Publication Status, Sales Status và Pricing Status độc lập. Published + Closed có thể hiển thị giá hợp lệ hoặc nội dung giới thiệu nếu chưa có giá; hành động thương mại vẫn đóng. Markup, Margin, Profit và NET-to-Selling Price tự động nằm ngoài Wave 02. Giữ dữ liệu và schema sẵn có cho đến khi đánh giá dependency.

### Test vectors dự kiến

Fixture synthetic. PV15–16 chỉ dùng khi policy FX được duyệt riêng. Kỳ vọng sau đây dùng giả định thử nghiệm BR02, BR04–09 và BR12–15, chờ phê duyệt cho behavior sản phẩm. Một phòng có tối đa 2 adult, 1 child, tổng 3. Giá KRW đêm base 100000, Fri/Sat 120000, mùa [2027-06-01, 2027-07-01) 140000, special 2027-06-05 180000. Child 6–11 tuổi +10000 mỗi đêm, extra bed +15000 mỗi đêm khi được phép, thuế exclusive 10% trong fixture có thuế. Mặc định vector không thuế và không phụ thu nếu không nêu.

| Test | Input | Kỳ vọng |
|---|---|---|
| PV01 | 2027-05-24→25, 2 adult | [100000], tổng 100000 |
| PV02 | 2027-05-28→30 | [120000,120000], tổng 240000 |
| PV03 | 2027-05-31→06-02 | [100000,140000], tổng 240000 |
| PV04 | 2027-06-04→06-06 | [140000,180000], tổng 320000 |
| PV05 | 2027-05-24→26, 2 phòng, mỗi phòng 2 adult, phòng 1 child 7 và extra bed, thuế 10% | Mỗi đêm 225000 +22500 thuế, tổng 495000 |
| PV06 | 2027-05-24→24 hoặc check-out trước check-in | 422 invalid dates |
| PV07 | 2027-02-29 hoặc rooms=0 | 422 invalid input |
| PV08 | 2028-02-28→03-01 | Tính 28/29 Feb, 200000 |
| PV09 | 2026-12-31→2027-01-02 | Thu và Fri, [100000,120000], 220000 |
| PV10 | Hai special rate cùng đêm và scope | 409 PRICE_CONFLICT lúc ghi hoặc khi resolve gặp dữ liệu bất hợp lệ |
| PV11 | Stay hai đêm, không có rate 25 May | QUOTE_REQUIRED, missing nights [2027-05-25], total null |
| PV12 | Rate hết sell validity trước estimate | QUOTE_REQUIRED, total null |
| PV13 | 3 adult cùng phòng, 2 adult + 2 child, hoặc tổng allocation khác request | 422 capacity/allocation, không tạo estimate |
| PV14 | Estimate 100000, submit sau đổi rate thành 110000 | 409 PRICE_CHANGED, price 110000, không tạo lead; xác nhận và attempt mới ghi 110000 |
| PV15 | VND 33333 mỗi đêm × 3, FX 0.05 KRW/VND, round half-up tổng | 99999 VND → 5000 KRW. Phân bổ hiển thị deterministically [1667,1667,1666] |
| PV16 | FX hết hạn, cần KRW | QUOTE_REQUIRED, tổng KRW null |
| PV17 | Replay lead thành công sau unpublish/đổi rate | Trả receipt cũ, snapshot/outbox giữ đúng một bản |
| PV18 | Cùng room/plan/kỳ hiệu lực có selling price nhập trực tiếp 100000 KRW; dữ liệu legacy có hoặc không có giá vốn | Backend trả cùng sell breakdown 100000 KRW cho Admin preview và Customer với cùng selection; giá vốn không ảnh hưởng kết quả và không xuất hiện public |


## D00.5 — Kiến trúc đề xuất

Catalog sở hữu property, room, amenity, translation, revision và placement. Pricing sở hữu plan/rule/FX, tính trên revision ổn định. Media module giữ metadata và phân quyền asset. Supplier giữ hợp đồng/terms riêng. Intake ghi snapshot cùng lead, CRM đọc trong scope hiện có. Tái dùng mẫu fail-closed và formatting từ Commerce, các role/pools/transaction/outbox của Task 03 theo D00.1. Chỉ xây domain Accommodation.

```mermaid
erDiagram
  DESTINATION_REFERENCE ||--o{ PROPERTY : groups
  PROPERTY ||--o{ PROPERTY_REVISION : versions
  PROPERTY_REVISION ||--o{ LOCALIZED_CONTENT : translates
  PROPERTY_REVISION ||--o{ PLACEMENT : features
  PROPERTY_REVISION ||--o{ ROOM_TYPE : contains
  PROPERTY_REVISION ||--o{ PROPERTY_AMENITY : assigns
  ROOM_TYPE ||--o{ ROOM_AMENITY : assigns
  AMENITY ||--o{ PROPERTY_AMENITY : defines
  AMENITY ||--o{ ROOM_AMENITY : defines
  PROPERTY_REVISION ||--o{ PROPERTY_MEDIA : places
  ROOM_TYPE ||--o{ ROOM_MEDIA : places
  MEDIA_ASSET ||--o{ PROPERTY_MEDIA : links
  MEDIA_ASSET ||--o{ ROOM_MEDIA : links
  ROOM_TYPE ||--o{ RATE_PLAN : offers
  RATE_PLAN ||--o{ PRICING_RULE : resolves
  FX_VERSION ||--o{ PRICING_AUDIT : records
  SUPPLIER ||--o{ SUPPLIER_AGREEMENT : signs
  PROPERTY ||--o{ SUPPLIER_AGREEMENT : associates
  SUPPLIER_AGREEMENT ||--o{ PRIVATE_ATTACHMENT : owns
  PROPERTY ||--o{ PUBLICATION_AUDIT : records
  LEAD ||--o| ACCOMMODATION_SNAPSHOT : retains
```

Property UUID ổn định và slug unique theo destination. Revision có version, status, published pointer, thời điểm/actor. Nội dung dịch theo entity và locale unique. Room có stable selection ID, kích thước, bed configuration và occupancy. RatePlan giữ currency, meal/charge flags và validity. PricingRule giữ ngày, weekday mask, precedence class, selling price nhập trực tiếp; dữ liệu cost hiện có giữ riêng theo quyền và dependency. Amenity catalog và policies dịch theo locale. Media record giữ key, MIME, checksum, rights, alt/caption, lifecycle và thứ tự ở relation. PrivateAttachment giữ key riêng theo agreement. Snapshot có version, property/room/plan IDs và tên tại thời điểm submit, dates, allocation, nightly amounts, modifiers, FX/version, total và trạng thái xác nhận. Audit lưu actor, version trước/sau, thời điểm, action và lý do có cấu trúc.

Migration tương lai theo thứ tự schema/identity → revision/relations → pricing/media → snapshot/CRM grants. Additive, giữ V1 và lead cũ với snapshot optional. Kiểm unique, FK restrict lịch sử, CHECK currency/capacity/range, index destination/publication và lookup plan/date. Dùng exclusion constraint hoặc serialization theo plan để tránh overlap cùng lớp. Publish đổi pointer/placement và append audit trong cùng transaction. Snapshot append-only, intake chỉ INSERT và quyền lookup tối thiểu. CRM chỉ SELECT qua scoped query. Đề xuất schema TPMS riêng, migration owner DDL, public reader chỉ đọc projection đã publish, pricing service đọc dữ liệu cần tính, catalog writer theo quyền và grant riêng cho supplier, version/audit hạn chế mutation. Không cấp browser, anon, authenticated hoặc quyền schema rộng. Kiểm readiness, grants âm tính, backup/restore và rollback bằng cổng tắt feature trên disposable trước rollout.

## D00.6 — API Contract Inventory

Tất cả là candidate. Prefix public /api/v1, Admin /api/v1/admin. Owner contract AL/ADMIN_AGENT, WL đồng review public và integrations. Tất cả dùng JSON schemas đóng, enum/locale/IDs kiểm server, envelope error.code/requestId/fields. 422 invalid, 404 absent/unauthorized object, 409 conflict, 412 stale version, 429 throttled, 503 unavailable. Public anonymous chỉ bản published, bound query/body và no-store ở V1 rollout. Admin session ADMIN, CSRF cho mutation, If-Match cho update có revision, no-store. List dùng bounded cursor + stable sort, API đơn không phân trang. Public cấm cost, margin, supplier, private object keys, draft và audit. Admin DTO allowlist theo quyền. Mỗi hàng kế thừa các mặc định này trừ override.

| API candidate | Purpose và request → response | Validation, dependency và override |
|---|---|---|
| GET /accommodations | destination, locale, q, type, stars, area, range, amenities, needs, sort, cursor, limit → cards + nextCursor | Canonical destination, whitelist sort, published placement/rate projection, quote-required filters theo BR10 |
| GET /destinations/:id/accommodations/featured | locale, placement, cursor, limit → cards + nextCursor | Placement enum, priority + stable id, catalog |
| GET /accommodations/:id | locale → overview, geo, highlights, gallery, policies, room summary | Published property revision, có thể include media/policies |
| GET /accommodations/:id/rooms | locale, cursor, limit → published room DTOs | Room visibility, capacity, media |
| GET /accommodations/:id/media | locale, cursor, limit → safe URLs + alt/caption | Approved asset only, quyền sử dụng |
| GET /accommodations/:id/policies | locale → localized policies | Published revision và locale fallback được duyệt |
| POST /accommodation-estimates | selection IDs, dates, allocation, currency → price lines, total, version, expiry/status | Plan/server pricing, PV01–18, quote-required với total null |
| POST /accommodation-selections/validate | selection + expected estimate version → canonical selection, validity, public estimate | Revalidate visibility/capacity and reprice, 409 changed |
| GET /accommodations (Admin) | q/filter/cursor/limit → rows + counts/nextCursor | DB aggregates cùng filters, lifecycle/price state |
| POST /accommodations (Admin) | profile draft → draft + version | canonical destination/unique slug |
| GET /accommodations/:id (Admin) | id → workspace draft/live metadata + version | Sections internal theo quyền |
| PATCH /accommodations/:id (Admin) | profile patch → draft + version | A02 validation, optimistic concurrency |
| POST /accommodations/:id/duplicate (Admin) | source revision + requested slug → new draft | Old/new lineage, no live placement, review supplier/copy rules |
| PUT /accommodations/:id/translations/:locale | localized fields → version | KO/VI keys, max lengths và publish parity |
| GET/POST /accommodations/:id/media | cursor hoặc validated upload intent/metadata → assets hoặc intent | Private staging, MIME/bytes/rights, provider BR19 |
| PATCH/DELETE /accommodations/:id/media/:asset | alt/caption/order hoặc unlink version → revision | Kiểm references, unlink trước orphan cleanup |
| GET/POST /accommodations/:id/rooms | cursor hoặc room body → rows hoặc room | Capacity/locale/ordering, property revision |
| PATCH /accommodations/:id/rooms/:room | room fields/status → room + version | Archive retains historical references |
| GET/POST /rooms/:room/rate-plans | cursor hoặc plan body → rows hoặc plan | Room ownership, dates/currency |
| PATCH /rate-plans/:plan | plan patch → revision | Currency metadata và validity |
| GET/POST /rate-plans/:plan/rules | cursor hoặc rule body → rows hoặc rule | Scope, effective range, precedence/overlap |
| PATCH /rate-plans/:plan/rules/:rule | rule patch/expire → rule + version | Price revision/audit, 409 overlap |
| POST /accommodations/:id/price-preview | draft selection → giá bán từng đêm, phụ thu và tổng do Backend tính | ADMIN, draft revision, pricing engine |
| GET/POST /amenities | cursor/search hoặc bilingual catalog item → rows/item | Stable key, locale and permissions |
| PUT /accommodations/:id/amenities-policies | property and room links, policy fields → version | Room belongs to property, KO/VI |
| GET/POST /suppliers | cursor/search hoặc supplier profile → rows/item | Restricted ADMIN scope, private |
| PATCH /suppliers/:id | identity/terms/agreement changes → private record | Audit without content, contract validity |
| POST /suppliers/:id/attachments | file intent or authorized download request → short-lived access | BR20, private only, size/type bounds and audited authorization |
| POST /accommodations/:id/preview | revision/locale → approved public-shaped draft preview | ADMIN only, no-store, short-lived authorized context |
| PUT /accommodations/:id/placements | contexts + rank → places/version | Destination match, stable order |
| POST /accommodations/:id/publication | action, expected version, reason → state/version | Complete validation, atomic publication and audit |
| GET /accommodations/:id/audit | type/cursor/limit → events + nextCursor | Audit role checks, safe metadata only |
| Trip Builder selection DTO | property/room/plan/date/rooms/allocation/version → add/edit/remove state | Owner WL, contract review and localized errors |
| POST /api/v2/leads | V1-compatible trip form plus optional typed selections/versions → existing minimal receipt shape | Proposal BR24, keep V1 strict, distinct idempotency scope, reprice and atomic snapshot, no-store |
| Lead Detail snapshot contract | lead id → versioned immutable snapshot + separate current comparison | Owner AL, ADMIN or assigned CONSULTANT, null for old leads, separate API version or subresource per CRM schema review |
| Notification compatibility | existing lead.created.v1 envelope/outbox → delivery continues | Reuse existing event semantics, one per lead, no selection/PII in signal, owner ADMIN_AGENT |

## D00.7 — Security specification

- Enforce ADMIN catalog/price/publish/media/supplier routes and existing assigned CONSULTANT CRM boundary. No extra role. Derive identity server-side, validate session, exact Origin, content type and CSRF before mutations. Recheck scoped permissions when committing.
- Apply explicit projections for public response, staff response, audit and outbox. Private supplier and cost excluded from public responses, preview URLs, browser caches and logs. Draft access requires authenticated preview, no-store and private assets.
- Validate bytes, MIME signatures, size, dimensions and file types before promotion, use quarantine and safe filenames/keys. Evaluate safe re-encoding and reject active content. Serve private files via authorized short-lived URLs and validated disposition. Remove only unreferenced assets after retention and retry-safe cleanup.
- Render editorial text safely and validate links/URL schemes. Use parameterized SQL and whitelist sort columns. Bound per-IP/account rate and quote complexity, protect upload budgets. Use row locks and version preconditions for edits, validate/publish/audit atomically, verify snapshot and lead/outbox transaction rollback. Replay returns stored receipt first.
- Keep sensitive values out of error/log payloads and never use public caches for preview, snapshot, supplier or cost. Stage 08 verifies roles, grant denials, concurrent publish/edit, idempotency, upload abuse resistance, privacy and existing Task 03 regressions on disposable infrastructure. Launch still needs explicit approvals.

## D00.9 — Admin prototype plan

Candidate IA uses /admin/accommodations and /admin/accommodations/:id with seven sections, breadcrumbs and persistent save/version feedback. Desktop sidebar/tabs and mobile compact section menu with stacked fields; tables switch to labeled rows without hiding actions. Every section has skeleton, actionable empty/loading/error/retry, disabled pending submit, inline errors, version conflict/reload, keyboard navigation, focus return and unsaved-change warning. ADMIN edits; restricted/CONSULTANT hides nav and API denies catalog. Preserve existing accessible modal, UI locale and CRM route. Review synthetic fixture prototype at Stage 01, approval before full UI. Field controls and acceptance map to each corresponding RTM row.

| Screen | Layout / components / interaction | Validation / API / acceptance |
|---|---|---|
| A01 | Heading, live metrics, filter toolbar, table/card rows, Pager, row actions and dialogs | Lists reflect current query/results. Create/edit/preview/duplicate draft and publish actions use list/draft/publication endpoints, no destructive hard-delete |
| A02 | Metadata + locale tabs with grouped identity/address/editorial fields, sticky draft save | Draft field errors and publish completeness separate; canonical destination, slug uniqueness, coordinates and both locale values round trip through profile/translations |
| A03 | Cover/background slots, property/room gallery grids, upload dialog and reorder | Keyboard reorder, rights/alt/caption/file errors, restricted removal dialog and retry; media routes preserve attachments and order |
| A04 | Room table, nested editor/drawer, locale fields + occupancy/bed controls | Capacity constraints, room state, sort, amenities/gallery and rate linking use room APIs, active rates/history preserved on archive |
| A05 | Room→plan picker, rule table/calendar, side preview with Backend nightly selling prices | Validate Room Type/Rate Plan/effective dates and conflicts; preview room quantity, occupancy, surcharges and total; empty/expired rates return no total |
| A06 | Amenity search/checklists and localized policy forms | Property versus room mapping, time/policy field checks, save/reload through amenity/policy APIs |
| A07 | Supplier selection and terms form, private attachment list + dialog | Contract range/field checks, access audit, authorized private file operations, redaction verified in public DTO |
| A08 | Status/history panel, placement toggles/rank, preview and publish confirmation | Show actionable gate failures and quote-required behavior, call preview/placements/publication/audit. Verify customer visibility reflects state after transition |

WEB_LEAD review covers W01–W04 IA, field mapping, interactions, visual and responsive parity, consultation handoff and a11y. Pending ACC-00-WEB.

## D00.10–12 — Roadmap, ownership và gates

Đề xuất ưu tiên TPMS Accommodation Đà Nẵng sau Task 03 local. WEB_AGENT giữ ownership và gate của Commerce 05.1, 06, 07.1–07.3. Đề xuất thứ tự được review ở Master Spec trước khi chạm mục Customer đang thuộc WEB_AGENT trong Roadmap. A=ADMIN_AGENT, W=WEB_AGENT. Cả hai Lead review mỗi milestone, PO Owner Acceptance theo demo. Shared contracts/root/lockfile cần một designated writer và explicit handoff. Không mở Stage 01 tự động.

| Task/stage | Owner và write/read scope | Coverage, entry/dependency | Deliverables, exit/test/demo | Handoff và xử lý blocker |
|---|---|---|---|---|
| ACC-00 Discovery | A Master Spec/docs, W findings riêng; đọc source liên quan | P01–17, Task 03 local closed | Spec/RTM, evidence, demo walkthrough tài liệu, readback/link/coverage checks | ACC-00-WEB; WAITING_FOR_WEB_HANDOFF khi chưa nhận |
| ACC-01 Architecture & Contract Freeze | A designated contract writer sau khi review, W prototype riêng; read spec/source schemas | P07–09, Stage 00 reviewed và PO giao việc | Freeze architecture + contract fixtures + prototype 4W/8A. Validate schema/version and demo flows | AL/WL review + PO decisions, giữ gate nếu BR hoặc prototype mở |
| ACC-02 Database & Product Foundation | A API/migrations/tests; đọc contracts/Task 03 grants | P02/P03/P14, 01 freeze | Catalog DB, publication foundation, disposable migration/grants/rollback test, demo draft seed | Schema/read model handoff, fail gate on grants or integrity |
| ACC-03 Pricing & Media Foundation | A API/backend/tests; read policy/frozen contracts | P03/P04/P14, 02 + BR/provider approval | Direct selling-price rules, Backend nightly totals and media, PV/integrity tests, demo valid and missing price | DTO/fixture handoff, block incomplete policy or unsafe files |
| ACC-04 Admin Portal | A Admin/tests; read contracts and API fixtures | P01/P03/P04, 01 approved prototype + 02/03 dependencies | A01–A08 with role/state tests, demo draft→publish | Admin readiness handoff, block missing endpoint or role state |
| ACC-05 Customer Experience | W Web/tests; read contracts/spec/fixtures | P01/P02, 01 approved prototype + needed fixtures/interfaces 02/03 | W01–W04 with responsive/a11y/selection tests, demo Đà Nẵng | WL review, block required UX or unverified data |
| ACC-06 Real API Integration | A API, W Web, each owns tests; read frozen contract | P02/P03/P04/P09, 03/04/05 ready | Live local catalog/estimate gates, contract tests and published/unpublished demo | Environment/DTO handoff, block cache/contract mismatch |
| ACC-07 Trip Builder & Lead | A API/CRM, W Web; read V1 and frozen adapters | P05/P06, 06 + BR12/15/16/24/25 | Typed selection/snapshot/CRM, replay and V1 regression; demo submit→lead→comparison | Notification/CRM evidence, block changed V1 or stale/unsafe snapshot |
| ACC-08 Security & Integration QA | A backend/admin tests, W customer tests; read Task 03 scope | P12/P14/P15/P17, 07 integrated | Pricing/RBAC/grant/privacy/E2E evidence; synthetic cross-agent demo | Log defects with owner, retest and keep gate closed for blockers |
| ACC-09 Owner Acceptance & Closure | A/W reports and own statuses; read evidence and launch gates | P11/P12/P13/P17, 08 signed evidence | Owner demo all scopes, record limitations and closure; production decision separate | Dual Lead signoff and PO acceptance; keep NO-GO until launch gates approved |

```mermaid
flowchart LR
  WEB[Customer Discovery] --> S00[00 Review]
  S00 --> S01[01 Contract and prototype approval]
  S01 --> S02[02 DB and catalog]
  S02 --> S03[03 Pricing and media]
  S03 --> S04[04 Admin portal]
  S03 --> S05[05 Customer experience]
  S04 --> S06[06 API integration]
  S05 --> S06
  S06 --> S07[07 Trip Builder and Lead]
  S07 --> S08[08 Security and E2E QA]
  S08 --> S09[09 Owner Acceptance]
```

04 và 05 chạy song song sau các dependency tương ứng. Có thể bắt đầu trên approved fixtures nếu subgate 02/03 cần thiết đã sẵn sàng. Gate 00 kiểm scope P01–P17, evidence/reuse, 12 UI và CRM, RTM, decision register, ERD, API/security, roadmap, ownership và bảo toàn Web. Trạng thái WAITING_FOR_WEB_HANDOFF. Hai Lead và PO duyệt trước freeze. Stage 00 chỉ thay đổi tài liệu.


## D00.8 — Requirements Traceability Matrix

Must áp dụng cho phạm vi đã duyệt. Gate áp dụng cho dòng governance có Production NO-GO. TC-* là test case dự kiến. Dấu — biểu thị chưa có evidence triển khai. EXISTING_VERIFIED chỉ áp dụng source hoặc tài liệu đã đối chiếu. Customer rows cần WEB_LEAD review qua ACC-00-WEB. OUT_OF_SCOPE_WAVE_02 giữ ID và provenance; các dòng này nằm ngoài tiêu chí nghiệm thu Wave 02.

**235 dòng truy vết (gồm ID giữ lại ngoài phạm vi Wave 02).** W01 12 · W02 7 · W03 13 · W04 11 · A01 12 · A02 13 · A03 13 · A04 14 · A05 19 · A06 10 · A07 10 · A08 13 · I 20 · P 20 · M 6 · S 17 · D 9 · Q 7 · G 9.

Phủ P01–P17 theo số dòng truy vết. P01 147 · P02 42 · P03 100 · P04 50 · P05 40 · P06 8 · P07 1 · P08 7 · P09 9 · P10 1 · P11 1 · P12 8 · P13 2 · P14 59 · P15 25 · P16 1 · P17 1. Một dòng có thể truy vết nhiều quyết định.

| ID | Parent | Requirement | Source | Priority | Owner | Stage | Dependency | Acceptance criteria | Test case | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ACC-W01.01 | P01/P02 | Section lưu trú cinematic Đà Nẵng | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Section lưu trú cinematic Đà Nẵng” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.01 | — | PLANNED |
| ACC-W01.02 | P01/P02 | Featured accommodations | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Featured accommodations” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.02 | — | PLANNED |
| ACC-W01.03 | P01/P02 | Category filters | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Category filters” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.03 | — | PLANNED |
| ACC-W01.04 | P01/P02 | Cover và cinematic background | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Cover và cinematic background” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.04 | — | PLANNED |
| ACC-W01.05 | P01/P02 | Tên, hạng sao, địa điểm | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Tên, hạng sao, địa điểm” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.05 | — | PLANNED |
| ACC-W01.06 | P01/P02 | Tiện nghi và highlights | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Tiện nghi và highlights” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.06 | — | PLANNED |
| ACC-W01.07 | P01/P02 | Giá bán hợp lệ ưu tiên KRW | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Customer hiển thị giá Backend xác nhận; Published + Closed có giá hợp lệ vẫn khóa CTA bán. Không suy ra giá từ fixture hay giá vốn. | TC-W01.07 | — | PLANNED |
| ACC-W01.08 | P01/P02 | Hiển thị khi thiếu giá hợp lệ | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Published + Closed vẫn hiển thị giới thiệu với giá null. Hành vi báo giá các trạng thái khác theo BR10/P05. | TC-W01.08 | — | NEEDS_DECISION |
| ACC-W01.09 | P01/P02 | Xem chi tiết | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Xem chi tiết” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.09 | — | PLANNED |
| ACC-W01.10 | P01/P02 | Trạng thái lựa chọn | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Trạng thái lựa chọn” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.10 | — | PLANNED |
| ACC-W01.11 | P01/P02 | Xem tất cả | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Xem tất cả” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.11 | — | PLANNED |
| ACC-W01.12 | P01/P02 | Responsive carousel/grid | D00.2 W01 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog, featured, published media | Xác minh “Responsive carousel/grid” với fixture hợp lệ và trường hợp không khả dụng. Hiển thị đúng dữ liệu published theo destination và locale, thiếu giá thì giữ giá null; Published + Closed hiển thị giới thiệu | TC-W01.12 | — | PLANNED |
| ACC-W02.01 | P01/P02 | Danh sách lưu trú theo điểm đến | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Danh sách lưu trú theo điểm đến” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.01 | — | PLANNED |
| ACC-W02.02 | P01/P02 | Tìm kiếm | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Tìm kiếm” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.02 | — | PLANNED |
| ACC-W02.03 | P01/P02 | Lọc loại, sao, khu vực, giá, tiện nghi và nhu cầu | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Lọc loại, sao, khu vực, giá, tiện nghi và nhu cầu” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.03 | — | NEEDS_DECISION |
| ACC-W02.04 | P01/P02 | Sắp xếp | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Sắp xếp” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.04 | — | PLANNED |
| ACC-W02.05 | P01/P02 | Pagination/load more | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Pagination/load more” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.05 | — | PLANNED |
| ACC-W02.06 | P01/P02 | Loading/empty/error states | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Loading/empty/error states” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.06 | — | PLANNED |
| ACC-W02.07 | P01/P02 | Giữ lựa chọn khi điều hướng | D00.2 W02 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Catalog query, selection state | Xác minh “Giữ lựa chọn khi điều hướng” với fixture hợp lệ và trường hợp không khả dụng. Kết quả phản ánh query/filter, phân trang ổn định và giữ selection qua điều hướng | TC-W02.07 | — | PLANNED |
| ACC-W03.01 | P01/P02 | Gallery | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Gallery” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.01 | — | PLANNED |
| ACC-W03.02 | P01/P02 | Tổng quan | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Tổng quan” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.02 | — | PLANNED |
| ACC-W03.03 | P01/P02 | Địa chỉ và tọa độ | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Địa chỉ và tọa độ” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.03 | — | PLANNED |
| ACC-W03.04 | P01/P02 | Highlights | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Highlights” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.04 | — | PLANNED |
| ACC-W03.05 | P01/P02 | Tiện nghi | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Tiện nghi” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.05 | — | PLANNED |
| ACC-W03.06 | P01/P02 | Danh sách hạng phòng | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Danh sách hạng phòng” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.06 | — | PLANNED |
| ACC-W03.07 | P01/P02 | Room images | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Room images” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.07 | — | PLANNED |
| ACC-W03.08 | P01/P02 | Diện tích, giường, sức chứa, hướng nhìn | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Diện tích, giường, sức chứa, hướng nhìn” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.08 | — | PLANNED |
| ACC-W03.09 | P01/P02 | Bữa sáng | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Bữa sáng” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.09 | — | PLANNED |
| ACC-W03.10 | P01/P02 | Check-in/out | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Check-in/out” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.10 | — | PLANNED |
| ACC-W03.11 | P01/P02 | Chính sách trẻ em, phụ thu, hủy phòng | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Chính sách trẻ em, phụ thu, hủy phòng” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.11 | — | NEEDS_DECISION |
| ACC-W03.12 | P01/P02 | Chọn hạng phòng | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Chọn hạng phòng” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.12 | — | PLANNED |
| ACC-W03.13 | P01/P02 | Drawer/modal và mobile full-screen | D00.2 W03 · W01–W04 → review Web | Must | WEB_AGENT | 05 | Detail, rooms, policies, media | Xác minh “Drawer/modal và mobile full-screen” với fixture hợp lệ và trường hợp không khả dụng. Dữ liệu theo property/room đã publish, drawer trả focus và mobile full-screen | TC-W03.13 | — | PLANNED |
| ACC-W04.01 | P01/P04/P05 | Chọn khách sạn và hạng phòng | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Chọn khách sạn và hạng phòng” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.01 | — | PLANNED |
| ACC-W04.02 | P01/P04/P05 | Check-in/check-out | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Check-in/check-out” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.02 | — | PLANNED |
| ACC-W04.03 | P01/P04/P05 | Số đêm, số phòng | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Số đêm, số phòng” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.03 | — | PLANNED |
| ACC-W04.04 | P01/P04/P05 | Người lớn, trẻ em, độ tuổi khi cần | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Người lớn, trẻ em, độ tuổi khi cần” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.04 | — | NEEDS_DECISION |
| ACC-W04.05 | P01/P04/P05 | Room allocation và capacity validation | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Room allocation và capacity validation” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.05 | — | PLANNED |
| ACC-W04.06 | P01/P04/P05 | Nightly pricing breakdown | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Customer hiển thị breakdown giá từng đêm Backend trả; đổi selection yêu cầu Backend tính lại. | TC-W04.06 | — | PLANNED |
| ACC-W04.07 | P01/P04/P05 | Phụ thu | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Phụ thu” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.07 | — | NEEDS_DECISION |
| ACC-W04.08 | P01/P04/P05 | Tổng dự kiến | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Hiển thị tổng Backend theo số đêm, số phòng, occupancy và phụ thu; thiếu giá thì tổng null, không tự tính phía Customer. | TC-W04.08 | — | PLANNED |
| ACC-W04.09 | P01/P04/P05 | Thêm, sửa, loại bỏ lựa chọn | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Thêm, sửa, loại bỏ lựa chọn” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.09 | — | PLANNED |
| ACC-W04.10 | P01/P04/P05 | Repricing | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Repricing” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.10 | — | PLANNED |
| ACC-W04.11 | P01/P04/P05 | Trip Builder và Consultation integration | D00.2 W04 · W01–W04 → review Web | Must | WEB_AGENT | 05/07 | BR08–16, estimate, Trip Builder | Xác minh “Trip Builder và Consultation integration” với fixture hợp lệ và trường hợp không khả dụng. Reprice sau thay đổi, từ chối allocation sai và chuyển selection canonical vào draft | TC-W04.11 | — | PLANNED |
| ACC-A01.01 | P01/P03 | Danh sách khách sạn, resort, villa | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Danh sách khách sạn, resort, villa” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.01 | — | PLANNED |
| ACC-A01.02 | P01/P03 | Thống kê thực | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Thống kê thực” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.02 | — | PLANNED |
| ACC-A01.03 | P01/P03 | Tìm kiếm và bộ lọc | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Tìm kiếm và bộ lọc” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.03 | — | PLANNED |
| ACC-A01.04 | P01/P03 | Pagination | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Pagination” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.04 | — | PLANNED |
| ACC-A01.05 | P01/P03 | Tạo mới | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Tạo mới” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.05 | — | PLANNED |
| ACC-A01.06 | P01/P03 | Chỉnh sửa | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Chỉnh sửa” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.06 | — | PLANNED |
| ACC-A01.07 | P01/P03 | Duplicate draft | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Duplicate draft” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.07 | — | PLANNED |
| ACC-A01.08 | P01/P03 | Preview | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Preview” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.08 | — | PLANNED |
| ACC-A01.09 | P01/P03 | Publish/unpublish/archive | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Publish/unpublish/archive” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.09 | — | NEEDS_DECISION |
| ACC-A01.10 | P01/P03 | Trạng thái nội dung và giá | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Trạng thái nội dung và giá” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.10 | — | NEEDS_DECISION |
| ACC-A01.11 | P01/P03 | Row actions | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Xác minh “Row actions” với fixture hợp lệ và trường hợp không khả dụng. Table/filter/actions phản ánh dữ liệu DB và trạng thái sau reload | TC-A01.11 | — | PLANNED |
| ACC-A01.12 | P01/P03 | Không hard delete sản phẩm có lịch sử nghiệp vụ | D00.2 A01 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Catalog admin + publication | Test phủ điều cấm “Không hard delete sản phẩm có lịch sử nghiệp vụ” và xác minh server state/response | TC-A01.12 | — | PLANNED |
| ACC-A02.01 | P01/P03 | Tên và slug | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Tên và slug” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.01 | — | PLANNED |
| ACC-A02.02 | P01/P03 | Destination | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Destination” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.02 | — | PLANNED |
| ACC-A02.03 | P01/P03 | Accommodation type | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Accommodation type” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.03 | — | PLANNED |
| ACC-A02.04 | P01/P03 | Star classification | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Star classification” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.04 | — | PLANNED |
| ACC-A02.05 | P01/P03 | Brand | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Brand” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.05 | — | PLANNED |
| ACC-A02.06 | P01/P03 | Địa chỉ và tọa độ | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Địa chỉ và tọa độ” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.06 | — | PLANNED |
| ACC-A02.07 | P01/P03 | Card headline | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Card headline” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.07 | — | PLANNED |
| ACC-A02.08 | P01/P03 | Short description | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Short description” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.08 | — | PLANNED |
| ACC-A02.09 | P01/P03 | Full description | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Full description” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.09 | — | PLANNED |
| ACC-A02.10 | P01/P03 | Highlights | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Highlights” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.10 | — | PLANNED |
| ACC-A02.11 | P01/P03 | KO/VI translations | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “KO/VI translations” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.11 | — | PLANNED |
| ACC-A02.12 | P01/P03 | SEO metadata nếu phù hợp | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “SEO metadata nếu phù hợp” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.12 | — | PLANNED |
| ACC-A02.13 | P01/P03 | Draft save và validation | D00.2 A02 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Revision + translations | Xác minh “Draft save và validation” với fixture hợp lệ và trường hợp không khả dụng. Lưu/đọc lại đúng draft, lỗi field cụ thể và bản published ổn định | TC-A02.13 | — | PLANNED |
| ACC-A03.01 | P01/P03 | Cover image | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Cover image” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.01 | — | PLANNED |
| ACC-A03.02 | P01/P03 | Cinematic background | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Cinematic background” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.02 | — | PLANNED |
| ACC-A03.03 | P01/P03 | Property gallery | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Property gallery” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.03 | — | PLANNED |
| ACC-A03.04 | P01/P03 | Room gallery | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Room gallery” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.04 | — | PLANNED |
| ACC-A03.05 | P01/P03 | Upload/select media | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Upload/select media” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.05 | — | PLANNED |
| ACC-A03.06 | P01/P03 | Preview | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Preview” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.06 | — | PLANNED |
| ACC-A03.07 | P01/P03 | Reorder | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Reorder” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.07 | — | PLANNED |
| ACC-A03.08 | P01/P03 | Alt text và caption | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Alt text và caption” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.08 | — | PLANNED |
| ACC-A03.09 | P01/P03 | Source attribution và usage rights | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Source attribution và usage rights” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.09 | — | PLANNED |
| ACC-A03.10 | P01/P03 | File validation | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “File validation” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.10 | — | PLANNED |
| ACC-A03.11 | P01/P03 | Safe media removal | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Safe media removal” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.11 | — | PLANNED |
| ACC-A03.12 | P01/P03 | Orphan media handling | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Orphan media handling” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.12 | — | NEEDS_DECISION |
| ACC-A03.13 | P01/P03 | Storage lifecycle | D00.2 A03 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR19–21 + media lifecycle | Xác minh “Storage lifecycle” với fixture hợp lệ và trường hợp không khả dụng. Asset hợp lệ giữ đúng scope và thứ tự sau reload, file sai bị từ chối | TC-A03.13 | — | PLANNED |
| ACC-A04.01 | P01/P03 | Tạo, sửa, ẩn và archive hạng phòng | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Tạo, sửa, ẩn và archive hạng phòng” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.01 | — | NEEDS_DECISION |
| ACC-A04.02 | P01/P03 | Tên KO/VI | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Tên KO/VI” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.02 | — | PLANNED |
| ACC-A04.03 | P01/P03 | Mô tả | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Mô tả” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.03 | — | PLANNED |
| ACC-A04.04 | P01/P03 | Diện tích | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Diện tích” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.04 | — | PLANNED |
| ACC-A04.05 | P01/P03 | Bed configuration | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Bed configuration” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.05 | — | PLANNED |
| ACC-A04.06 | P01/P03 | Adult capacity | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Adult capacity” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.06 | — | PLANNED |
| ACC-A04.07 | P01/P03 | Child capacity | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Child capacity” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.07 | — | PLANNED |
| ACC-A04.08 | P01/P03 | Maximum occupancy | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Maximum occupancy” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.08 | — | PLANNED |
| ACC-A04.09 | P01/P03 | Hướng nhìn | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Hướng nhìn” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.09 | — | PLANNED |
| ACC-A04.10 | P01/P03 | Room amenities | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Room amenities” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.10 | — | PLANNED |
| ACC-A04.11 | P01/P03 | Gallery | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Gallery” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.11 | — | PLANNED |
| ACC-A04.12 | P01/P03 | Rate plan associations | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Rate plan associations” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.12 | — | PLANNED |
| ACC-A04.13 | P01/P03 | Display order | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Display order” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.13 | — | PLANNED |
| ACC-A04.14 | P01/P03 | Room status | D00.2 A04 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Room, occupancy, rates | Xác minh “Room status” với fixture hợp lệ và trường hợp không khả dụng. Room hợp lệ round trip, capacity lỗi bị từ chối, archive giữ history | TC-A04.14 | — | PLANNED |
| ACC-A05.01 | P01/P04 | Rate plans theo hạng phòng | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Rate plans theo hạng phòng” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.01 | — | PLANNED |
| ACC-A05.02 | P01/P04 | Khoảng ngày hiệu lực | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Khoảng ngày hiệu lực” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.02 | — | PLANNED |
| ACC-A05.03 | P01/P04 | Giá ngày thường | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Giá ngày thường” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.03 | — | NEEDS_DECISION |
| ACC-A05.04 | P01/P04 | Giá cuối tuần | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Giá cuối tuần” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.04 | — | NEEDS_DECISION |
| ACC-A05.05 | P01/P04 | Giá mùa cao/thấp điểm | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Giá mùa cao/thấp điểm” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.05 | — | NEEDS_DECISION |
| ACC-A05.06 | P01/P04 | Giá ngày đặc biệt | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Giá ngày đặc biệt” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.06 | — | NEEDS_DECISION |
| ACC-A05.07 | P01/P04 | Khuyến mãi nếu nằm trong quy tắc đã duyệt | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Khuyến mãi nếu nằm trong quy tắc đã duyệt” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.07 | — | PLANNED |
| ACC-A05.08 | P01/P04 | Dữ liệu giá vốn hiện có | D00.2 A05 · A01–A08 → prototype Admin | Ngoài Wave 02 | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Preview và tổng giá không phụ thuộc giá vốn. Giữ schema/dữ liệu hiện có; đánh giá dependency trước khi thay đổi. | TC-A05.08 | — | OUT_OF_SCOPE_WAVE_02 |
| ACC-A05.09 | P01/P04 | Nhập trực tiếp selling price | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Admin lưu giá hợp lệ theo Room Type, Rate Plan, khoảng hiệu lực và currency. Thay NET hoặc giá vốn không làm đổi giá bán đã nhập. | TC-A05.09 | — | PLANNED |
| ACC-A05.10 | P01/P04 | Currency | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Lưu đúng currency đã nhập; Customer ưu tiên giá KRW hợp lệ từ Backend. | TC-A05.10 | — | PLANNED |
| ACC-A05.11 | P01/P04 | FX theo policy BR02 | D00.2 A05 · A01–A08 → prototype Admin | Conditional | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Nguồn và hiệu lực FX cần policy riêng; ưu tiên KRW không yêu cầu engine Wave 02 tự quy đổi. | TC-A05.11 | — | PLANNED |
| ACC-A05.12 | P01/P04 | Phụ thu | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Phụ thu” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.12 | — | NEEDS_DECISION |
| ACC-A05.13 | P01/P04 | Bữa sáng | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Bữa sáng” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.13 | — | PLANNED |
| ACC-A05.14 | P01/P04 | Thuế/phí | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Thuế/phí” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.14 | — | PLANNED |
| ACC-A05.15 | P01/P04 | Conflict detection | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Conflict detection” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.15 | — | PLANNED |
| ACC-A05.16 | P01/P04 | Pricing preview | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Cùng input và revision, Admin preview và Customer dùng kết quả Backend cho từng đêm, số phòng, occupancy, phụ thu và tổng. | TC-A05.16 | — | PLANNED |
| ACC-A05.17 | P01/P04 | Giá hết hiệu lực | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Giá hết hiệu lực” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.17 | — | NEEDS_DECISION |
| ACC-A05.18 | P01/P04 | Markup / Margin / Profit / NET-to-Selling Price tự động | D00.2 A05 · A01–A08 → prototype Admin | Ngoài Wave 02 | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Không là điều kiện lưu, tính giá hoặc nghiệm thu. Đánh giá dependency trước thay đổi dữ liệu/schema. | TC-A05.18 | — | OUT_OF_SCOPE_WAVE_02 |
| ACC-A05.19 | P01/P04 | Price history và audit | D00.2 A05 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR01–15 + pricing preview | Xác minh “Price history và audit” với fixture hợp lệ và trường hợp không khả dụng. Preview tính từng đêm và khớp fixture PV; stale/overlap bị chặn | TC-A05.19 | — | NEEDS_DECISION |
| ACC-A06.01 | P01/P03 | Shared amenity catalog | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Shared amenity catalog” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.01 | — | PLANNED |
| ACC-A06.02 | P01/P03 | Property amenities | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Property amenities” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.02 | — | PLANNED |
| ACC-A06.03 | P01/P03 | Room amenities | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Room amenities” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.03 | — | PLANNED |
| ACC-A06.04 | P01/P03 | Check-in/check-out | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Check-in/check-out” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.04 | — | PLANNED |
| ACC-A06.05 | P01/P03 | Child policy | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Child policy” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.05 | — | PLANNED |
| ACC-A06.06 | P01/P03 | Extra bed policy | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Extra bed policy” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.06 | — | PLANNED |
| ACC-A06.07 | P01/P03 | Cancellation policy | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Cancellation policy” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.07 | — | PLANNED |
| ACC-A06.08 | P01/P03 | Meal policy | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Meal policy” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.08 | — | PLANNED |
| ACC-A06.09 | P01/P03 | Additional notes | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “Additional notes” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.09 | — | PLANNED |
| ACC-A06.10 | P01/P03 | KO/VI translations | D00.2 A06 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | Amenities + policy locales | Xác minh “KO/VI translations” với fixture hợp lệ và trường hợp không khả dụng. Property/room links và policy KO/VI giữ nguyên sau lưu | TC-A06.10 | — | PLANNED |
| ACC-A07.01 | P01/P03 | Supplier identity | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Supplier identity” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.01 | — | PLANNED |
| ACC-A07.02 | P01/P03 | Contact information | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Contact information” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.02 | — | PLANNED |
| ACC-A07.03 | P01/P03 | Partner representative | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Partner representative” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.03 | — | PLANNED |
| ACC-A07.04 | P01/P03 | Contract validity | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Contract validity” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.04 | — | PLANNED |
| ACC-A07.05 | P01/P03 | Internal notes | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Internal notes” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.05 | — | PLANNED |
| ACC-A07.06 | P01/P03 | Commission/discount terms | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Commission/discount terms” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.06 | — | PLANNED |
| ACC-A07.07 | P01/P03 | Payment terms | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Payment terms” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.07 | — | PLANNED |
| ACC-A07.08 | P01/P03 | Private contract attachments | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Private contract attachments” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.08 | — | PLANNED |
| ACC-A07.09 | P01/P03 | Restricted access | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Xác minh “Restricted access” với fixture hợp lệ và trường hợp không khả dụng. ADMIN được phép truy cập, CONSULTANT và public bị từ chối, audit không chứa terms | TC-A07.09 | — | PLANNED |
| ACC-A07.10 | P01/P03 | Không xuất hiện trong Public API | D00.2 A07 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR20/25 + supplier ACL | Test phủ điều cấm “Không xuất hiện trong Public API” và xác minh server state/response | TC-A07.10 | — | PLANNED |
| ACC-A08.01 | P01/P03 | Draft | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Draft” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.01 | — | PLANNED |
| ACC-A08.02 | P01/P03 | Publication độc lập với Sales/Pricing | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Publish atomically và audit đúng actor; thay đổi Publication không tự mở bán hoặc suy ra Pricing Status. | TC-A08.02 | — | PLANNED |
| ACC-A08.03 | P01/P03 | Unpublished/Archived semantics | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Unpublished/Archived semantics” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.03 | — | NEEDS_DECISION |
| ACC-A08.04 | P01/P03 | Publish validation | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Published + Closed vượt gate nội dung/media hiện hành dù không có giá; có giá hợp lệ thì hiển thị, Sales vẫn Closed. | TC-A08.04 | — | PLANNED |
| ACC-A08.05 | P01/P03 | Preview | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Preview” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.05 | — | PLANNED |
| ACC-A08.06 | P01/P03 | Destination listing placement | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Destination listing placement” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.06 | — | PLANNED |
| ACC-A08.07 | P01/P03 | Destination showcase placement | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Destination showcase placement” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.07 | — | PLANNED |
| ACC-A08.08 | P01/P03 | Homepage featured placement | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Homepage featured placement” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.08 | — | PLANNED |
| ACC-A08.09 | P01/P03 | Trip Builder placement | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Trip Builder placement” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.09 | — | PLANNED |
| ACC-A08.10 | P01/P03 | Display priority | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Display priority” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.10 | — | PLANNED |
| ACC-A08.11 | P01/P03 | Publication audit | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Publication audit” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.11 | — | PLANNED |
| ACC-A08.12 | P01/P03 | Missing-price behavior | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Published + Closed thiếu hoặc hết giá hiển thị giới thiệu, amount/total null. Giá hợp lệ có thể hiển thị trong khi CTA bán vẫn khóa. | TC-A08.12 | — | PLANNED |
| ACC-A08.13 | P01/P03 | Customer visibility synchronization | D00.2 A08 · A01–A08 → prototype Admin | Must | ADMIN_AGENT | 04 | BR17/18/22/23 + projection | Xác minh “Customer visibility synchronization” với fixture hợp lệ và trường hợp không khả dụng. Đổi trạng thái atomically, hiển thị public phản ánh publish và audit đúng actor | TC-A08.13 | — | PLANNED |
| ACC-I03.01 | P05 | Accommodation selection | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Accommodation selection” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.01 | — | PLANNED |
| ACC-I03.02 | P05 | Room type | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Room type” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.02 | — | PLANNED |
| ACC-I03.03 | P05 | Dates | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Dates” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.03 | — | PLANNED |
| ACC-I03.04 | P05 | Room quantity | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Room quantity” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.04 | — | PLANNED |
| ACC-I03.05 | P05 | Guest configuration | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Guest configuration” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.05 | — | PLANNED |
| ACC-I03.06 | P05 | Nightly price breakdown | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Nightly price breakdown” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.06 | — | NEEDS_DECISION |
| ACC-I03.07 | P05 | Estimated total | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Estimated total” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.07 | — | PLANNED |
| ACC-I03.08 | P05 | Currency | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Currency” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.08 | — | PLANNED |
| ACC-I03.09 | P05 | Immutable submission snapshot | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Immutable submission snapshot” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.09 | — | PLANNED |
| ACC-I03.10 | P05 | Current price comparison | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Current price comparison” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.10 | — | NEEDS_DECISION |
| ACC-I03.11 | P05 | Availability pending confirmation | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Availability pending confirmation” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.11 | — | PLANNED |
| ACC-I03.12 | P05 | Existing lead authorization boundaries | D00.2 I03 · CRM Extension | Must | ADMIN_AGENT | 07 | BR16/24/25 + scoped Lead Detail | Xác minh “Existing lead authorization boundaries” với fixture hợp lệ và trường hợp không khả dụng. Đọc được bản đã submit trên lead có quyền, giá hiện tại hiển thị riêng | TC-I03.12 | — | PLANNED |
| ACC-P.01 | P04/P14 | Per-night resolution | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV01: line amount 100000 | TC-P.01 | — | PLANNED |
| ACC-P.02 | P04/P14 | Multi-night breakdown | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV02: hai dòng, tổng 240000 | TC-P.02 | — | PLANNED |
| ACC-P.03 | P04/P14 | Cross-season | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV03: 100000 và 140000 | TC-P.03 | — | PLANNED |
| ACC-P.04 | P04/P14 | Weekend/special precedence | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV04: mùa rồi special, 320000 | TC-P.04 | — | NEEDS_DECISION |
| ACC-P.05 | P04/P14 | Rate-plan selection | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | Plan khác room và plan không active trả lỗi có field path | TC-P.05 | — | PLANNED |
| ACC-P.06 | P04/P14 | Room quantity | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV05 tính hai phòng, PV07 từ chối 0 | TC-P.06 | — | PLANNED |
| ACC-P.07 | P04/P14 | Room allocation & occupancy | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV13 từ chối sai tổng và từng giới hạn capacity | TC-P.07 | — | PLANNED |
| ACC-P.08 | P04/P14 | Child surcharge | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV05 thêm 10000/đêm đúng phòng | TC-P.08 | — | NEEDS_DECISION |
| ACC-P.09 | P04/P14 | Extra-bed surcharge | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV05 thêm 15000/đêm đúng phòng | TC-P.09 | — | NEEDS_DECISION |
| ACC-P.10 | P04/P14 | Tax and service fees | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV05 cộng 22500/đêm, inclusive không cộng lần hai | TC-P.10 | — | NEEDS_DECISION |
| ACC-P.11 | P04/P14 | Currency và FX theo policy BR02 | P04/P14 | Conditional | ADMIN_AGENT | 03 | BR01–15 và PV | PV15–16 chỉ áp dụng khi FX được duyệt riêng. Customer ưu tiên KRW hợp lệ và không tự sinh giá KRW. | TC-P.11 | — | NEEDS_DECISION |
| ACC-P.12 | P04/P14 | Money precision and rounding | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | Backend cộng từng đêm, phòng và phụ thu theo precision đã duyệt; breakdown khớp tổng. | TC-P.12 | — | NEEDS_DECISION |
| ACC-P.13 | P04/P14 | Date validity and check-out exclusion | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV06–09 xử lý lịch nhuận và biên năm | TC-P.13 | — | PLANNED |
| ACC-P.14 | P04/P14 | Missing nightly rate | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV11 trả missing night, tổng null | TC-P.14 | — | PLANNED |
| ACC-P.15 | P04/P14 | Expired sell rate | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV12 trả quote-required | TC-P.15 | — | PLANNED |
| ACC-P.16 | P04/P14 | Conflict detection | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV10 từ chối ghi chồng scope và phát hiện legacy conflict | TC-P.16 | — | NEEDS_DECISION |
| ACC-P.17 | P04/P14 | Submit repricing | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV14 trả 409 trước khi tạo lead | TC-P.17 | — | NEEDS_DECISION |
| ACC-P.18 | P04/P14 | Versioned estimate and snapshot | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV17 replay trả receipt cũ, một snapshot | TC-P.18 | — | PLANNED |
| ACC-P.19 | P04/P14 | Backend-authoritative selling price projection | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | PV18: Admin preview và Customer khớp amount/currency/breakdown từ Backend; public không có cost/margin, Customer không tính lại. | TC-P.19 | — | PLANNED |
| ACC-P.20 | P04/P14 | Stay length and quote budget | P04/P14 | Must | ADMIN_AGENT | 03 | BR01–15 và PV | Chấp nhận sát biên plan, từ chối vượt cap | TC-P.20 | — | NEEDS_DECISION |
| ACC-M.01 | P03/P14 | Publication media lifecycle | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Asset staging chưa public; chỉ asset đã duyệt được publish | TC-M.01 | — | NEEDS_DECISION |
| ACC-M.02 | P03/P14 | Metadata and rights | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Thiếu quyền sử dụng chặn publish; captions giữ locale | TC-M.02 | — | PLANNED |
| ACC-M.03 | P03/P14 | Content inspection | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Từ chối MIME giả, active file, oversize | TC-M.03 | — | PLANNED |
| ACC-M.04 | P03/P14 | Referential removal | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Hai property dùng cùng asset, unlink một link giữ file | TC-M.04 | — | PLANNED |
| ACC-M.05 | P03/P14 | Orphan cleanup | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Retry cleanup theo retention và giữ asset có reference | TC-M.05 | — | NEEDS_DECISION |
| ACC-M.06 | P03/P14 | Private document isolation | P03/P14 | Must | ADMIN_AGENT | 03 | BR19–21 | Request thiếu quyền hoặc link quá hạn không đọc file | TC-M.06 | — | NEEDS_DECISION |
| ACC-I.01 | P05/P06/P09 | Trip Builder add/edit/remove | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | Selection canonical giữ qua navigation, xóa thì draft không gửi | TC-I.01 | — | PLANNED |
| ACC-I.02 | P05/P06/P09 | Consultation V1 compatibility | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | Existing valid V1 payload and receipt unchanged | TC-I.02 | D00.1 schema baseline, regression pending | EXISTING_VERIFIED |
| ACC-I.03 | P05/P06/P09 | Versioned consultation submit | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | V2 accepts canonical selection and rejects unexpected fields | TC-I.03 | — | NEEDS_DECISION |
| ACC-I.04 | P05/P06/P09 | Immutable snapshot | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | Submit rồi đổi giá/nội dung, CRM vẫn hiển thị giá cũ | TC-I.04 | — | PLANNED |
| ACC-I.05 | P05/P06/P09 | Price comparison | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | Current estimate tách riêng, unpublish có trạng thái unavailable | TC-I.05 | — | PLANNED |
| ACC-I.06 | P05/P06/P09 | Notification compatibility | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | Một notification event, payload không mang supplier/price/PII | TC-I.06 | — | PLANNED |
| ACC-I.07 | P05/P06/P09 | Retry and atomic lead intake | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | PV17, rollback giữa snapshot/outbox không để bản ghi mồ côi | TC-I.07 | — | PLANNED |
| ACC-I.08 | P05/P06/P09 | No booking, payment, realtime inventory | P05/P06/P09 | Must | ADMIN_AGENT + WEB_AGENT | 07 | BR12/15/16/24/25 | UI và API dùng consultation và trạng thái cần xác nhận | TC-I.08 | — | PLANNED |
| ACC-S.01 | P14/P15 | ADMIN catalog permissions | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Server từ chối Consultant cho CRUD/publish/supplier | TC-S.01 | — | PLANNED |
| ACC-S.02 | P14/P15 | Assigned CONSULTANT scope | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Assigned can read, unassigned/reassigned get 404 | TC-S.02 | — | PLANNED |
| ACC-S.03 | P14/P15 | CSRF and session | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Thiếu/sai token, origin hoặc revoked session bị chặn | TC-S.03 | — | PLANNED |
| ACC-S.04 | P14/P15 | Allowlist and cost isolation | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | So khớp JSON public schema và kiểm prohibited fields | TC-S.04 | — | PLANNED |
| ACC-S.05 | P14/P15 | Draft preview access | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Public thấy 404, admin preview dùng no-store | TC-S.05 | — | PLANNED |
| ACC-S.06 | P14/P15 | Private attachments | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Signed URL hết hạn và file riêng không vào CDN public | TC-S.06 | — | PLANNED |
| ACC-S.07 | P14/P15 | Upload file type and size | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Test oversize và MIME mismatch | TC-S.07 | — | PLANNED |
| ACC-S.08 | P14/P15 | XSS prevention | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Nội dung độc hại render như text hoặc bị từ chối | TC-S.08 | — | PLANNED |
| ACC-S.09 | P14/P15 | SQL parameterization | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Query hostile được xử lý như data, sort phải có trong whitelist | TC-S.09 | — | PLANNED |
| ACC-S.10 | P14/P15 | Rate limiting | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Vượt ngân sách nhận 429 và không đọc/ghi thêm | TC-S.10 | — | PLANNED |
| ACC-S.11 | P14/P15 | Audit | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Publish, sửa price và tải tài liệu để lại event đã commit | TC-S.11 | — | PLANNED |
| ACC-S.12 | P14/P15 | Optimistic concurrency | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Một edit thắng, stale update nhận 412 | TC-S.12 | — | PLANNED |
| ACC-S.13 | P14/P15 | Transaction integrity | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Lỗi audit/snapshot gây rollback thay đổi liên quan | TC-S.13 | — | PLANNED |
| ACC-S.14 | P14/P15 | Snapshot immutability | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Runtime update/delete bị từ chối | TC-S.14 | — | PLANNED |
| ACC-S.15 | P14/P15 | No sensitive logging | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Log/error inspection không phát hiện PII/supplier/storage credentials | TC-S.15 | — | PLANNED |
| ACC-S.16 | P14/P15 | Cache isolation | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | No-store trên Admin, snapshot, estimate, draft, supplier | TC-S.16 | — | PLANNED |
| ACC-S.17 | P14/P15 | Least privilege grants | P14/P15 | Must | ADMIN_AGENT | 08 | Task 03 controls và D00.7 | Runtime roles chỉ thực hiện quyền khai báo; anon không có schema access | TC-S.17 | — | PLANNED |
| ACC-D.01 | P02/P03/P05/P14 | Ten destination namespace | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Canonical IDs đủ 10, reject unknown, Đà Nẵng rollout trước | TC-D.01 | — | PLANNED |
| ACC-D.02 | P02/P03/P05/P14 | Catalog stable identity | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Slug unique theo destination, revision giữ property stable ID | TC-D.02 | — | PLANNED |
| ACC-D.03 | P02/P03/P05/P14 | Translation parity | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Locale unique, ko/vi complete trước publish | TC-D.03 | — | PLANNED |
| ACC-D.04 | P02/P03/P05/P14 | Room capacity constraints | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | DB và server từ chối sức chứa sai | TC-D.04 | — | PLANNED |
| ACC-D.05 | P02/P03/P05/P14 | Rate and date integrity | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Từ chối range rỗng/đảo và currency mismatch | TC-D.05 | — | PLANNED |
| ACC-D.06 | P02/P03/P05/P14 | Published pointer and placement | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Public chỉ resolve revision đúng pointer, publish cập nhật atomically | TC-D.06 | — | PLANNED |
| ACC-D.07 | P02/P03/P05/P14 | Historical referential integrity | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Archive preserves references, hard delete bị từ chối | TC-D.07 | — | PLANNED |
| ACC-D.08 | P02/P03/P05/P14 | Versioned snapshots | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Lead cũ nullable, snapshot mới gắn FK và version đúng | TC-D.08 | — | PLANNED |
| ACC-D.09 | P02/P03/P05/P14 | Supplier contracts and retention | P02/P03/P05/P14 | Must | ADMIN_AGENT | 02/03/07 | Conceptual ERD và BR | Quyền riêng, date range đúng, lifecycle theo PO | TC-D.09 | — | NEEDS_DECISION |
| ACC-Q.01 | P08/P12/P14/P15 | Admin prototype approval | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | PO review đủ 8 screens, các state và API mapping | TC-Q.01 | — | PLANNED |
| ACC-Q.02 | P08/P12/P14/P15 | Customer prototype approval | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | WEB_LEAD/PO review đủ 4 screens, responsive/a11y | TC-Q.02 | — | BLOCKED |
| ACC-Q.03 | P08/P12/P14/P15 | Pricing QA | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | PV01–18 pass sau chốt BR | TC-Q.03 | — | PLANNED |
| ACC-Q.04 | P08/P12/P14/P15 | Security and RBAC QA | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | Admin/public/assigned and unassigned negative cases pass | TC-Q.04 | — | PLANNED |
| ACC-Q.05 | P08/P12/P14/P15 | E2E and regressions | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | Customer→CRM→notification, V1 replay/consent và Task 03 baseline | TC-Q.05 | — | PLANNED |
| ACC-Q.06 | P08/P12/P14/P15 | Accessibility and responsive | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | Keyboard, focus return, touch viewport, reduced motion verified | TC-Q.06 | — | PLANNED |
| ACC-Q.07 | P08/P12/P14/P15 | Owner demo | P08/P12/P14/P15 | Must | ADMIN_AGENT + WEB_AGENT | 01/08/09 | Prototype và E2E evidence | Hai Lead review và PO ký checklist cùng synthetic evidence | TC-Q.07 | — | PLANNED |
| ACC-G.01 | P07/P13 | Master Spec/RTM and scope persistence | D00.10–12 · P07/P13 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | P01–P17 có truy vết hai chiều, ID và acceptance đầy đủ | TC-G.01 | D00.2/D00.8 doc baseline | EXISTING_VERIFIED |
| ACC-G.02 | P09 | Contract First | D00.10–12 · P09 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Hai Lead duyệt schemas và compatibility trước thay đổi API | TC-G.02 | — | PLANNED |
| ACC-G.03 | P10 | Dual agent ownership | D00.10–12 · P10 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Một writer cho từng source/shared file và handoff có ID | TC-G.03 | — | PLANNED |
| ACC-G.04 | P11 | Ten stages with explicit gates | D00.10–12 · P11 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | ACC-00 đến ACC-09 chỉ mở khi đủ entry criteria và có chỉ thị | TC-G.04 | — | PLANNED |
| ACC-G.05 | P12 | Cross-agent review and Owner Acceptance | D00.10–12 · P12 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Mỗi milestone có reviewer, PO sign-off và demo evidence | TC-G.05 | — | PLANNED |
| ACC-G.06 | P13 | Checkpoint / evidence | D00.10–12 · P13 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Có status, evidence, dependency và action cho D00.1–12 | TC-G.06 | — | PLANNED |
| ACC-G.07 | P15 | Task 03 and Web protection | D00.10–12 · P15 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Git diff chỉ thêm/chỉnh docs Stage 00, giữ task Web | TC-G.07 | — | PLANNED |
| ACC-G.08 | P02/P16 | Da Nang roadmap priority proposal | D00.10–12 · P02/P16 | Must | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Master Spec nêu thứ tự và dependency với nhánh Commerce/Web | TC-G.08 | — | PLANNED |
| ACC-G.09 | P17 | Production NO-GO | D00.10–12 · P17 | Gate | ADMIN_AGENT + WEB_AGENT | 00–09 | Cross-agent ownership và Stage Gates | Không mở production khi PO chưa nghiệm thu launch gates | TC-G.09 | — | PLANNED |

## Checkpoint Stage 00

| Deliverable | Status và evidence | Dependency / next action |
|---|---|---|
| D00.1 | Admin/API/DB source pass hoàn tất, D00.1 inventory | WEB_AGENT bàn giao phần Customer; QA xác minh effective grants về sau |
| D00.2 | Approved scope, 12 giao diện và ACC-I03 persisted | WEB_LEAD review W01–W04 |
| D00.3 | BR01–25 được ghi với trạng thái và owner | PO và Leads chốt policy trước contract freeze |
| D00.4 | Pricing draft và PV01–18 có kết quả dự kiến | Chốt precedence, FX, thuế, occupancy và repricing |
| D00.5 | Conceptual ERD, migration và grant strategy | AL review cardinality, transactional boundaries và provider |
| D00.6 | Candidate inventory và versioned intake proposal | AL/WL đồng review schema và compatibility |
| D00.7 | Security spec theo Task 03 | PO chốt quyền Consultant và retention; verify negative grants ở QA |
| D00.8 | RTM và P01–P17 coverage | Web review, test execution thuộc các stage triển khai |
| D00.9 | Admin List + Detail prototype plan | PO prototype acceptance; Web bàn giao plan tương đương |
| D00.10 | 10 stage, scope và dependency graph | Leads review thứ tự roadmap, PO duyệt |
| D00.11 | [ACC-00-WEB và PROJECT_SYNC_SUMMARY](../../.agents/HANDOFF.md#acc-00-web) | WEB_AGENT phản hồi, WEB_LEAD xác nhận |
| D00.12 | WAITING_FOR_WEB_HANDOFF | Đối chiếu Customer evidence, rồi đánh giá READY_FOR_REVIEW; giữ Stage 01 đóng |


## ACC-01 · Khảo sát hiện trạng Lưu trú V1 · 2026-12-05

**READY_FOR_OWNER_REVIEW.** Owner đã duyệt P01–P07. Đợt này dùng mã ACC-01 cho khảo sát theo chỉ thị mới nhất. Dòng ACC-01 trong roadmap D00.10–12 vẫn ghi cổng **Architecture & Contract Freeze**. Khảo sát này cung cấp đầu vào cho cổng đó. Các quyết định chi tiết ở BR/WD, schema, DTO và prototype đầy đủ vẫn chờ chốt trước khi mở ACC-02. Phạm vi xác minh gồm đọc source/migration và GET chỉ đọc trên runtime local sẵn có, không thay đổi ứng dụng, cấu hình, DB hoặc production; không chạy suite/build.

Nguồn nền: [RTM và đặc tả 4W/8A](#d008--requirements-traceability-matrix), [Web Discovery ACC-00](../reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md), [Showcase V2](../reports/web/TASK-DANANG-ACCOMMODATION-SHOWCASE-V2_REPORT.md), [APM-01](../reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). APM-01 có cả hồ sơ prototype và triển khai thật nối tiếp. Các màn phòng/lịch giá trong ảnh demo cũ là bằng chứng thiết kế. Các mục F01–F08 của Tour riêng có bằng chứng luồng thật local, F09–F10 thiếu tiêu chí trong hồ sơ. Phân loại bên dưới đánh giá khả năng dùng lại source hiện tại.

### Hiện trạng và mức độ hoàn thiện

| Hạng mục | Mức hiện tại | Phân loại | Source, phần thiếu và phụ thuộc |
|---|---|---|---|
| ACC-A01 · Danh sách | Catalog chung hoạt động ở local, giao diện cần phiên ADMIN | EXTEND | [ProductList](../../apps/admin/src/features/products/ProductList.tsx), [inventory](../../apps/api/src/modules/admin/catalog-drafts.ts). Giữ list/tìm kiếm/phân trang, filter theo ngành, trạng thái, điểm đến. Bổ sung loại cơ sở, sao, khu vực, phòng/rate plan và trạng thái đủ dữ liệu. Cần schema ACC-02. |
| ACC-A02 · Hồ sơ | Luồng tạo, đọc và sửa hồ sơ chung; lưu slug, điểm đến, tên, tóm tắt, overview VI/KO và content | EXTEND | [Editor](../../apps/admin/src/features/products/ProductEditor.tsx), [draft API](../../apps/api/src/modules/admin/routes.ts), [migration 008](../../apps/api/migrations/008_catalog_admin_drafts.sql). Cần loại hotel/resort/villa, sao, thương hiệu, địa chỉ, tọa độ, timezone và mapping ID cơ sở. |
| ACC-A03 · Media | Media manager chung xuất hiện trên hồ sơ đã lưu, payload có cover/gallery/video | EXTEND | [ProductMediaManager](../../apps/admin/src/features/products/media/ProductMediaManager.tsx), [shared media RLS](../../apps/api/migrations/018_shared_product_media_v2.sql), [storage](../../apps/api/src/modules/catalog/media-storage.ts). Giữ asset library, alt/caption KO/VI và reference; thêm gallery hạng phòng, quyền sử dụng, thứ tự và lifecycle. Không mặc định áp dụng policy gắn ảnh legacy riêng Tour. |
| ACC-A04 · Hạng phòng | Có đặc tả và demo cũ; thiếu mô hình nghiệp vụ hiện hành | NEW | [D00.2 và D00.5](#admin--acc-a01-đến-acc-a08). Cần room ID, nội dung VI/KO, diện tích, giường, giới hạn adult/child/tổng, extra bed, tiện nghi và media theo phòng. |
| ACC-A05 · Giá | Public DTO có giá tóm tắt; fixture local dùng quote-only. Chưa có giá theo đêm/hạng phòng | NEW / BLOCKED | [Tour pricing](../../apps/api/migrations/015_private_tour_pricing.sql) và [public Tour pricing](../../apps/api/migrations/024_public_private_tour_pricing.sql) là mẫu chia kênh và tính server. Wave 02 cần giá bán nhập trực tiếp theo plan và lịch hiệu lực, estimate server và phụ thu đã duyệt. Chờ BR01–15 liên quan. |
| ACC-A06 · Tiện nghi/chính sách | Editor chung có policy/FAQ dạng content; Showcase có điểm nổi bật tĩnh | EXTEND | [Editor](../../apps/admin/src/features/products/ProductEditor.tsx), [migration content](../../apps/api/migrations/011_catalog_editor_content.sql). Cần taxonomy tiện nghi có lọc và scope cơ sở/phòng, giờ nhận/trả, trẻ em, hủy/đổi và điều kiện per plan. Kiểm lại quyền ghi content khi published vì migration mở rộng live content [022](../../apps/api/migrations/022_private_tour_content_write.sql) chỉ cho Tour. |
| ACC-A07 · Nhà cung cấp/nội bộ | Chưa có mô hình Lưu trú có xác minh | NEW / BLOCKED | [Tour finance](../../apps/api/migrations/014_catalog_private_tour_finance.sql) chỉ là mẫu tách quyền. Cần nhà cung cấp, hợp đồng/hiệu lực, vốn, tài liệu riêng, retention và audit; phụ thuộc BR20–21, BR25. |
| ACC-A08 · Công khai/hiển thị | Có publish/unpublish, archive nháp và modal xem nội dung đã lưu | EXTEND | [Editor](../../apps/admin/src/features/products/ProductEditor.tsx), [publicationIssues](../../apps/api/src/modules/admin/catalog-drafts.ts). Validate chung kiểm song ngữ, cover/alt và giá tóm tắt; chưa kiểm phòng, plan, policy hay quyền media của Lưu trú. Website status, PDP preview và cập nhật placement chuyên sâu hiện gắn với Tour. Cần checklist, revision công khai và phân phối đồng nhất. |
| ACC-W01 · Destination Showcase | Prototype có source, trạng thái REVIEW | EXTEND / REPLACE | [DaNangExperiencePage](../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx), [Accommodation3DScene](../../apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx), [fixture](../../apps/web/src/features/destinations/data/da-nang.config.js). Giữ giao diện, bộ lọc và chọn khách sạn; thay nguồn tĩnh bằng published featured DTO. Thiếu mapping ID và CTA Explorer đang dùng thông báo. |
| ACC-W02 · Explorer | Có thiết kế, Registry BLOCKED; chưa thấy route/module chuyên biệt | NEW / BLOCKED | [Router](../../apps/web/src/App.jsx), [handoff W02](../../.agents/HANDOFF.md#acc-w02-coordination). Giữ primitives tìm kiếm/filter của Marketplace; cần mặt hiển thị quyết định theo WD-01, facets sao/khu vực/tiện nghi, phân trang và giữ selection. |
| ACC-W03 · Chi tiết | Modal Showcase và PDP Catalog chung; chưa có detail Lưu trú đầy đủ | EXTEND | [ProductDetail](../../apps/web/src/pages/Marketplace/ProductDetail.jsx), [PDP Foundation](../../apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx). Giữ shell/gallery/trạng thái; thêm chi tiết cơ sở, phòng, sức chứa, địa chỉ và chính sách. Modal hiện chỉ là bản đọc nhanh. |
| ACC-W04 · Chọn phòng/tóm tắt | Trip Builder giữ type, tên và ID fixture; chưa có chọn phòng hoặc tính giá đêm | EXTEND / NEW | [TripBuilderContext](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx), [TripBuilderMorph](../../apps/web/src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.jsx). Cần ngày, phân khách theo phòng, validation/estimate server, cập nhật hoặc xóa selection và xử lý thay đổi dữ liệu. |

### Kiến trúc dùng lại và mức tích hợp

| Thành phần | Phân loại và điểm nối |
|---|---|
| Catalog và PostgreSQL | **REUSE** taxonomy, 10 destination ID, UUID/slug, `products`, `product_media`, `product_content`, `product_placements`, projection published và audit/revision. [Migration 007](../../apps/api/migrations/007_product_catalog.sql), [migration 019](../../apps/api/migrations/019_shared_product_rich_content.sql). **NEW** phần mở rộng cơ sở–phòng–rate plan–rule–supplier và snapshot; chưa thấy bảng chuyên biệt trong migrations. Dùng một product identity và một nguồn publication để tránh hai danh mục. |
| Public API, Marketplace và PDP | **REUSE** Catalog public listing/detail, locale/filter theo ngành, thẻ Marketplace, URL PDP và shell chung. **EXTEND** read model cho room/policy/facets, featured theo destination và placement. [Public catalog routes](../../apps/api/src/modules/catalog/routes.ts), [Marketplace](../../apps/web/src/pages/Marketplace/Marketplace.jsx). Fixture Marketplace local và dữ liệu Showcase là hai nguồn có sẵn, chưa có liên kết định danh được xác minh. |
| Giá và Admin | **REUSE** hạ tầng role ADMIN, revision/conflict, transaction/audit, pattern Admin Preview và cùng engine server cho Admin/Public. **REPLACE** nguồn fixture/report giá tĩnh và phép tính phía client cho estimate chính thức. **NEW** tính theo đêm/phòng của Lưu trú; giữ nguyên engine, UI và payload Tour. |
| Destination và Trip Builder | **EXTEND** section W01 và trip state; thêm canonical selection từ property/room/rate-plan ID, ngày, khách và estimate version. Giữ lựa chọn prototype/legacy tương thích khi đọc. **REPLACE** fixture ID làm khóa nghiệp vụ khi có mapping đã duyệt. |
| Consultation, CRM và Notification | **REUSE** form/receipt, chống gửi trùng, transaction lead/outbox, CRM assigned-only và pattern snapshot giá Tour. **NEW** hợp đồng Accommodation versioned hoặc adapter được hai Lead duyệt, resolve selection/reprice server-side, snapshot bất biến và so sánh current price riêng. **BLOCKED** nếu chưa chốt BR15/16/24/25. Schema [Consultation V1](../../packages/contracts/consultation/v1/request.schema.json) đóng và hiện đã có `privateTour`; [repository](../../apps/api/src/modules/leads/repository.ts), [CRM store](../../apps/api/src/modules/admin-leads/store.ts) và [LeadDrawer](../../apps/admin/src/features/leads/LeadDrawer.tsx) chỉ chứng minh nhánh snapshot Tour, chưa có snapshot Lưu trú. |

### Quyết định cần Owner chốt

| Nhóm | Quyết định trước khi triển khai |
|---|---|
| Giá hợp đồng và hiển thị · BR01–07 | Currency gốc và currency hiển thị; nguồn FX, thời hạn và làm tròn; giá thuế/phí inclusive hay exclusive; thứ tự base/weekend/season/special, quy tắc overlap và ngày cuối tuần. |
| Ngày/khách/phòng · BR08–15, WD-03–04 | Timezone, check-out loại trừ, giới hạn đêm, có cho nhiều loại phòng trong một yêu cầu hay một loại × N, tuổi trẻ em, extra bed, cách cộng phí và hành vi khi giá đổi. Chốt luồng gửi quote-required và đồng bộ ngày với Trip Builder. |
| Publication và dữ liệu · BR17–22 | Hồ sơ tối thiểu để publish, policy cho quote-only, revision khi sửa bản live, ẩn/archive, nguồn khách sạn Đà Nẵng có quyền dùng hình và mapping IDs, quyền tài liệu nhà cung cấp và retention. |
| Customer và CRM · WD-01–02/05–06, BR24–25 | Explorer dạng sheet hay URL riêng; DTO song ngữ; thứ tự Destination, Marketplace, Homepage và cách lọc quote-only; cách version intake, ai xem giá hiện tại/snapshot, giới hạn CONSULTANT. Giá vốn và hồ sơ nhà cung cấp ở kênh nội bộ. |

### Thứ tự đề xuất ACC-02–ACC-08

Các stage dưới đây giữ phân công trong Master Spec. Trước ACC-02, hai Lead đối chiếu BR/WD, xác nhận identity + projection, prototype 4W/8A và đóng băng contract theo quyết định Owner. ACC-01 hiện tại chỉ là khảo sát.

| Stage | Đầu ra và phụ thuộc |
|---|---|
| ACC-02 | Bổ sung property/room/amenity/policy, identity và publication trên Catalog hiện có. Chốt mapping cơ sở Đà Nẵng và quyền truy cập trước khi giao DTO. |
| ACC-03 | Backend tính giá theo đêm từ selling price nhập theo Room Type/Rate Plan/kỳ hiệu lực, số phòng, occupancy và phụ thu. Tách media và dữ liệu nội bộ; chờ BR và fixture liên quan. |
| ACC-04 | Hoàn thiện A01–A08 trên editor, media và publication hiện hữu. Tích hợp đủ role, trạng thái và preview với ACC-02/03. |
| ACC-05 | WEB_AGENT dùng một bộ fixture theo contract ACC-02/03 cho W01–W04; có thể song song ACC-04 khi DTO ổn định. Giữ Marketplace/PDP chung, thay nguồn tĩnh của Showcase. |
| ACC-06 | Tích hợp API thật trên local; kiểm tra từng projection và placement, quote-only và hide/archive. Chỉ mở khi ACC-03/04/05 sẵn sàng. |
| ACC-07 | Gắn selection vào Trip Builder, Consultation versioned, snapshot CRM/Notification và xác nhận lại giá. Bảo toàn luồng V1 và Tour riêng. |
| ACC-08 | QA liên nhóm trên dữ liệu synthetic theo RTM, gồm giá, publication, RBAC/privacy, media, idempotency và hồi quy Tour/CRM. P06 giữ booking, payment và realtime inventory ngoài V1. |

### URL để Owner xem hiện trạng

- [Admin Lưu trú](http://localhost:3000/admin/products/accommodation) và [form tạo hồ sơ](http://localhost:3000/admin/products/accommodation/new). Đường dẫn danh sách trả HTTP 200 ở SPA; inventory trả 401 khi ẩn danh, nên nghiệm thu nội dung Admin cần phiên ADMIN.
- [Showcase Đà Nẵng](http://localhost:3000/destinations/da-nang#accommodation). Trang trả HTTP 200, section xác định từ source. Chưa kiểm tra tương tác trình duyệt trong lượt này.
- [Marketplace lọc Lưu trú](http://localhost:3000/marketplace?category=accommodation) và [PDP fixture local](http://localhost:3000/marketplace/products/shop03-demo-accommodation). Public API local trả một mục `shop03-demo-accommodation`, có `illustrative:false` và `quote-only`. APM-01 ghi đây là dữ liệu mẫu có nguồn Catalog; kết quả local chưa xác lập hồ sơ kinh doanh thật hay dữ liệu production.


### Đối chiếu dữ liệu nghiệp vụ synthetic ACC-001–ACC-005

Các mã dưới đây là nhãn tham chiếu phục vụ review. Giá, sức chứa và loại phòng do Owner cung cấp để khảo sát. Các ví dụ tính toán chỉ minh họa trên giấy. Chưa có quy tắc chính thức về ngày áp dụng, quyền lợi, thuế/phí hay xác nhận còn phòng.

| Mẫu | Đối chiếu source và phân loại |
|---|---|
| **ACC-001 · Resort 5 sao** | **REUSE** một hồ sơ Catalog song ngữ và media chung cấp cơ sở. **EXTEND** hồ sơ loại resort/hạng sao. **NEW** bốn loại đơn vị bán bên dưới, mỗi loại có diện tích, sức chứa, ảnh, tiện nghi và rate plan riêng. Pool Villa vẫn là một loại đơn vị thuộc resort trong mẫu này. |
| **ACC-002 · Khách sạn 4 sao** | **EXTEND** cùng mô hình cơ sở/phòng với ACC-001 cho Superior, Deluxe, Twin và Family. Giữ tên loại phòng, cấu hình giường và sức chứa thành các thuộc tính riêng. **NEEDS_DECISION** về biến thể giường và cách lưu giá nếu các cấu hình bán khác nhau. |
| **ACC-003 · Villa nguyên căn** | **REUSE** hồ sơ và media. **EXTEND** mô hình đơn vị bán để hỗ trợ nguyên căn, sức chứa toàn căn và giá theo căn cho kỳ áp dụng. Màn danh sách Lưu trú trong checkout hiện gắn nhãn `/ phòng / đêm` cho giá số. **REPLACE** nhãn cố định bằng đơn vị theo DTO khi có giá theo căn hoặc kỳ. **NEEDS_DECISION** về kỳ tính giá và phụ thu khách vượt mức bao gồm. |
| **ACC-004 · Căn hộ dịch vụ** | **EXTEND** cùng mô hình cơ sở/đơn vị bán. **NEW** điều kiện giá theo độ dài kỳ lưu trú. **NEEDS_DECISION** về ngưỡng, cách tính theo đêm/tuần/tháng, đêm lẻ, và tương tác giữa mức theo kỳ với giá ngày đặc biệt. |
| **ACC-005 · Homestay Hội An** | **REUSE** hồ sơ Catalog với Đà Nẵng là điểm đến cha theo mẫu. **BLOCKED** nếu dùng cơ chế điểm phụ hiện hành để gắn Hội An cho Lưu trú. Migration 007 chỉ có 10 destination ID, migration 025 và validation chỉ gắn Hội An cho Tour riêng ở Đà Nẵng. **NEEDS_DECISION** về Hội An là khu vực con hay điểm hiển thị phụ có định danh riêng, cùng hành vi lọc và liên kết. |

**ACC-001 · Dữ liệu tham chiếu nguyên gốc**

| Hạng phòng | Giá tham chiếu (KRW/đêm) | Diện tích | Sức chứa tham chiếu |
|---|---:|---:|---|
| Deluxe Garden | 150.000 | 42 m² | 2 người lớn + 1 trẻ em |
| Deluxe Ocean | 190.000 | 48 m² | 2 người lớn + 1 trẻ em |
| Family Suite | 320.000 | 75 m² | 4 người lớn + 2 trẻ em |
| Pool Villa | 650.000 | 250 m² | 6 người lớn + 3 trẻ em |

Các số sức chứa chưa quy định số khách bao gồm trong giá, tuổi trẻ em hay quyền thêm giường. Ví dụ minh họa khi giả định giá áp dụng đồng nhất cả hai đêm và chưa cộng khoản nào: 1 Deluxe Garden và 1 Deluxe Ocean × 2 đêm có tạm tính **680.000 KRW**, với hai dòng giá **150.000** và **190.000 KRW** mỗi đêm. Trường hợp này giúp phân biệt số lượng phòng với giỏ nhiều hạng phòng, vốn còn mở ở WD-03.

| Nghiệp vụ | Phân loại và bằng chứng |
|---|---|
| Nhiều loại phòng, ảnh và tiện nghi riêng | **REUSE** UUID/slug, thư viện asset, alt/caption KO/VI cấp Catalog. **NEW** room ID, album và tiện nghi theo phòng, và tách thuộc tính phòng khỏi tiện nghi toàn cơ sở. Checkout có [AccommodationList](../../apps/admin/src/features/products/AccommodationList.tsx) với `roomTypeCount` và metadata dạng tùy chọn, dùng [inventory chung](../../apps/api/src/modules/admin/catalog-drafts.ts). Các trường giao diện chưa có mô hình phòng tương ứng ở backend. |
| Giá ngày thường, cuối tuần, cao điểm, ngày lễ | **REUSE** mẫu kiểm tra khoảng ngày và phát hiện giao nhau từ [Tour pricing](../../apps/api/src/modules/admin/tour-pricing.ts). **NEW** lịch giá theo từng room/plan/đêm. **NEEDS_DECISION** về ngày cuối tuần, ngày lễ theo lịch nào, thứ tự ưu tiên nếu các lớp trùng nhau, và xử lý đêm thiếu giá (BR05–10). |
| Rate Plan và bữa ăn | **NEW** rate plan theo hạng phòng và ngày hiệu lực. Cần đánh giá Room Only, Breakfast, Half Board, Full Board. **NEEDS_DECISION** về việc Non-refundable là plan riêng hay điều kiện hủy gắn với từng plan bữa ăn, cách định giá bữa ăn cho trẻ em và quyền lợi theo đêm. Package của Tour chỉ là nguồn tham khảo về UI và validation. |
| Sức chứa, tuổi, giường phụ, hủy | **EXTEND** nội dung policy/FAQ song ngữ. **NEW** validation số người lớn, trẻ em và tổng theo từng phòng, tuổi lúc check-in, giường phụ và điều khoản hủy theo plan. **NEEDS_DECISION** về khách bao gồm trong giá, ngưỡng tuổi, extra bed có tăng sức chứa hay chỉ thay cách bố trí, cutoff hủy và mức phí (BR12–14). |
| Estimate từng đêm, nhiều phòng, nhiều loại phòng, phụ thu | **REUSE** mẫu estimate server + revision của [Tour](../../apps/api/src/modules/catalog/tour-pricing-routes.ts). **NEW** breakdown theo đêm/phòng/plan, phân bổ khách, phụ thu theo đêm/phòng/khách và xử lý đổi giá. **REPLACE** giá tóm tắt hoặc phép tính client làm nguồn tổng tiền. **BLOCKED** cho contract giỏ nhiều loại phòng tới khi chốt WD-03. **NEEDS_DECISION** về cộng dồn phụ thu, thuế/phí, cách xử lý giá đổi và chênh lệch làm tròn (BR04, BR11–16). |
| KO/VI, KRW/VND và giá bán | **REUSE** nội dung KO/VI và nguyên tắc tách dữ liệu nội bộ. **EXTEND** KO/VI cho room, tiện nghi và điều khoản. Wave 02 nhập selling price cùng currency của plan; Customer ưu tiên KRW với giá hợp lệ. Nguồn FX và rounding vẫn thuộc BR02–04. Giữ dữ liệu nội bộ theo quyền và đánh giá dependency trước khi thay đổi. |
| Marketplace, PDP và Destination | **REUSE** danh mục, card, shell PDP, gallery và published projection. **EXTEND** listing có giá/đơn vị phù hợp, PDP nhận room/plan, và Destination lấy cùng product ID và placement. **REPLACE** fixture Showcase làm nguồn nghiệp vụ. **BLOCKED** cho placement Hội An của Lưu trú với rule riêng Tour đang có. [Public Catalog](../../apps/api/src/modules/catalog/routes.ts) · [Showcase](../../apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx) · [Migration 025](../../apps/api/migrations/025_catalog_hoi_an_secondary.sql). |
| Trip Builder và CRM Snapshot | **EXTEND** lựa chọn type/tên/ID trong [Trip Builder](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) thành selection có room/plan, ngày, phân bổ khách và estimate version. **REUSE** transaction intake và snapshot Tour làm mẫu. **NEW** snapshot Lưu trú bất biến với breakdown/public total đã gửi, tách giá hiện tại và giữ giá vốn ở kênh riêng. **BLOCKED** nếu đưa thẳng field mới vào [Consultation V1](../../packages/contracts/consultation/v1/request.schema.json) vì schema đóng. Cần chốt contract versioned (BR24), reprice trước submit và quy tắc quyền CRM. [Lead repository](../../apps/api/src/modules/leads/repository.ts). |

**Trạng thái: READY_FOR_OWNER_REVIEW.** Các mẫu bổ sung đầu vào cho ACC-02/03 và kiểm tra biên WD-03 ở ACC-07. Đợt này chỉ đọc source và bổ sung báo cáo, không seed dữ liệu, chạy build/test, sửa code hoặc deploy.


## ACC-02 · Accommodation Business Spec · 2026-12-05

**Phạm vi hiện hành theo quyết định Owner mới nhất:** giữ tám tab Admin và các thao tác prototype, tái sử dụng Shared Catalog và Tour riêng V1. Quyết định này thay phương án năm tab. Giữ bốn đợt và mã BR01–BR20 theo [Business Rules Register](#d003--business-rules-register). Các phần TPMS và ACC-01 vẫn là nguồn yêu cầu, dữ liệu mẫu và bằng chứng lịch sử.

| Tab Admin | Đợt 01 | Đợt tiếp theo |
|---|---|---|
| Thông tin & phân loại | Hồ sơ Catalog, loại hình, sao, khu vực, địa chỉ, tọa độ, nội dung KO/VI | Public projection ở đợt 03 |
| Hình ảnh & Video | Cover, gallery, sửa alt/caption, video qua kho media chung | Trình bày public ở đợt 03 |
| Hạng phòng | Quản lý danh sách, lọc/sắp xếp, tạo/sửa/nhân bản/ẩn/xóa, mã, diện tích, sức chứa, giường, media và tiện nghi riêng | Rate Plan theo hạng ở đợt 02 |
| Bảng giá & phụ thu | Giữ giao diện và trường số gói giá chờ nghiệp vụ | Nhập selling price theo Room Type/Rate Plan/kỳ hiệu lực, preview Backend và phụ thu ở đợt 02 |
| Tiện ích & dịch vụ | Tiện ích cơ sở/phòng, dịch vụ bao gồm/không bao gồm | Dữ liệu public ở đợt 03 |
| Chính sách & FAQ | Giờ nhận/trả, ghi chú KO/VI trẻ em/giường phụ/hoàn hủy, policy và FAQ | Áp quy tắc vào giá ở đợt 02 |
| Nhà cung cấp | Tên, liên hệ, email, ghi chú nội bộ trong Admin | Hợp đồng và tệp riêng chờ quyết định BR20 |
| Hiển thị website | Giữ giao diện, trạng thái và thao tác Catalog hiện hữu | Hoàn thiện projection/vị trí/preview Customer ở đợt 03 |

Accommodation dùng product ID của Catalog; Room Type có UUID ổn định thuộc đúng product và metadata riêng. Cấu trúc dự kiến giữ Accommodation → Room Types → Rate Plans → Rates/Surcharges. Đợt 01 giữ điểm nối UI cho gói giá; lưu và tính giá theo plan thuộc đợt 02. Chính sách tài chính và tài liệu nhà cung cấp dùng dữ liệu Admin riêng. Booking, thanh toán và tồn phòng realtime chưa triển khai.

### Truy vết BR01–BR20

| Mã TPMS | Nội dung và điểm quyết định | Đợt |
|---|---|---|
| BR01 | Currency của selling price nhập trực tiếp; Customer ưu tiên KRW · APPROVED về hiển thị | 02 |
| BR02 | Nguồn, thời hạn FX và làm tròn · NEEDS_DECISION | 02 |
| BR03 | Minor units/precision và JSON · đề xuất kỹ thuật, chờ contract | 02 |
| BR04 | Thuế và phí bao gồm hoặc cộng riêng · NEEDS_DECISION | 02 |
| BR05 | Ưu tiên giá theo ngày, mùa, cuối tuần và đặc biệt · NEEDS_DECISION | 02 |
| BR06 | Chồng lấn giữa/lớp cùng loại · NEEDS_DECISION | 02 |
| BR07 | Ngày cuối tuần · NEEDS_DECISION | 02 |
| BR08 | Timezone theo cơ sở · đề xuất, NEEDS_DECISION | 02 |
| BR09 | Check-out loại trừ · đề xuất, NEEDS_DECISION | 02 |
| BR10 | Thiếu giá giữ tổng null; Published + Closed vẫn giới thiệu và khóa thao tác thương mại | 02/04 |
| BR11 | Giới hạn số đêm theo plan · NEEDS_DECISION | 02 |
| BR12 | Phân bổ khách/phòng, giỏ nhiều hạng · NEEDS_DECISION; đợt 01 kiểm sức chứa cơ bản | 02/03 |
| BR13 | Nhóm tuổi, thời điểm tính tuổi · NEEDS_DECISION | 02 |
| BR14 | Giường phụ và cộng dồn phụ thu · NEEDS_DECISION; đợt 01 lưu mô tả | 02 |
| BR15 | Tính lại và xác nhận khi giá đổi · NEEDS_DECISION | 04 |
| BR16 | Phiên bản snapshot và trường bất biến · đề xuất, chờ contract | 04 |
| BR17 | Hành vi unpublish/archive đối với selection · NEEDS_DECISION | 03/04 |
| BR18 | Revision làm việc khi sửa bản đã công khai · NEEDS_DECISION | 03 |
| BR19 | Provider/quyền sử dụng public media · NEEDS_DECISION; đợt 01 dùng kho Catalog hiện có | 03 |
| BR20 | Phân quyền và storage tài liệu nhà cung cấp · NEEDS_DECISION; đợt 01 lưu hồ sơ nội bộ cơ bản | 01/đợt sau |

### Thứ tự triển khai

1. **Đợt 01** — Hoàn thiện Admin/API/PostgreSQL cho thông tin, media, hạng phòng, tiện ích, chính sách, nhà cung cấp.
2. **Đợt 02 · LOCKED** — Admin nhập giá bán theo Room Type, Rate Plan và kỳ hiệu lực. Sau khi mở gate, Backend chỉ xử lý giá bán hợp lệ, giá từng đêm, số phòng, occupancy, phụ thu và tổng tiền; nối Admin preview và Customer cùng kết quả.
3. **Đợt 03** — Customer Website, PDP, chọn phòng và hiển thị website.
4. **Đợt 04** — Trip Builder, Consultation, CRM và nghiệm thu tổng thể.

Mỗi đợt demo local và chờ Owner Acceptance trước khi chuyển tiếp. Tiêu chí Đợt 02 gồm giá Admin nhập được truy vết đúng Room Type/Rate Plan/kỳ hiệu lực; Admin preview và Customer khớp kết quả Backend cho nhiều đêm/phòng, occupancy và phụ thu; thiếu hoặc hết hiệu lực thì tổng null; Published + Closed hiển thị đúng giá hợp lệ hoặc nội dung giới thiệu và giữ khóa bán. Test xác nhận không suy ra giá từ NET, giá vốn hoặc fixture và không bắt buộc dữ liệu markup/margin/profit. Quyết định này chỉ cập nhật phạm vi tài liệu; Wave 02 vẫn LOCKED, chưa triển khai source, migration hoặc API. Giữ nguyên dữ liệu/schema đến khi đánh giá dependency và giữ nguyên scope DATA-UNIFICATION-01.

### Đợt 01 · READY_FOR_OWNER_REVIEW

- Migration `026_accommodation_admin_foundation.sql` áp dụng trên `superez_lead_dev`. Bảng hồ sơ và hạng phòng mở rộng dùng FK Catalog và RLS. Admin lưu cùng revision, CSRF, session và audit của draft; xác minh capacity, chính sách và loại media trước khi ghi. Thông tin nhà cung cấp không chọn vào projection public.
- Năm hồ sơ synthetic có **16 hạng phòng** theo phân bổ **4/4/1/4/3**. Danh sách Chrome có **6 cơ sở**, gồm một hồ sơ cũ. Không tạo trùng cơ sở. Golden River đã published trên **local** trước đợt này và giữ nguyên trạng thái, bốn cơ sở synthetic còn lại giữ draft.
- Chrome xác nhận tám tab, các trường đã lưu sau reload, và ảnh hạng phòng tải được. Đã kiểm tra tạo bản sao, lưu trạng thái ẩn và xóa đúng hạng phòng thử tạm; bốn hạng gốc của Ocean Pearl được giữ nguyên. API local trả 422 với sức chứa hoặc media sai, 409 với revision cũ, 403 với CSRF sai và 401 khi ẩn danh. PDP public local của Golden River không có trường nhà cung cấp hoặc ghi chú vốn. Typecheck Admin/API đạt. Không triển khai production.
- Demo [danh sách Lưu trú](http://localhost:3000/admin/products/accommodation) · [Ocean Pearl và bốn hạng phòng](http://localhost:3000/admin/products/accommodation/1c413b75-30a6-499e-ad76-31e78567be02).


### Nghiệm thu tab Hạng phòng · Golden River Hotel · 2026-12-05

**READY_FOR_OWNER_REVIEW.** Chrome local trên [Golden River Hotel](http://localhost:3000/admin/products/accommodation/19066045-3420-45db-a542-0bdbf9c26c1c), với phiên Admin. Chỉ kiểm thử tab Hạng phòng. Kết quả lưu dựa trên PATCH thành công và đọc lại qua GET/reload; nút **Lưu hạng phòng** trong drawer chỉ áp dụng vào bản đang chỉnh cho tới khi bấm **Lưu thay đổi** của hồ sơ.

| # | Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Thêm phòng KO/VI | PASS | Tạo tên, mô tả và hướng nhìn hai ngôn ngữ. Trước lưu hồ sơ API vẫn trả 4 hạng gốc. Sau PATCH, GET đọc lại hạng mới. |
| 2 | Chỉnh sửa thuộc tính | PASS | Đọc lại tên/mã mới, 54 m², giường queen, hướng vườn và sức chứa 4. |
| 3 | Upload, thay, sắp xếp và xóa ảnh | PARTIAL | Upload PNG trả 201, kéo-thả đổi thứ tự và GET giữ đúng thứ tự. Thay ảnh/loại bỏ ảnh cập nhật gallery. Khi thay ảnh đang làm cover, URL cover trong drawer vẫn cũ và GET sau lưu trả `coverUrl: null`. |
| 4 | Tiện nghi và gói giá | PARTIAL | Thay đổi tiện nghi lưu trong payload phòng. Nút gói giá mở tab Bảng giá & phụ thu, giao diện báo chờ API. Chưa có lưu hay liên kết Rate Plan ở đợt này. |
| 5 | Nhân bản và tính độc lập | PASS | Bản sao có UUID khác. Đổi tên bản sao không sửa tên nguồn. |
| 6 | Nháp, hiển thị, ẩn | PASS | Lần lượt đọc lại `draft`, `visible`, `hidden` từ API quản trị. Phạm vi chỉ gồm Admin. |
| 7 | Nổi bật và thứ tự | PASS | Cờ nổi bật và thứ tự 1 đọc lại đúng. Danh sách dùng thứ tự sau khi tải lại. |
| 8 | Tìm kiếm, lọc, sắp xếp và thống kê | PASS | Tìm theo tên và mã, mỗi lần trả đúng một thẻ. Bộ lọc Đã ẩn hiển thị 1 và danh sách còn một mục. Quan sát ba cách sắp xếp theo tên, diện tích và thứ tự. |
| 9 | Xóa và xác nhận | PASS | Hủy trong dialog giữ bản sao. Xác nhận rồi lưu xóa đúng UUID. |
| 10 | Validation | PASS | Drawer chặn lần áp dụng có tên thiếu, diện tích 0 hoặc tổng sức chứa vượt giới hạn. |
| 11 | Lưu/reload/tab/KO–VI | PASS | Sau khi mở lại URL, chuyển tab và đổi KO/VI, tên đã chỉnh hiện đúng theo locale. |
| 12 | Cô lập theo cơ sở | PASS | JSON toàn bộ hạng phòng Ocean Pearl giống nhau trước và sau thao tác tại Golden River. |
| — | Sticky header | PASS | Chrome actionability xác nhận nút Thêm và Chỉnh sửa nhận được click sau cuộn ở chiều rộng 1440, 1024 và 390 px. |

**Nguyên nhân lỗi ảnh cover.** Bốn ảnh gốc vẫn decode ở chiều rộng 301 px. Luồng `replace-image` thay URL của gallery item nhưng không cập nhật lựa chọn cover của drawer. Khi serialize, workspace dò cover theo URL. URL cũ không còn trong gallery nên PATCH lưu null và card phòng hiện biểu tượng thay ảnh. Đề xuất giữ tham chiếu cover bằng ID của ảnh trong gallery và cập nhật cover trong cùng thao tác thay ảnh, sau đó kiểm thử replace → save → reload với ảnh vẫn được chọn. [Media workspace](../../apps/admin/src/features/products/accommodation/AccommodationMediaWorkspace.tsx#L629) · [Workspace serialization](../../apps/admin/src/features/products/accommodation/AccommodationWorkspace.tsx#L227).

Hai lượt Chrome đã dọn hết phòng thử. Hồ sơ và bốn phòng Golden River khớp dữ liệu ban đầu, sau khi loại trừ revision/audit phát sinh qua thao tác lưu. Năm asset thử và mười tệp biến thể local đã xóa sau khi xác minh đúng hash, tên và không còn tham chiếu. Không sửa source, không deploy.
