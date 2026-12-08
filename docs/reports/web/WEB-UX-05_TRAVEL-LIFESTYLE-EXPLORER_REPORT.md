# WEB-UX-05 — Travel Lifestyle Explorer (PA3) Report

- **Task ID:** `WEB-UX-05`
- **Owner:** `WEB_AGENT` (Full-stack Development Ownership — PO Directive 2026-12-06)
- **Date:** 2026-12-08
- **Status:** `READY_FOR_OWNER_REVIEW`
- **Scope:** Thiết kế lại section `#vouchers` ("Vé tham quan, Ẩm thực & Spa Đà Nẵng") trên `/destinations/da-nang` theo PA3 **Travel Lifestyle Explorer** (Luxury Editorial 55/45, 3 tab tương tác, crossfade/slide/scale đồng bộ, loại bỏ hoàn toàn mã nội bộ `LUXURY_RESORT`).
- **Constraints Preserved:** Bảo toàn toàn bộ các section đã nghiệm thu (`ACC-WEB-10`, `WEB-PERF-01`, `WEB-UX-02`, `WEB-UX-03`, `WEB-UX-04`), Shared Commerce, `DATA-UNIFICATION-01` và `Wave 02 LOCKED`.

## 1. Thay đổi triển khai

| Phạm vi | File | Nội dung chính |
|---|---|---|
| Shared Catalog Mapping & Consultation Verification | [catalogApiAdapter.js](../../../apps/web/src/features/destinations/components/DaNang/Commerce/catalogApiAdapter.js) | Thêm `inferLifestyleSubtype(dto)` phân loại đúng `TICKET` (`attraction-tickets`), `DINING` (`dining`), `WELLNESS` (`spa-wellness`), chấm dứt rò rỉ mã nội bộ `LUXURY_RESORT` ra Customer UI. Bổ sung `commercialVerification` cho các sản phẩm đã công bố từ `published_products` của Shared Catalog API để CTA tư vấn sản phẩm nối trực tiếp `QuoteModal` (Shared Consultation System) mà không bị fail-closed nhầm. |
| Travel Lifestyle Explorer (PA3) | [DaNangVouchers.jsx](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangVouchers.jsx) | Bỏ số thứ tự `03`, dùng eyebrow `TRAVEL LIFESTYLE` và tiêu đề **"Hoàn thiện kỳ nghỉ của bạn"** (KO: **"완벽한 휴가를 완성하는 셀렉션"**). 3 tab tương tác (**Vé tham quan**, **Ẩm thực**, **Spa & Wellness** — không auto-rotate). Bố cục Desktop 55/45 ngang: ảnh lớn bên trái + nội dung danh mục, sản phẩm nổi bật, giá hợp lệ, CTA **Xem chi tiết** (giữ mở cho `Published/Closed`), CTA **Tư vấn đặt chỗ** (vô hiệu hóa khi đóng bán, không làm mờ card) và link **Khám phá toàn bộ [danh mục] tại Đà Nẵng** dẫn sang `/marketplace?destination=da-nang&category=<id>`. Hỗ trợ thumbnail selector khi danh mục có nhiều sản phẩm và empty state thanh lịch khi danh mục trống (không tạo dữ liệu giả). |
| Luxury Editorial Styling & Motion | [DaNangVouchers.css](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangVouchers.css) | Nền ivory `#FDFCF9 → #F7F4EC`, typography Navy `#173C62`, điểm nhấn Champagne Gold `#B89352`. Hiệu ứng chuyển tab đồng bộ (`crossfade` + `translateY` nhẹ + `scale(1.04 → 1)`), giữ chiều cao stage ổn định không nhấp nháy. Scroll reveal nhẹ bằng `IntersectionObserver` (không scroll pinning). Responsive Desktop/Laptop (`<= 820px` height)/Tablet/Mobile (tab ngang cảm ứng, ảnh trên nội dung dưới). |

## 2. Xác minh kỹ thuật & kiểm thử

- **Production Build (`VITE_MARKETPLACE_ENABLED=true npm run build:web`):** **PASS** (`10.06s`).
- **Unit Tests (`npm run test --workspace @superez/web`):** **39/39 PASS**.
- **Playwright Verification (Live Shared Catalog API `superez.site`, KO/VI, Desktop/Tablet/Mobile):**
  - `title`: `"Hoàn thiện kỳ nghỉ của bạn"` (VI) / `"완벽한 휴가를 완성하는 셀렉션"` (KO), `has03: false`, `hasLuxuryResort: false`, `tabCount: 3`, `sectionHeight: 821px` (vừa trọn viewport Desktop), `overflowX: false`, `0` page errors.
  - 3 tab hiển thị đúng dữ liệu Shared Catalog thật:
    - **Vé tham quan:** `da-nang-major-attraction-ticket-pass` → `/marketplace?destination=da-nang&category=attraction-tickets`
    - **Ẩm thực:** `da-nang-coastal-seafood-dining-voucher` → `/marketplace?destination=da-nang&category=dining`
    - **Spa & Wellness:** `da-nang-wellness-aroma-spa-voucher` → `/marketplace?destination=da-nang&category=spa-wellness`
  - CTA **Tư vấn đặt chỗ** mở `QuoteModal` (Shared Consultation System) với `destinationId: da-nang` và tóm tắt sản phẩm.

## 3. Bằng chứng trực quan & Video chuyển tab

- **Video chuyển tab (Desktop 1440×900):** [lifestyle-tab-switch.webm](../../../audit-evidence/web-ux-05/lifestyle-tab-switch.webm)
- **Desktop 1440×900 (VI — 3 tab):**
  - [Vé tham quan](../../../audit-evidence/web-ux-05/lifestyle-desktop-1440-vi-tickets.png)
  - [Ẩm thực](../../../audit-evidence/web-ux-05/lifestyle-desktop-1440-vi-dining.png)
  - [Spa & Wellness](../../../audit-evidence/web-ux-05/lifestyle-desktop-1440-vi-spa.png)
- **Desktop 1440×900 (KO):** [lifestyle-desktop-1440-ko.png](../../../audit-evidence/web-ux-05/lifestyle-desktop-1440-ko.png)
- **Tablet 768×1024 (VI):** [lifestyle-tablet-768x1024.png](../../../audit-evidence/web-ux-05/lifestyle-tablet-768x1024.png)
- **Mobile 390×844 (VI):** [lifestyle-mobile-390x844.png](../../../audit-evidence/web-ux-05/lifestyle-mobile-390x844.png)

## 4. Demo URL

- `https://localhost:3443/destinations/da-nang#vouchers` (khởi động bằng `./scripts/local/start-development.ps1` nếu local Vite đã dừng).
