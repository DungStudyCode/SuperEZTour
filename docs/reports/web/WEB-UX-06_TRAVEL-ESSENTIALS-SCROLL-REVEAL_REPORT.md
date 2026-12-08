# WEB-UX-06 — Travel Essentials Scroll Reveal Report

- **Task ID:** `WEB-UX-06`
- **Owner:** `WEB_AGENT` (Full-stack Development Ownership — PO Directive 2026-12-06)
- **Date:** 2026-12-08
- **Status:** `READY_FOR_OWNER_REVIEW`
- **Scope:** Nâng cấp section `#essentials` ("Travel Essentials") trên `/destinations/da-nang` với hiệu ứng **Scroll-driven Sequential Reveal** + **Reading Hold**, bố cục danh sách dịch vụ tối giản theo thứ tự hành trình **Fast Track → Xe riêng → eSIM → Hướng dẫn viên**, icon duotone Navy & Champagne Gold riêng cho từng dịch vụ.
- **Constraints Preserved:** Đồng bộ với `WEB-UX-02` Global Scroll Hold (gỡ `ScrollHoldSection` trùng pin khỏi `#essentials` để tránh chồng pinning); bảo toàn toàn bộ các section khác (`WEB-PERF-01`, `WEB-UX-03/04/05`), Shared Commerce, `DATA-UNIFICATION-01` và `Wave 02 LOCKED`.

## 1. Thay đổi triển khai

| Phạm vi | File | Nội dung chính |
|---|---|---|
| Sequential Reveal & Bespoke Icons | [DaNangEssentials.jsx](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangEssentials.jsx) | Bỏ số thứ tự `04`, dùng eyebrow `TRAVEL ESSENTIALS` và tiêu đề **"Sẵn sàng cho hành trình riêng"** (KO: **"프라이빗 여정을 위한 필수 케어"**). Sắp xếp tự động theo thứ tự hành trình: **Fast Track → Xe riêng → eSIM → Hướng dẫn viên** (`JOURNEY_ORDER`). Thiết kế 4 icon SVG duotone Navy (`#173C62`) & Champagne Gold (`#B89352`) riêng (`FastTrackIcon`, `PrivateTransferIcon`, `EsimSignalIcon`, `LocalGuideIcon`). Triển khai GSAP ScrollTrigger + Lenis: Desktop pin `100vh` (`58vh` sequential reveal + `42vh` Reading Hold), mỗi dòng giữ nguyên `opacity: 1` sau khi xuất hiện, CTA tư vấn xuất hiện cuối timeline; Tablet giảm còn `58vh`; Mobile (`< 768px`) sequential reveal theo native scroll (0 pin); hỗ trợ `prefers-reduced-motion`. Sản phẩm `Published/Closed` không bị làm mờ và giữ liên kết PDP; chỉ vô hiệu hóa đặt dịch vụ. |
| Minimalist Service List Styling | [DaNangEssentials.css](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangEssentials.css) | Giữ bố cục danh sách dịch vụ tối giản (không chuyển sang Product Grid), nền ivory `#FDFCF9 → #F7F4EC`, phân cách đường kẻ mảnh, thanh tiến trình Champagne Gold `2px` mảnh ở mép trên khi đang pin, tối ưu chiều cao laptop (`<= 820px`) và mobile. |
| Zero Double-Pinning Sync | [DaNangExperiencePage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx) | Gỡ wrapper `<ScrollHoldSection>` bao quanh `essentials` để `#essentials` toàn quyền quản lý ScrollTrigger pin riêng mà không chồng pin với `WEB-UX-02`. |

## 2. Xác minh kỹ thuật & kiểm thử

- **Production Build (`VITE_MARKETPLACE_ENABLED=true npm run build:web`):** **PASS** (`8.45s`).
- **Unit Tests (`npm run test --workspace @superez/web`):** **39/39 PASS**.
- **Playwright Scroll Reveal & Functional Verification (Live Shared Catalog API, KO/VI, Desktop/Tablet/Mobile):**
  - `title`: `"Sẵn sàng cho hành trình riêng"` (VI) / `"프라이빗 여정을 위한 필수 케어"` (KO), `has04: false`.
  - Đúng thứ tự hành trình 4 dòng: **Fast Track → Xe riêng → eSIM → Hướng dẫn viên**.
  - Các dòng sau khi reveal đều giữ `opacity: 1`, CTA tư vấn xuất hiện cuối timeline và mở `QuoteModal` (Shared Consultation System) thành công.
  - Hỗ trợ cuộn ngược mượt, Mobile `390×844` không pin (`pinnedAttr: null`), `overflowX: false`, `0` page errors.

## 3. Video hiệu ứng cuộn & Bằng chứng trực quan

- **Video Scroll-driven Sequential Reveal + Reading Hold + Reverse Scroll (Desktop 1440×900):** [essentials-scroll-reveal.webm](../../../audit-evidence/web-ux-06/essentials-scroll-reveal.webm)
- **Ảnh chụp kiểm chứng:**
  - [Desktop 1440×900 (VI)](../../../audit-evidence/web-ux-06/essentials-desktop-1440-vi.png)
  - [Desktop 1440×900 (KO)](../../../audit-evidence/web-ux-06/essentials-desktop-1440-ko.png)
  - [Tablet 768×1024 (VI)](../../../audit-evidence/web-ux-06/essentials-tablet-768x1024.png)
  - [Mobile 390×844 (VI)](../../../audit-evidence/web-ux-06/essentials-mobile-390x844.png)

## 4. Demo URL

- `https://localhost:3443/destinations/da-nang#essentials` (khởi động bằng `./scripts/local/start-development.ps1` nếu local Vite đã dừng).
