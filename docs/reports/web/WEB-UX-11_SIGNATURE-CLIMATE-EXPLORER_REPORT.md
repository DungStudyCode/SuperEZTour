# WEB-UX-11 — Screen 03 · Signature Climate Explorer Report (PA4)

- **Task ID:** `WEB-UX-11` (PA4 — Signature Climate Explorer approved by Product Owner)
- **Owner:** `WEB_AGENT`
- **Route:** `/destinations/da-nang` (Screen 03 · `#climate`)
- **Demo URL:** https://localhost:3443/destinations/da-nang#climate
- **Status:** `DONE · OWNER_APPROVED` (Product Owner nghiệm thu V2 ngày 2026-12-12)
- **Date:** 2026-12-12

---

## 1. Kiến trúc & Trải nghiệm 4 phân cảnh (`760vh` Desktop Master Timeline)

Triển khai Screen 03 (`#climate`) giữa Screen 02 (`DaNangDestinationFilm`) và Discovery Atlas (`Interactive3DMap`) trên nền sáng Ivory (`#F7F5EF`), Coastal Alabaster (`#FBF9F4`), Navy (`#0B1E3B`) và Champagne Gold (`#A88446`) tiết chế — chuyển sắc tự nhiên sau Scene 05 nền trắng ngà của Screen 02.

| Phân cảnh | Khoảng cuộn | Khoảng đọc/tương tác tĩnh | Nội dung & Trải nghiệm |
|---|---:|---:|---|
| **01 · Cinematic Opening** | `0–140vh` | `42–126vh` (`60%`) | Panorama biển Mỹ Khê & bán đảo Sơn Trà tươi sáng, parallax & camera push nhẹ, typography KO/VI xuất hiện theo tiến độ cuộn (`0%` chưa hiển thị chữ). |
| **02 · Interactive Climate Explorer** | `140–380vh` | `204–354vh` (`62.5%`) | Bố cục **58% trái / 42% phải**: Trái là 1 panorama Đà Nẵng duy nhất kết hợp lớp khí quyển 2D Canvas + CSS (`ClimateAtmosphereCanvas`) chuyển ánh sáng, mây trôi, ánh nắng mặt biển và mưa nhẹ theo từng tháng mà không reload ảnh; Phải là bảng biên tập khí hậu cao cấp kèm biểu đồ sparkline 12 tháng tối giản. Bên dưới là **Interactive Month Timeline** 12 tháng hỗ trợ click, kéo pointer, chạm & bàn phím (`ArrowLeft`/`ArrowRight`/`Home`/`End`), mặc định tháng hiện tại theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), giữ nguyên tháng khi chuyển KO ↔ VI và không tự đổi tháng khi cuộn. |
| **03 · Find Your Perfect Season** | `380–580vh` | `440–560vh` (`60%`) | 6 chủ đề (`Beach`, `Family`, `Golf`, `Couple`, `Discovery`, `Culture`) với 6 Signature SVG Icons riêng; chọn chủ đề sẽ tô sáng các tháng phù hợp trên dải 12 tháng, giải thích căn cứ số liệu WMO (không tự bịa điểm số/cam kết thời tiết), gợi ý hoạt động, cho phép bấm thẳng vào tháng để xem khí hậu chi tiết hoặc bỏ chọn. |
| **04 · Travel Tips** | `580–760vh` | `634–742vh` (`60%`) | Cẩm nang chuẩn bị 6 hạng mục (trang phục, chống nắng & đồ dùng, lưu ý mùa mưa, hoạt động thay thế, trẻ nhỏ, người lớn tuổi) thích ứng động theo mùa của tháng đang chọn (`cool` / `dry` / `warm` / `rainy`), có chọn tháng nhanh & đóng/mở chi tiết. |

- **Đồng bộ thanh điều hướng & tiến trình:** Thanh điều hướng đáy đồng nhất với Screen 02 kèm thanh tiến trình mảnh `2.5px` màu Champagne Gold (`0 → 1` theo từng phân cảnh, cuộn xuôi tăng, cuộn ngược giảm) và nút `건너뛰기` / `Bỏ qua` chuyển thẳng tới Discovery Atlas (`#attractions`).
- **Tối ưu hiệu năng & Mobile:** Tách chunk riêng qua `React.lazy`; sử dụng 1 2D Canvas nhẹ (không tạo 12 WebGL canvas), tự động dừng `requestAnimationFrame` qua `IntersectionObserver` khi ngoài viewport hoặc khi bật `prefers-reduced-motion: reduce`; Tablet (`<=1024px`), Mobile (`<=768px`) và `prefers-reduced-motion` dùng bố cục cuộn tự nhiên `.sce-flow`.

