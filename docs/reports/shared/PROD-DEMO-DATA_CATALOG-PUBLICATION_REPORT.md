# PROD-DEMO-DATA · Xuất bản Catalog

## Kết quả sau phê duyệt xuất bản

2026-12-08 · **41/42 sản phẩm công khai ở Đà Nẵng**. Shared Catalog có đủ 42 UUID trong phạm vi, gồm 13 sản phẩm hiện hữu, 28 minh họa mới công khai và một Draft/Closed. Batch có cả ba Lưu trú HOLD. Cả 28 giữ `illustrative=true`, `sales_status=closed`, `price_amount=NULL`. Sửa alt KO/VI cho 23 cover demo và đồng bộ alt của ảnh cover trong gallery demo. Giữ nguyên Hyatt, gallery nghiệp vụ, trạng thái các sản phẩm hiện hữu và các gate mở bán.

| Thành phần | Bản phát hành |
|---|---|
| Customer | `20261208-213756-a4d3a68-5a2c8d19` · `a4d3a688b6393132250bb55703f10d737886d80d` |
| Shared API | `20261208-213851-e0ca5df-28a058a1` · `e0ca5df857bbf3a0e56bc6594ea2f0232f557ff3` |
| Shared Catalog | Migration `030_catalog_demo_publication.sql` và batch xuất bản 28 UUID |

Approval khóa vào UUID, revision và hash cover. Projection chỉ chấp nhận mẫu Đà Nẵng Closed, quote-only, có Shared Media đã duyệt và gallery chỉ chứa ảnh cover đó. Cấp quyền public qua projection. Admin và Preview riêng giữ guard hiện hành. Marketplace và PDP giữ nhãn minh họa. PDP hiển thị credit, liên kết nguồn và giấy phép khi có.

Backup `/opt/superez/backups/prod-demo-publication-fJ5xqwcM` đã kiểm SHA-256 và restore. Diễn tập loại gallery chưa duyệt, sau đó đạt 28/28 trên restore khi gallery trùng cover đã duyệt. Migration được chạy qua ledger chuẩn, batch canonical commit sau khi xác nhận 28 UUID xuất hiện và số sản phẩm nghiệp vụ giữ nguyên. API typecheck và 32 test Commerce đạt. ViVu HTTP 200 trước và sau release. G4 và Accommodation Wave 02 giữ khóa.

