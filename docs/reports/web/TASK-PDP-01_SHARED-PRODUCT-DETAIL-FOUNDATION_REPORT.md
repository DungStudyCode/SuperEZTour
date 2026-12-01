# Report PDP-01 · Shared Product Detail Foundation

## Status

**READY_FOR_OWNER_REVIEW** · Product Owner đã cấp quyền triển khai PDP-01 qua PROJECT_SYNC_SUMMARY WEB_LEAD → ADMIN_LEAD. Foundation đã triển khai và qua xác minh kỹ thuật. Owner Acceptance của checkpoint Foundation đang PENDING. PDP-02 còn BLOCKED đến khi checkpoint được chấp nhận.

## Delivered

- Commerce Feature sở hữu [ProductDetailFoundation](../../../apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx), [ProductMediaGallery](../../../apps/web/src/features/commerce/product-detail/ProductMediaGallery.jsx), [presentation metadata](../../../apps/web/src/features/commerce/product-detail/productDetailPresentation.js) và [stylesheet](../../../apps/web/src/features/commerce/product-detail/ProductDetailFoundation.css). CSS detail được chuyển từ Marketplace. Foundation nhận dữ liệu và adapter trình bày qua props.
- [Marketplace entry](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx) giữ slug lookup, request state, Catalog DTO, Header/Footer, related URL, query và back navigation. [Route helper](../../../apps/web/src/pages/Marketplace/productDetailData.js) giữ list query. App routing, Catalog client, Marketplace cards, Pricing, Booking, Trip Builder, Consultation và Accommodation dùng chỉ đọc trong lượt này.
- Điểm giao SHOP-02/04 xử lý nối tiếp dưới ADMIN_AGENT, cùng owner theo registry. Hai task giữ REVIEW. Product Owner authorization PDP-01 được ghi riêng, formal closure PDP-00 và reconciliation P/D giữ trạng thái hiện hành.

## Verification

- Web **39/39**, Commerce **31/31**, Vite production build đạt, có cảnh báo chunk size. Kiểm bundle không chứa Foundation demo/route/seed markers.
- Chromium trên demo PostgreSQL kiểm luồng Marketplace → PDP, giá minh họa 540.000 KRW, album, KO/VI, CTA báo giá preview và quay lại query `category=tours`. Kiểm mobile 390 px, CTA cố định, quote-only không có số tiền, không tràn ngang, deep link, refresh và slug thiếu trả trạng thái 404. Browser mock 503 xác nhận skeleton, error state và Retry phục hồi với Catalog API thật.

## Limitations

PDP-02 còn chờ Owner Acceptance Foundation và quyền kích hoạt. Giao diện Hybrid Signature Commerce và Travel Journal thuộc PDP-02, WEB_LEAD đã duyệt thiết kế theo sync. Catalog preview và Production NO-GO giữ nguyên.

## Demo

[Marketplace lọc Tour riêng](http://127.0.0.1:4320/marketplace?category=tours) · [PDP Foundation](http://127.0.0.1:4320/marketplace/products/shop03-demo-private-tours) · [Quote-only](http://127.0.0.1:4320/marketplace/products/shop03-demo-local-guides). Dùng [launcher SHOP-04](../../../scripts/local/start-shop04-demo.ps1).

Checklist Owner Review: mở thẻ từ danh sách có bộ lọc, đổi KO/VI, mở/đóng album, kiểm giá minh họa và CTA, quay lại danh sách, mở quote-only và thử slug không tồn tại.

## Handoff / Next Step

[PDP-02-PRIVATE-TOUR](../../../.agents/HANDOFF.md#pdp-02-private-tour) chứa exact write scope và giao diện slot. Sau khi Product Owner chấp nhận Foundation, ADMIN_LEAD cập nhật registry và gửi PROJECT_SYNC_SUMMARY giải phóng dependency cho WEB_LEAD. Chưa gửi thông báo gỡ blocker.