---

## 2. Nguồn dữ liệu khí hậu chính thức

- **Nguồn:** World Meteorological Organization (WMO) — World Weather Information Service, *Climatological Standard Normals (1991–2020)*, trạm Đà Nẵng.
- **Đơn vị & phạm vi:** Nhiệt độ trung bình cao/thấp hàng ngày (`°C`), nhiệt độ trung bình tháng dẫn xuất nhất quán `(min + max) / 2`, tổng lượng mưa trung bình tháng (`mm`), số ngày mưa (`>= 0.1 mm`).
- **Tính minh bạch:** Hiển thị trích dẫn nguồn ngắn gọn và lưu ý phân biệt **chuẩn khí hậu trung bình nhiều năm** với **dự báo thời tiết theo ngày**; không đưa ra cam kết thời tiết chắc chắn.
- **Khả năng tái sử dụng:** Dữ liệu tách hoàn toàn tại `apps/web/src/features/destinations/data/climate/da-nang.climate.js`, component nhận prop `climateData` sẵn sàng mở rộng cho cả 10 điểm đến.

---

## 3. Danh sách file thay đổi

- [da-nang.climate.js](../../../apps/web/src/features/destinations/data/climate/da-nang.climate.js) *(mới — bộ dữ liệu 12 tháng WMO, 6 chủ đề mùa, cẩm nang 4 nhóm mùa KO/VI)*
- [ClimateExplorerIcons.jsx](../../../apps/web/src/features/destinations/components/ClimateExplorer/ClimateExplorerIcons.jsx) *(mới — 17 Signature SVG Icons duotone cho metric, 6 chủ đề mùa và 6 mục chuẩn bị)*
- [ClimateAtmosphereCanvas.jsx](../../../apps/web/src/features/destinations/components/ClimateExplorer/ClimateAtmosphereCanvas.jsx) *(mới — lớp ánh sáng/mây/ánh nắng mặt biển/mưa nhẹ tối ưu GPU & tự dừng ngoài viewport)*
- [SignatureClimateExplorer.jsx](../../../apps/web/src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.jsx) *(mới — Screen 03 4 phân cảnh + Responsive Flow)*
- [SignatureClimateExplorer.css](../../../apps/web/src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.css) *(mới — hệ layout Ivory/Alabaster/Navy/Gold & responsive)*
- [DaNangDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx) *(mount lazy `SignatureClimateExplorer` cho `#climate` giữa Screen 02 và Discovery Atlas)*

---

## 4. Kết quả kiểm thử & Hạn chế

- **Production Build:** `npm run build --workspace @superez/web` **PASS** (chunk `SignatureClimateExplorer` tách riêng `75.52 kB` / `23.88 kB` gzip; CSS `17.79 kB` / `4.17 kB` gzip).
- **Chrome Live QA (`https://localhost:3443/destinations/da-nang`, zoom 100%):**
  - Xác minh trên `1920×1080`, `1536×864`, `1440×900`, `1366×768`, Tablet `768×1024`, Mobile `390×844` và `prefers-reduced-motion: reduce`.
  - Đủ 12 tháng (`1월..12월` / `T1..T12`), mặc định đúng tháng hiện tại giờ Việt Nam (`12월`), chuyển đủ 6 nhóm nhu cầu du lịch & bỏ chọn sạch (`0` tháng còn highlight), cập nhật động cẩm nang giữa tháng khô (`4월`) và tháng mưa (`10월`).
  - Chuyển `KO ↔ VI` giữ nguyên tháng đang chọn (`Tháng 10`) và `0px` nhảy cuộn; cuộn xuôi/ngược và chuyển tiếp Screen 02 → Screen 03 → Discovery Atlas mượt; `0` console errors, `0` page errors, `0px` horizontal overflow.
  - Không lưu screenshot hay video nghiệm thu vào repository theo Artifact Retention Policy.
- **Hạn chế còn tồn tại:**
  1. Dữ liệu hiện sử dụng bình quân 30 năm WMO (1991–2020) cho Đà Nẵng; các điểm đến còn lại trong nhóm 10 điểm đến sẽ bổ sung file `*.climate.js` tương ứng khi mở phạm vi triển khai.
  2. Hiệu ứng thời tiết động trên panorama dùng 2D Canvas nhẹ để đảm bảo ổn định trên mọi thiết bị yếu/không WebGL; không kết nối API dự báo thời tiết realtime theo đúng phạm vi phê duyệt.

