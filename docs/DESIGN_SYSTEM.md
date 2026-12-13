# Thiết kế theo ứng dụng

| Ranh giới | Admin CRM | Customer Experience |
|---|---|---|
| Mục tiêu | Xử lý lead nội bộ hiệu quả, dễ kiểm tra quyền | Giới thiệu tour riêng và hỗ trợ khách gửi yêu cầu tư vấn |
| Ngôn ngữ | Tiếng Việt, giữ nguyên nội dung khách hàng tiếng Hàn | Korean-first, tiếng Việt phục vụ bản dịch và rà soát |
| Hình thức | Light mode, sidebar/header, bảng dữ liệu, drawer, form và trạng thái rõ | Editorial/cinematic có palette theo điểm đến và 3D/motion theo ngữ cảnh |
| Khả dụng | Desktop-first, tablet/mobile, keyboard/focus, loading/empty/error/permission | Đáp ứng nhiều màn hình, reduced motion, bảo vệ hiệu năng canvas và khả năng đọc |

Admin dùng token và CSS Modules nội bộ. Nền #F6F8FB, surface #FFFFFF, text #182230, accent #1D4ED8. Sidebar 248/72 px, header 64 px, drawer tối đa khoảng 820 px. Không đưa motion/3D của customer vào CRM. Customer giữ token thương hiệu và palette riêng cho từng điểm đến, chỉ dùng thông tin đã xác minh.

---

## Quy định Typography Toàn Dự Án (WEB-GLOBAL — Bắt buộc tuân thủ)

Toàn bộ sản phẩm **Customer Website (`@superez/web`)** và **Admin Portal (`@superez/admin`)** sử dụng **một nguồn typography tập trung duy nhất** tại [packages/contracts/styles/typography.css](../packages/contracts/styles/typography.css) (export `@superez/contracts/styles/typography.css`).

```css
:root {
  --font-primary: "Times New Roman", "Noto Serif KR", "Liberation Serif", "Nimbus Roman", Times, Georgia, serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
}
```

### Quy tắc bắt buộc cho mọi Agent & Developer

1. **Font chính thức:**
   - Tiếng Việt & tiếng Anh: **Times New Roman** (font hệ thống, 0ms FOUT, đầy đủ dấu tiếng Việt).
   - Tiếng Hàn (Hangul): **Noto Serif KR** (nạp duy nhất từ Google Fonts `wght@400;500;600;700&display=swap` tại cả `apps/web/index.html` và `apps/admin/index.html`).
   - Fallback khi thiết bị không cài Times New Roman: `"Liberation Serif"`, `"Nimbus Roman"`, `Times`, `Georgia`, `serif`.
2. **Single Source of Truth:**
   - Cả `apps/web/src/styles/global.css` và `apps/admin/src/main.tsx` import trực tiếp `@superez/contracts/styles/typography.css`.
   - Các alias `--font-family-base`, `--font-family-en`, `--font-serif`, `--font-sans`, `--font-body`, `--font-display` đều trỏ về `var(--font-primary)`.
   - Mọi thẻ `button, input, optgroup, select, textarea` kế thừa `font-family: inherit`; mọi chữ trong `svg text, svg tspan` sử dụng `var(--font-primary)`; khi vẽ chữ trên Canvas (`ctx.font`) bắt buộc dùng `"Times New Roman", "Noto Serif KR", Georgia, serif`.
3. **Cấm xung đột font:**
   - **Không** tự khai báo lại font họ khác (`Manrope`, `Plus Jakarta Sans`, `Playfair Display`, `Be Vietnam Pro`, `Cormorant Garamond`, `Inter`, `Noto Sans KR`, `Pretendard`, v.v.) trong component CSS, CSS Modules, inline style hoặc HTML.
   - **Không** nạp thêm Google Fonts ngoài `Noto Serif KR` khi chưa có phê duyệt mới của Product Owner.
   - **Không** dùng `!important` để ghi đè font.
4. **Ngoại lệ kỹ thuật được bảo toàn:**
   - Chỉ sử dụng `var(--font-mono)` cho khối mã kỹ thuật (`code`, `pre`, `kbd`, `samp`), stack trace lỗi (`ErrorBoundary`) và các trường mã/SKU/tọa độ kỹ thuật.

---

Nguồn [Shared Typography](../packages/contracts/styles/typography.css), [Admin tokens](../apps/admin/src/app/styles.css), [Customer tokens](../apps/web/src/styles/variables.css), [Localization](guidelines/LOCALIZATION.md), [Hanoi](features/HANOI.md), [Đà Nẵng](features/DA_NANG.md).
