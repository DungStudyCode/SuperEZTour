# Report SHOP-03

## Status

**TECHNICAL_OWNER_ACCEPTED** · ADMIN_AGENT · DB01–DB12 · 2026-11-30. Product Owner nghiệm thu kỹ thuật khi giao SHOP-04 và duyệt I01–I06.

## Delivered

- **REUSE** — Fastify, PostgreSQL/pool, migration runner có checksum, guard disposable, error envelope và canonical destination IDs. Dùng 10 stable category IDs của HOME-03. SHOP-01/02 và Commerce Pricing Engine giữ luồng hiện tại.
- **EXTEND** — Runner hỗ trợ mốc 006 cho test upgrade. CLI mặc định vẫn áp dụng toàn bộ migration. Fastify có opt-in Catalog local và cổng riêng cho preview. Runtime dùng quyền SELECT trên view.
- **NEW** — [007_product_catalog.sql](../../../apps/api/migrations/007_product_catalog.sql) thêm namespace `superez_catalog`. Categories có nội dung KO/VI, cover, thứ tự, visibility và sales flag. Products có UUID, slug duy nhất, điểm đến chính, các điểm đến bổ sung, localization, cover, price/KRW/unit/group basis, publication/sales, version và timestamps. Media, content, style, placement, related có FK và dữ liệu sắp xếp. Content dùng sáu loại cố định với text thuần. Lịch sử publish ngăn hard delete. Tương lai mutation liên quan children cần bump revision của product trong cùng transaction.
- **Isolation** — Projection chỉ lấy category visible và product published. Verified và demo có hai read model. Flag demo bị cấm trên production hoặc non-loopback. Reader của demo có quyền đọc view đã lọc, thiếu quyền base table, private projection và mutations. Pricing giữ integer KRW. Quote-only dùng null. Accommodation chỉ có metadata chung, schema room/rate chờ WEB_AGENT phối hợp.
- **Admin readiness** — Bảng con chuẩn bị cho edit/reorder, preview và quản trị media. Publication, sales và version cho workflow tương lai. Chưa có Admin Portal, Admin CRUD, pricing rules chuyên biệt hoặc uploads.

## API

Demo base `http://127.0.0.1:4319/api/v1/catalog`. Tất cả endpoint là GET, dùng error envelope hiện hành và `Cache-Control: no-store`.

| Endpoint | Nội dung Customer có thể dùng |
|---|---|
| /categories | ID, tên/mô tả KO/VI, cover, thứ tự và sales flag |
| /products | Card DTO, q theo tên KO/VI, category, destination, style, format, unit, groupSize, minPrice, maxPrice, sort, page, limit |
| /products/featured | Các selector của /products và placement bắt buộc, rank mặc định theo placement |
| /products/:slug | Card và overview KO/VI, gallery, highlight/include/exclude/section/policy/FAQ, placements, revision, updatedAt |
| /products/:slug/related | Card của các sản phẩm liên quan còn visible, theo thứ tự biên tập |

Sort hỗ trợ `recommended`, `name-ko`, `name-vi`, `price-asc`, `price-desc`. So sánh giá yêu cầu `unit` và cùng `groupSize` khi dùng giá theo nhóm. Bỏ `groupSize` chỉ so sánh các giá không có ràng buộc kích thước nhóm. Pagination mặc định 20 và tối đa 50. Metadata của giá minh họa có cờ `illustrative: true` và `salesStatus: "closed"`. Ảnh `/assets/...` cần resolve theo origin Customer Web.

Ví dụ rút gọn từ detail `/products/shop03-demo-local-guides`:

```json
{
  "slug": "shop03-demo-local-guides",
  "categoryId": "local-guides",
  "name": { "ko": "한국어 현지 가이드", "vi": "Hướng dẫn viên tiếng Hàn" },
  "illustrative": true,
  "salesStatus": "closed",
  "price": { "mode": "quote-only", "currency": "KRW", "amount": null, "unit": null, "groupSize": null }
}
```

List trả `{ items, page, limit, hasMore }`. Ví dụ `/products?unit=session&sort=price-asc&limit=1` trả thẻ spa ở mức 29.000 KRW/suất, `page: 1`, `limit: 1` và `hasMore: true`.

## Verification

- PostgreSQL 17.12 TCP local, các database disposable riêng. Fresh áp dụng 001–007, replay rỗng. Upgrade 006→007 giữ nguyên lead và replay biên nhận đã tạo trước upgrade. Migration checksum regression đạt.
- Seed fresh **12 → 0** khi chạy lại. 10 danh mục published minh họa, 1 draft, 1 archived, 1 quote-only trong 10 published. Guard xác minh cluster, OID, marker, role và quyền không vào protected DB trước seed.
- Catalog integration **2/2**, Task 03 intake/admin regression **3/3**, API unit **14/14**, Commerce Foundation và Interaction **31/31**. API typecheck/build đạt. Kiểm FK, CHECK, unsafe markup/URL, bất biến identity minh họa, cấm xóa history, grants, search, facets, pricing pair, paging, related, public projection và gate.
- HTTP smoke trên cổng 4319 đạt cả năm endpoint. Public-mode test loại toàn bộ seed, chỉ nhận control row đã verify trên database test riêng, sau unpublish trả 404.

## Limitations

DB chỉ hỗ trợ KRW và facets dùng chung style/format trong SHOP-03. Search substring KO/VI, chưa có full-text hoặc chuẩn hóa dấu tiếng Việt. Offset pagination dựa trên thứ tự ổn định, có thể dịch trang khi dữ liệu được biên tập giữa hai request. API demo opt-in loopback, chưa mở production. Web prototype vẫn dùng fixture SHOP-01/02. Phạm vi chưa có Admin, model nghiệp vụ theo ngành hoặc public commercial rollout.

## Demo

Server demo hiện tại chạy ở `127.0.0.1:4319` trên PostgreSQL test `127.0.0.1:55432`. Mở [danh mục](http://127.0.0.1:4319/api/v1/catalog/categories), [danh sách](http://127.0.0.1:4319/api/v1/catalog/products?limit=3), [nổi bật](http://127.0.0.1:4319/api/v1/catalog/products/featured?placement=homepage), [chi tiết lưu trú](http://127.0.0.1:4319/api/v1/catalog/products/shop03-demo-accommodation) hoặc [liên quan](http://127.0.0.1:4319/api/v1/catalog/products/shop03-demo-private-tours/related).

Từ repo root, trên PostgreSQL test do ADMIN_AGENT quản lý ở cổng 55432:

```powershell
$registration = node apps/api/tests/support/provision-disposable.ts | ConvertFrom-Json
node ("--env-file=" + $registration.envFile) apps/api/tests/support/seed-catalog.ts
node ("--env-file=" + $registration.envFile) apps/api/tests/support/catalog-demo.ts
```

Dùng port 4319 khi không có listener. Env file do provisioner tạo dành riêng cho database disposable và có thời hạn theo guard. Registry và report không chứa credentials. Bộ test upgrade dùng một registration mới tạo bằng `provision-disposable.ts --catalog-upgrade`, rồi `node ("--env-file=" + $registration.envFile) --test apps/api/tests/integration/catalog.test.ts`.

## Handoff / Next Step

[SHOP-03-WEB](../../../.agents/HANDOFF.md#shop-03-web) bàn giao shape API, stable IDs, phân trang và price basis cho SHOP-04. WEB_LEAD/WEB_AGENT cần review adapter, empty/error states, media origin và giới hạn quote-only trước khi Consumer Web dùng API. SHOP-04 đã được giao triển khai I01–I06.
