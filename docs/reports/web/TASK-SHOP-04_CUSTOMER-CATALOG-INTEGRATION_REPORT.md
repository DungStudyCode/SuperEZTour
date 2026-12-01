# Report SHOP-04

## Status

**READY_FOR_OWNER_REVIEW** · ADMIN_AGENT · I01–I06 · 2026-11-30. SHOP-03 đóng sau technical Owner Acceptance. SHOP-04 quay lại Owner Review sau remediation, đang chờ Product Owner nghiệm thu.

## Delivered

- [Catalog client](../../../apps/web/src/pages/Marketplace/catalogClient.js) đọc categories, products, featured, detail và related qua same-origin. [Vite config riêng](../../../apps/web/vite.catalog.config.js) chạy 4320 và forward Catalog tới 4319. Runtime Web chia sẻ ở 3000 tiếp tục dùng cấu hình cũ.
- Marketplace dùng API cho category, name/summary KO/VI, cover, destination IDs, style/format, price mode/currency/amount/unit/groupSize, sales và illustrative flags. URL giữ các tham số tương thích, có phân trang API. Featured nối placement marketplace. HOME-03 giữ layout và 11 link, gồm 10 danh mục và CTA tất cả.
- Product Detail đọc theo slug, dùng cover/gallery, overview, highlights, included/excluded, sections, policies/FAQ và related đã publish. Layout giữ vùng gallery và panel cấu hình. Các section trống được ẩn. Dữ liệu nội dung nghề chuyên biệt chờ contract.
- Đã loại khỏi **runtime Marketplace** hai import `daNangCatalog.fixtures.js`, `crossDestination.fixtures.js`, 6 specimen nội bộ SHOP-01, synthetic itinerary/notes, phép tính fixed specimen và related heuristics của SHOP-02. Commerce Foundation và Destination Web tiếp tục dùng luồng riêng thuộc scope hiện có. API lỗi hiển thị retry, không có fixture fallback.
- Quote-only hiển thị KO/VI và không biến null thành 0. Lọc/sắp xếp giá chỉ gửi khi có unit/group basis. Demo và closed sales dùng nhãn rõ và CTA chỉ hiển thị thông báo. Media `/assets/...` dùng Customer origin, ảnh lỗi có placeholder. Request hủy và response được đối chiếu với request hiện hành.

## Database-driven browser verification

[Guarded mutation script](../../../apps/api/tests/support/catalog-browser-demo.ts) xác minh disposable cluster, role, OID và marker. Chỉ ghi một sản phẩm synthetic và các bảng phụ catalog. Trong cùng lượt browser, Marketplace thấy sản phẩm mới và mở đúng detail. Sau khi cập nhật PostgreSQL và refresh, tên KO/VI đổi, giá đổi **89.000 → 129.000 KRW**, cover đổi và gallery có hai ảnh tải thành công. Highlights, sections và FAQ phản ánh add/edit/delete/reorder. Frontend source và build giữ nguyên giữa hai lần quan sát.

Sau unpublish, browser xác nhận sản phẩm biến mất khỏi danh sách, Marketplace featured và related của tour nguồn. Detail hiển thị “Không tìm thấy sản phẩm hoặc sản phẩm chưa được công khai”. Restore gỡ dữ liệu phụ thuộc của fixture tạm và để bản ghi unpublish. Demo trở về **10 sản phẩm visible** và related gốc.

- [Desktop trước](../../../audit-evidence/shop-04-before.png) · [Desktop sau](../../../audit-evidence/shop-04-after.png) · [Mobile sau](../../../audit-evidence/shop-04-mobile.png).

## Verification

- Chromium **1440/820/390 px**. Kiểm 10 danh mục và 10 detail mẫu, KO/VI, category links, direct URL, refresh, pagination/Back, session-basis sorting, null amount, ảnh lỗi, và response cũ đến sau khi đổi danh mục. Mô phỏng 503 tại ranh giới fetch trên browser. UI hiện error, không render thẻ cũ, Retry khôi phục với API thật. HTTP 404 trong kiểm unpublish là dự kiến.
- Adapter assertions đạt cho URL/DTO mapping, price basis, style/format và media path. Web **39/39**, Commerce **31/31**, Catalog **2/2**, Task 03 **3/3**, API typecheck và Vite build đạt. Production bundle không chứa đường dẫn runtime Marketplace/Catalog hoặc fixture markers.

