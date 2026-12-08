# WEB-UX-02 — Responsive Viewport, Adaptive Layout & Global Scroll Hold Report

- **Task ID:** `WEB-UX-02` (bao gồm Responsive Viewport Optimization, Adaptive Product Layout và Global Scroll Hold Experience)
- **Owner:** `WEB_AGENT` (Full-stack Development Ownership — PO Directive 2026-12-06)
- **Date:** 2026-12-08
- **Status:** `READY_FOR_OWNER_REVIEW`
- **Scope:** Tối ưu viewport responsive toàn trang `/destinations/da-nang`, chuẩn hóa Adaptive Product Layout (`0/1/2/3/4+` sản phẩm) và bổ sung **Global Scroll Hold Experience** tăng thời gian đọc/tương tác cho các section chưa có pin trên trang Đà Nẵng.
- **Constraints Preserved:** Bảo toàn toàn bộ thiết kế và chức năng `WEB-PERF-01`, `WEB-UX-03` (Discovery Atlas), `WEB-UX-04` (Experience Collection), `WEB-UX-05` (Travel Lifestyle Explorer), `DATA-UNIFICATION-01` và `Wave 02 LOCKED`. Không làm chậm tốc độ cuộn toàn website.

## 1. Bổ sung Global Scroll Hold Experience (2026-12-08)

| Phạm vi | File | Nội dung chính |
|---|---|---|
| Global Scroll Hold Wrapper | [ScrollHoldSection.jsx](../../../apps/web/src/features/destinations/components/DaNang/ScrollHoldSection.jsx), [ScrollHoldSection.css](../../../apps/web/src/features/destinations/components/DaNang/ScrollHoldSection.css) | Triển khai 4 giai đoạn bằng GSAP ScrollTrigger + `gsap.matchMedia()` kết hợp Lenis: **Entrance (0–18%) → Content Reveal → Reading Hold (18–86%, nội dung đứng yên 100%, không mờ, không rung chữ) → Smooth Exit (86–100%)**, kèm thanh tiến trình Champagne Gold `2px` mảnh ở mép trên khi đang giữ. Tự động kiểm tra `elHeight <= vh * 0.96`: các section cao hơn viewport tự bỏ pin để cuộn và đọc tự nhiên. Giảm ~50% khoảng giữ trên Tablet (`768–1024px`); tắt hoàn toàn pin trên Mobile (`< 768px`) và `prefers-reduced-motion: reduce`. |
| Tích hợp trang Đà Nẵng | [DaNangExperiencePage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx) | Bảo toàn nguyên vẹn 6 section đã có pin cinematic/3D riêng (`#hero`, `#discover`, `#accommodation`, `#attractions`, `#culinary`, `#itinerary` — không chồng pin). Áp dụng `ScrollHoldSection` cho 6 section editorial/commerce chưa có pin: `#private-packages` (`45vh` / `22vh`), `#daily-tours` (`40vh` / `20vh`), `#vouchers` (`55vh` / `25vh`), `#essentials` (`38vh` / `18vh`), `#journal` (`48vh` / `22vh`, tự bỏ pin nếu cao hơn viewport), và `TripBuilderMorph` (`42vh` / `20vh`, giữ `TravelStyleDiscovery` & `DestinationFooter` cuộn tự nhiên ở cuối trang). |

## 2. Tổng hợp các hạng mục trước trong WEB-UX-02

- **Responsive Viewport Optimization:** Tối ưu `Accommodation3DScene`, `AirplanePortalScene`, `FlyThroughScene` với `clamp()`, `svh`/`dvh`, height-based breakpoints (`<= 900px`, `<= 780px`); hợp nhất lưu trú nổi bật từ Shared Catalog (Hyatt) trực tiếp vào Accommodation Showcase, loại bỏ cụm trùng lặp.
- **Adaptive Product Layout:** Tự động thích ứng theo số lượng sản phẩm thực tế (`0/1/2/3/4+`) cho `DaNangPrivatePackages`, `DaNangDailyTours`, `DaNangVouchers`, `DaNangEssentials` (0 sản phẩm giả).

## 3. Xác minh kỹ thuật & Video cuộn toàn trang

- **Production Build (`VITE_MARKETPLACE_ENABLED=true npm run build:web`):** **PASS** (`9.24s`).
- **Unit Tests (`npm run test --workspace @superez/web`):** **39/39 PASS**.
- **Playwright Full-Page Scroll Journey (Desktop `1440×900` & Mobile `390×844`):**
  - Cuộn xuyên suốt từ `#hero` đến `DestinationFooter`, xác minh cuộn ngược mượt (`reverseScrollWorked: true`), không chồng pin, `0` page errors, `overflowX: false`.
  - Mobile `390×844`: `activeScrollHoldPins: 0`, `scrollHoldInPinSpacer: 0` (native scrolling 100%).
- **Video cuộn toàn trang (Hero → Footer):** [da-nang-full-scroll-hold.webm](../../../audit-evidence/web-ux-02/da-nang-full-scroll-hold.webm)

## 4. Demo URL

- `https://localhost:3443/destinations/da-nang` (khởi động bằng `./scripts/local/start-development.ps1` nếu local Vite đã dừng).