Dừng tại **`READY_FOR_OWNER_UI_UX_REVIEW`**. Chưa triển khai Screen 04 và không deploy Production.

---

## 5. Cập nhật V2 — Premium Travel Editorial Visual Upgrade (2026-12-12)

Nâng cấp toàn diện thẩm mỹ và trải nghiệm tương tác của 3 phân cảnh chính (giữ nguyên dữ liệu WMO 1991–2020, nghiệp vụ, cấu trúc phân cảnh và GSAP/Lenis lifecycle; không lưu screenshot/video vào repository):

1. **Climate Explorer (Khí hậu 12 tháng):**
   - Nâng cấp `ClimateAtmosphereCanvas` loại bỏ lớp mây oval nhân tạo, thay bằng ánh sáng mặt trời ấm tự nhiên, sương mờ tầng cao mềm mại, ánh lấp lánh mặt biển và mưa đa tầng mảnh theo lượng mưa thực tế.
   - Đồng nhất 3 chỉ số chính (Nhiệt độ trung bình · Lượng mưa · Số ngày mưa) theo 3 cột đồng trục baseline với **Signature SVG Icons `32px`** và phân cấp rõ giá trị / đơn vị / ghi chú.
   - Mở rộng biểu đồ khí hậu phủ toàn chiều rộng cột phải (`140–174px` desktop, thích ứng laptop): đường cong nhiệt độ màu **Champagne Gold (`#C49D52`)**, cột lượng mưa **Ocean Blue (`#2B7A9B` / `#165A72`)**, đủ nhãn 12 tháng & đơn vị `°C`/`mm`, tooltip nổi khi hover/touch và chọn tháng trực tiếp trên biểu đồ.
   - Nâng cấp thanh chọn 12 tháng với **Signature Weather SVG Icon riêng cho từng tháng** (`sun`, `partlySun`, `cloudSun`, `shower`, `monsoon`), tháng đang chọn nền Navy có viền nhấn Champagne Gold.
2. **Find Your Perfect Season (6 Visual Travel Preference Cards):**
   - Thay 6 card chữ bằng **6 thẻ hình ảnh trải nghiệm độ phân giải cao (3×2 desktop)** cho `Beach`, `Family`, `Golf`, `Couple`, `Discovery`, `Culture`, giữ ảnh tươi sáng với gradient navy nhẹ, Signature SVG Icon góc trên trái, hover zoom nhẹ và trạng thái chọn bằng viền Champagne Gold + dấu check tinh tế (không phủ tối ảnh).
   - Thiết kế lại thanh 12 tháng đề xuất thành **dải màu Champagne nối liền** các tháng phù hợp liên tiếp, phân biệt rõ tháng đang xem (pill Navy), bỏ cụm nút tháng trùng lặp bên phải và không tự nhảy màn khi chọn chủ đề.
3. **Travel Tips (38% Lifestyle Photo / 62% Premium Accordion + Custom Month Selector):**
   - Cột trái `38%`: ảnh lifestyle chuyển crossfade theo mùa (`object-position` bảo vệ chủ thể/khuôn mặt) kèm overlay tháng, nhiệt độ, lượng mưa và đặc trưng thời tiết.
   - Cột phải `62%`: **Premium Accordion 1 cột** (6 nhóm hướng dẫn với Signature SVG Icons `38px`, mở mặc định mục đầu tiên, animation `grid-template-rows` mượt, không tạo khoảng trắng dư khi đóng).
   - Thay dropdown HTML mặc định bằng **Custom Month Selector** (nút tháng trước/sau + popover 4×3 12 tháng nổi sạch trên accordion, đồng bộ toàn bộ 3 phân cảnh và hỗ trợ bàn phím/touch).

- **Xác minh V2 & Nghiệm thu:** `npm run build --workspace @superez/web` **PASS**; Chrome trực tiếp zoom 100% trên `1920×1080`, `1536×864`, `1440×900`, `1366×768`, Tablet `768×1024`, Mobile `390×844` (KO/VI, đủ 12 tháng, 6 thẻ ảnh chủ đề, tooltip biểu đồ, accordion và popover chọn tháng): `0` console errors, `0` page errors, `0px` overflow, `0px` nhảy cuộn KO ↔ VI. **Product Owner đã chính thức nghiệm thu V2 (`OWNER_APPROVED`, đóng task ngày 2026-12-12)** và chuyển sang chuẩn bị thiết kế Screen 04.