## Limitations

Catalog API hiện chưa có filter chuyên biệt theo ngành, option/package contract hoặc estimate. UI giữ trường cấu hình để review nhưng không tự tính tổng và không gửi hành động thương mại. 404 cố ý dùng chung cho slug không tồn tại và sản phẩm chưa công khai. Featured Homepage/Destination và Accommodation adapter thật chờ ownership/contract. Mẫu seed chỉ thuộc disposable loopback. Không có Admin CRUD.

## Demo và khởi động

[Marketplace](http://127.0.0.1:4320/marketplace) · [Catalog API](http://127.0.0.1:4319/api/v1/catalog/products) · [HOME-03](http://127.0.0.1:4320/#product-collection).

Từ repo root, chạy một lệnh rồi mở Marketplace ở cổng 4320:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/local/start-shop04-demo.ps1
```

[Launcher](../../../scripts/local/start-shop04-demo.ps1) dùng PostgreSQL test hiện có ở 55432. Nếu service đã khỏe, launcher tái sử dụng listener 4319/4320. Nếu API đang tắt, launcher xác minh đăng ký disposable đã lưu, seed lại an toàn và chạy API. Khi đăng ký thiếu hoặc hết hạn, launcher provision disposable mới qua guard. Cần có Node và cluster PostgreSQL test Portable đã cấu hình theo [SHOP-03](../backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md#demo). Launcher không thay đổi dịch vụ chia sẻ ở 3000 và từ chối chiếm cổng đang có listener không đạt probe.

Để diễn lại mutation, dùng env file của **cùng API**. Launcher ghi đường dẫn local vào `.local/postgres/shop04-registration.path` khi chính launcher khởi động API. Thực hiện từng phase và refresh UI giữa các lần. `restore` dọn phần phụ và giữ lịch sử.

```powershell
$file = (Get-Content .local/postgres/shop04-registration.path -Raw).Trim()
node ("--env-file=" + $file) apps/api/tests/support/catalog-browser-demo.ts create
node ("--env-file=" + $file) apps/api/tests/support/catalog-browser-demo.ts edit
node ("--env-file=" + $file) apps/api/tests/support/catalog-browser-demo.ts unpublish
node ("--env-file=" + $file) apps/api/tests/support/catalog-browser-demo.ts restore
```

| Danh mục | Product Detail demo |
|---|---|
| Tour riêng | [Tour ven biển](http://127.0.0.1:4320/marketplace/products/shop03-demo-private-tours) |
| Lưu trú | [Phòng resort](http://127.0.0.1:4320/marketplace/products/shop03-demo-accommodation) |
| Xe riêng | [Xe sân bay](http://127.0.0.1:4320/marketplace/products/shop03-demo-private-transport) |
| Golf | [Golf 18 hố](http://127.0.0.1:4320/marketplace/products/shop03-demo-golf) |
| Vé tham quan | [Vé di tích](http://127.0.0.1:4320/marketplace/products/shop03-demo-attraction-tickets) |
| Trải nghiệm | [Trải nghiệm thủ công](http://127.0.0.1:4320/marketplace/products/shop03-demo-experiences) |
| Ẩm thực | [Phiếu ăn](http://127.0.0.1:4320/marketplace/products/shop03-demo-dining) |
| Du thuyền | [Du thuyền Hạ Long](http://127.0.0.1:4320/marketplace/products/shop03-demo-cruises) |
| Spa & Wellness | [Spa tinh dầu](http://127.0.0.1:4320/marketplace/products/shop03-demo-spa-wellness) |
| Hướng dẫn viên | [Hướng dẫn viên · báo giá riêng](http://127.0.0.1:4320/marketplace/products/shop03-demo-local-guides) |

## Handoff / Next Step

[SHOP-04-WEB](../../../.agents/HANDOFF.md#shop-04-web) chờ Owner Review. Homepage/Destination placements, Accommodation nghiệp vụ và các endpoint giá chuyên biệt cần review cùng WEB_AGENT. Admin Management và PTMS chờ phân công riêng.

## Integration Remediation · 2026-11-30

**Root cause** — URL Marketplace trên Customer Web mặc định ở 3000 mở được SPA, nhưng Vite trên cổng đó thiếu proxy Catalog. Browser gửi `Accept: application/json` tới cổng 3000. Cả categories, products và featured trả 404 với body rỗng. Probe thủ công không có Accept tương ứng có thể thấy HTML fallback 200 từ SPA, cũng không phải Catalog JSON. PostgreSQL 55432, disposable credentials, seed và hai Catalog feature flags trên API 4319 đều đã xác minh là hoạt động. Đây là lỗi định tuyến entrypoint và khoảng trống trong quy trình khởi động.

**Sửa** — Entry Marketplace và Product Detail trên runtime 3000 chuyển sang demo 4320, giữ path, query và hash. Catalog client tiếp tục gọi relative same-origin qua proxy 4320→4319. Một lần bấm Thử lại trên Marketplace kích hoạt lại các request đang lỗi cho danh mục, danh sách và featured. Không đổi layout, DTO, media adapter hoặc fallback nguồn dữ liệu. Bản build production loại URL dev và Catalog runtime.

| Kiểm tra | Bằng chứng |
|---|---|
| DevTools trước sửa | Network #70–72, `GET :3000/api/v1/catalog/categories`, products và featured trả 404. Body rỗng, Console ghi ba lỗi tải tài nguyên. |
| Runtime | PostgreSQL 55432, API 4319 và proxy 4320 được xác minh. Guard xác minh credentials/role và 10 hàng published preview. Catalog enabled, preview enabled, Lead intake disabled. |
| Định tuyến sau sửa | Mở `:3000/marketplace?category=tours` tới `:4320/marketplace?category=tours`. Network #252–253 trả 200 và danh mục Tour riêng hiển thị dữ liệu. |
| Browser outage thật | Tạm dừng riêng API demo 4319. Proxy 4320 trả 500 ở Network #323–324. UI hiện retry, 0 thẻ kết quả. Launcher khởi động lại API trên cùng registration, seed thêm 0, giữ Vite 4320 và 3000. Browser retry khôi phục 10 danh mục và kết quả lọc. |
| Một lần Retry | Mô phỏng ba request Catalog trả 503 trong browser. Sau khôi phục fetch thật, một lần click khôi phục 10 danh mục, 8 thẻ trang đầu và 4 featured. |
| Search, locale, detail và refresh | KO và VI đạt. Lọc Huế có 2 sản phẩm, tìm “Vé tham quan di tích” còn 1. Product Detail hiện 32.000 KRW. Sau reload, Network #439/#440/#443 trả 200. Ảnh lấy từ Customer origin 4320 và tải thành công. |
| Launcher và build | Kiểm reuse hai listener khỏe và restart riêng API. Vite production build đạt. Nhánh tự provision theo guard được chuẩn bị cho registration không còn hợp lệ. Không mô phỏng hết hạn bằng cách chỉnh timestamp. |

[Ảnh Product Detail sau phục hồi](../../../audit-evidence/shop-04-remediation-detail.png).

## Unified Runtime Update · 2026-12-01 (`UNIFIED-RUNTIME-WEB`)

- Entry point phát triển đã hợp nhất tại `http://localhost:3000/` qua `apps/web/vite.config.js` (proxy `/api/health`, `/api/` → `3103`, `/admin/` + HMR WS → `4302`, kèm `308 /admin → /admin/`).
- Đã gỡ redirect tạm từ `3000` sang `4320` trong `apps/web/src/App.jsx` và dọn hai file demo dư thừa `apps/web/vite.catalog.config.js`, `scripts/local/start-shop04-demo.ps1` (khởi động chính thức bằng `scripts/local/start-development.ps1`; giữ nguyên các test/support cô lập).
- Xác minh trực tiếp bằng Chrome/Playwright trên `http://localhost:3000/` đạt **12/12** (Customer, 10 điểm đến, Marketplace/PDP từ PostgreSQL Catalog API chính, KO/VI, Admin Login/CRM/SSE/Logout, HMR, 0 redirect cổng khác) và `npm run build:web` + `npm run test --workspace @superez/web` (39/39) PASS.