**Hồ sơ chờ** · `f12c5e58-c8df-4c37-a390-63d81ba96fe4`, Vé Bảo tàng Đà Nẵng. Ảnh Commons được giới thiệu là tòa thị chính cũ ghi ngày 2018, trước khi bảo tàng chuyển năm 2025. Các ảnh tìm thấy chụp đúng cơ sở mới chưa có chứng cứ cho phép tái sử dụng. Bản mẫu giữ Draft/Closed. Hyatt đã public trước release và cần cover đúng địa điểm, đủ quyền và kích thước theo yêu cầu chất lượng, giữ nguyên gallery hiện hành. [Ảnh Commons](https://commons.wikimedia.org/wiki/File:B%E1%BA%A3o_t%C3%A0ng_%C4%90%C3%A0_N%E1%BA%B5ng.jpeg) · [Địa chỉ và đợt mở cửa](https://vietnamtourism.gov.vn/post/62077).

Travel Journal hiện có bốn bài PREVIEW, nên guard ẩn trong Public. Customer Stories ẩn vì danh sách đã xác minh đang rỗng.

Chrome ẩn danh trên Production kiểm cả KO và VI. Experience Collection có 16 thẻ và từng bộ lọc Tour trong ngày, Golf, Du thuyền, Trải nghiệm bản địa hiện 4 thẻ. Marketplace lọc Golf hiện cùng 4 PDP. Kiểm tra đối chiếu sau release xác nhận toàn bộ payload của 13 mục nghiệp vụ Đà Nẵng giống bản trước release. `CATALOG_PREVIEW_ENABLED=false` và `LEAD_INTAKE_ENABLED=false`.

Kiểm thử ẩn danh đạt 56/56 lượt PDP demo, xác nhận tiêu đề theo ngôn ngữ, nhãn minh họa, ghi công và không có panel đặt hàng hoặc thanh CTA mobile. Cả 28 cover tải được qua endpoint Shared Media công khai. Kiểm tra cũng mở Homepage, Hà Nội, Đà Nẵng và Marketplace ở cả hai ngôn ngữ. API featured Lưu trú trả Hyatt và ba hồ sơ HOLD Published/Closed. API readiness trả ready. PDP Bảo tàng trả 404 từ API công khai.

## Đối chiếu trước phê duyệt

2026-12-08 · **Chưa đạt PRODUCTION_DEMO_DATA_READY_FOR_OWNER_REVIEW**. Đã phát hành nội dung Customer. Catalog chưa có đường xuất bản demo có kiểm soát.

Customer release `20261208-212024-141a044-41058c5b`, commit `141a044d46c271f82ab196a2721733209da4e123`. Dry run, build và deploy Web thành công. ViVu HTTP 200 trước và sau. Release thay cụm “Shared Catalog” bằng nội dung cho khách ở Đà Nẵng và My Trip. Không ghi Catalog, đổi trạng thái nghiệp vụ hoặc kích hoạt giao dịch.

## Đối chiếu dữ liệu

Public Production có 13 UUID trong danh sách Đà Nẵng. Projection Protected Preview canonical có 29 UUID Draft/Closed, illustrative. Không trùng UUID, khớp slug và danh mục trên cả 42 hồ sơ. Tên, tóm tắt và highlight KO/VI của 29 draft khớp hoặc có đầy đủ theo trường đã kiểm tra. 39 hash cover khớp manifest provenance. Có 23 alt draft và 10 alt public chứa dấu hỏi nghi lỗi mã hóa. Section và placement dự kiến lấy từ danh sách duyệt. Projection preview không trả trường placement để kiểm tra trực tiếp từng rank.

Guard hiện tại lọc illustrative ở SQL public projection và Admin publish, đồng thời Customer hạ Published illustrative về Protected Preview. Cần luồng xuất bản có phê duyệt theo UUID, kiểm tra Closed và provenance, và giữ nhãn minh họa trên thẻ/PDP. Ba hồ sơ HOLD có phạm vi duyệt trước đây chỉ dành cho demo cô lập. Hồ sơ vé Bảo tàng Đà Nẵng còn thiếu ảnh đúng cơ sở 42–44 Bạch Đằng đủ quyền. Hyatt giữ trạng thái và gallery hiện có, cover trả về dưới ngưỡng đã yêu cầu.

Chrome Production xác minh 20 lượt điểm đến, 26 lượt PDP hiện hữu có tiêu đề và hai lượt Marketplace, chia đều KO/VI. Public API trả 404 cho cả 29 slug draft. Chrome trên 3443 trả 13 sản phẩm public, còn API preview trả 401 trong phiên kiểm tra hiện tại. Dữ liệu của 29 draft được xác minh bằng projection canonical chỉ đọc.

Chrome kiểm tra trực tiếp 15 vị trí trên trang Đà Nẵng ở mỗi ngôn ngữ. Có nội dung tại 13 vị trí. Travel Journal không hiện nội dung trong lượt kiểm tra, Customer Stories ẩn theo cấu hình vì danh sách đã xác minh đang rỗng. Experience Collection hiện nội dung chờ với 0 thẻ. Tour riêng có 5 liên kết, Lưu trú 1, Vouchers 1 và Essentials 4. Marketplace Đà Nẵng hiện 8 liên kết sản phẩm ở lượt tải đầu. Chrome VI xác nhận câu thay thế tại Experience Collection.

Ảnh CC BY cần ghi công, liên kết giấy phép và ghi nhận chỉnh sửa. Ảnh CC BY-SA chỉnh sửa còn cần phân phối phần chỉnh sửa theo giấy phép tương thích. Manifest ghi nguồn và tác giả, nhưng chưa xác minh trang công khai cho các draft đáp ứng các điều kiện này. [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [Địa chỉ bảo tàng](https://danangfantasticity.com/en/discovery/the-da-nang-museum).

## Độ phủ điểm đến

| Điểm đến | Public API (gồm gắn nhiều điểm đến) | Archived illustrative (điểm đến chính) |
|---|---:|---:|
| Hà Nội | 3 | 2 |
| Sa Pa | 2 | 1 |
| Hạ Long | 2 | 1 |
| Ninh Bình | 1 | 1 |
| Đà Nẵng | 13 | 3 |
| Huế | 1 | 1 |
| Nha Trang | 3 | 1 |
| Đà Lạt | 2 | 1 |
| Hồ Chí Minh | 2 | 0 |
| Phú Quốc | 4 | 1 |

29 draft trong bộ duyệt đều thuộc Đà Nẵng. 12 hồ sơ illustrative Archived nằm ngoài bộ 42, giữ trạng thái hiện có.

## Đối chiếu từng hồ sơ

| Slug | Danh mục | Section dự kiến | Trạng thái và điều kiện riêng |
|---|---|---|---|
| vietnam-travel-data-esim | experiences | essentials | Public hiện hữu · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-korean-speaking-local-guide | local-guides | essentials | Public hiện hữu · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-private-airport-transfer | private-transport | essentials | Public hiện hữu · CC0 |
| sig-tour-luxury-danang-poolvilla | private-tours | privatePackages | Public hiện hữu · ImageGen · rà soát mã hóa alt KO/VI |
| sig-tour-family-danang-banahills | private-tours | privatePackages | Public hiện hữu · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d | private-tours | privatePackages | Public hiện hữu · Giữ cover |
| da-nang-wellness-aroma-spa-voucher | spa-wellness | vouchers | Public hiện hữu · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-airport-fast-track-assistance | experiences | essentials | Public hiện hữu · CC BY 3.0 · rà soát mã hóa alt KO/VI |
| da-nang-coastal-seafood-dining-voucher | dining | vouchers | Public hiện hữu · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| sig-tour-honeymoon-danang-hoian | private-tours | privatePackages | Public hiện hữu · CC BY 2.0 · rà soát mã hóa alt KO/VI |
| sig-tour-golf-danang-championship | private-tours | privatePackages | Public hiện hữu · ImageGen · rà soát mã hóa alt KO/VI |
| acc-audit-01-hyatt-regency-danang | accommodation | accommodation | Public hiện hữu · Giữ cover · cover phục vụ 301 px, giữ gallery |
| da-nang-major-attraction-ticket-pass | attraction-tickets | vouchers | Public hiện hữu · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-day-tour-son-tra-coast | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 3.0 · rà soát mã hóa alt KO/VI |
| da-nang-day-tour-cam-le-villages | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 3.0 · rà soát mã hóa alt KO/VI |
| da-nang-day-tour-hai-van-viewpoints | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-day-tour-marble-mountains-craft | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 3.0 · rà soát mã hóa alt KO/VI |
| da-nang-mi-quang-workshop | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-vietnamese-coffee-workshop | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-han-market-ingredients | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · CC0 |
| da-nang-coastal-sketching | experiences | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-coastal-links-round | golf | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-foothill-round | golf | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-beginner-short-game | golf | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-swing-practice | golf | dailyTours | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-han-river-twilight | cruises | dailyTours | Draft/Closed · chờ luồng xuất bản · CC0 |
| da-nang-han-river-bridges-night | cruises | dailyTours | Draft/Closed · chờ luồng xuất bản · CC0 |
| da-nang-son-tra-coastal-sailing | cruises | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-danang-bay-morning | cruises | dailyTours | Draft/Closed · chờ luồng xuất bản · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-cham-museum-entry | attraction-tickets | vouchers | Draft/Closed · chờ luồng xuất bản · CC0 |
| da-nang-danang-museum-entry | attraction-tickets | vouchers | Draft/Closed · chờ luồng xuất bản · Giữ cover · thiếu quyền ảnh đúng cơ sở mới |
| da-nang-central-vietnam-tasting | dining | vouchers | Draft/Closed · chờ luồng xuất bản · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-plant-based-local-lunch | dining | vouchers | Draft/Closed · chờ luồng xuất bản · CC BY-SA 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-foot-relaxation | spa-wellness | vouchers | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-beach-mobility | spa-wellness | vouchers | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-city-car-by-itinerary | private-transport | essentials | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| da-nang-hai-van-scenic-transfer | private-transport | essentials | Draft/Closed · chờ luồng xuất bản · CC BY 4.0 · rà soát mã hóa alt KO/VI |
| da-nang-museum-cultural-guide | local-guides | essentials | Draft/Closed · chờ luồng xuất bản · CC0 |
| da-nang-street-food-interpreter | local-guides | essentials | Draft/Closed · chờ luồng xuất bản · ImageGen · rà soát mã hóa alt KO/VI |
| acc-01-golden-river-hotel | accommodation | accommodation | Draft/Closed · chờ luồng xuất bản · ImageGen · HOLD, duyệt cũ chỉ cho preview · rà soát mã hóa alt KO/VI |
| acc-01-ocean-pearl-beach-resort | accommodation | accommodation | Draft/Closed · chờ luồng xuất bản · ImageGen · HOLD, duyệt cũ chỉ cho preview · rà soát mã hóa alt KO/VI |
| acc-01-blue-ocean-private-villa | accommodation | accommodation | Draft/Closed · chờ luồng xuất bản · ImageGen · HOLD, duyệt cũ chỉ cho preview · rà soát mã hóa alt KO/VI |

[Đà Nẵng Production](https://superez.site/destinations/da-nang) · [Marketplace](https://superez.site/marketplace?destination=da-nang) · [Protected Preview](https://localhost:3443/destinations/da-nang) · [Manifest provenance](../web/danang-catalog-demo/cover-v2-manifest.json).
