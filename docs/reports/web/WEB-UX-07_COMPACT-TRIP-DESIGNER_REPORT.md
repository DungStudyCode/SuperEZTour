# WEB-UX-07 — Compact Trip Designer (PA1) Report

- **Task ID:** `WEB-UX-07`
- **Owner:** `WEB_AGENT` (Full-stack Development Ownership — PO Directive 2026-12-06)
- **Date:** 2026-12-08
- **Status:** `READY_FOR_OWNER_REVIEW`
- **Scope:** Thiết kế lại Interactive Trip Designer (`TripBuilderMorph`) trên `/destinations/da-nang` theo PA1 **Compact Trip Designer** (4 bước, bố cục Desktop 60/40 với Sticky Summary Navy & Champagne Gold, không tự gán dịch vụ mặc định, tự động đồng bộ `My Trip` & `SavedPrivateTours`, không áp dụng scroll pinning cho form nhập liệu).
- **Constraints Preserved:** Bảo toàn Shared Commerce, Trip Builder Context, Shared Consultation System, `WEB-UX-02`–`06`, `DATA-UNIFICATION-01` và `Wave 02 LOCKED`. Không tạo Lead thật ngoài phạm vi kiểm thử.

## 1. Thay đổi triển khai

| Phạm vi | File | Nội dung chính |
|---|---|---|
| Không tự gán dịch vụ & lưu draft 4 bước | [TripBuilderContext.jsx](../../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) | Bỏ gán mặc định `resort` / `suv-7` / `dedicated` / `need_support` (để rỗng `''` để Summary hiển thị rõ `"Chưa chọn"` / `"선택 안 함"` cho đến khi khách chủ động chọn). Thu gọn phạm vi bước `1..4`, lưu draft nhẹ theo `sessionStorage` để bảo toàn dữ liệu khi quay lại bước trước, chuyển KO/VI hoặc điều hướng trang. |
| PA1 Compact Trip Designer (4 bước) | [TripBuilderMorph.jsx](../../../apps/web/src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.jsx), [TripBuilderMorph.css](../../../apps/web/src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.css) | Đổi tiêu đề thành **"Thiết kế chuyến đi của riêng bạn"** (KO: **"나만의 맞춤 여행 설계"**), giảm kích thước tiêu đề & padding. Rút gọn 7 bước thành 4 bước (**Thông tin → Dịch vụ → Trải nghiệm → Xác nhận**) nhưng bảo toàn 100% trường nghiệp vụ cũ (Bước 2 gom 4 nhóm Lưu trú / Xe riêng / HDV / Vé máy bay bằng sub-tab gọn kèm nút bỏ chọn/bỏ qua). Bố cục Desktop 60/40 với Summary sticky Navy & Champagne Gold + ảnh điểm đến cập nhật tức thời; Mobile dùng thanh Summary thu gọn có thể mở rộng. Tự động đồng bộ sản phẩm từ `loadTrips()` (`My Trip`) & `readPrivateTours()` (chỉ dùng giá Backend hợp lệ, không dùng Reference Price), kiểm tra trạng thái sản phẩm đóng bán và validation trước khi gửi, nối Shared Consultation System (`openNewConsultation` & `submitConsultation`). Chuyển bước bằng fade/slide nhẹ không tự cuộn nhảy trang. |
| Gỡ Scroll Pinning cho Form | [DaNangExperiencePage.jsx](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx) | Gỡ `<ScrollHoldSection>` khỏi `<TripBuilderMorph>` để người dùng nhập liệu và cuộn hoàn toàn tự nhiên. |

## 2. Xác minh kỹ thuật & kiểm thử

- **Production Build (`VITE_MARKETPLACE_ENABLED=true npm run build:web`):** **PASS** (`8.64s`).
- **Unit Tests (`npm run test --workspace @superez/web`):** **39/39 PASS**.
- **Playwright Interactive 4-Step Verification (Desktop `1440×900` VI/KO & Mobile `390×844`):**
  - `title`: `"Thiết kế chuyến đi của riêng bạn"` (VI) / `"나만의 맞춤 여행 설계"` (KO), `stepCount: 4`.
  - Trạng thái ban đầu hiển thị đúng `"Chưa chọn"` cho các dịch vụ chưa chọn (`unsetCount >= 4`).
  - Chọn dịch vụ ở Bước 2 → chuyển sang Bước 3 → Bước 4 → quay lại Bước 2 qua stepper vẫn giữ nguyên lựa chọn (`filledDots: 2`).
  - Nút **Mở khung tư vấn chi tiết** mở thành công `QuoteModal` (Shared Consultation System), `overflowX: false`, `0` page errors ở cả Desktop & Mobile.

## 3. Video toàn bộ luồng & Ảnh chụp 4 bước

- **Video toàn bộ luồng 4 bước (Desktop 1440×900):** [trip-designer-4step-flow.webm](../../../audit-evidence/web-ux-07/trip-designer-4step-flow.webm)
- **Desktop 1440×900 (VI — 4 bước):**
  - [Bước 1: Thông tin](../../../audit-evidence/web-ux-07/step1-desktop-vi.png) · [Bước 2: Dịch vụ](../../../audit-evidence/web-ux-07/step2-desktop-vi.png) · [Bước 3: Trải nghiệm](../../../audit-evidence/web-ux-07/step3-desktop-vi.png) · [Bước 4: Xác nhận](../../../audit-evidence/web-ux-07/step4-desktop-vi.png)
- **Desktop 1440×900 (KO):** [step1-desktop-ko.png](../../../audit-evidence/web-ux-07/step1-desktop-ko.png)
- **Mobile 390×844 (VI — 4 bước):**
  - [Bước 1](../../../audit-evidence/web-ux-07/step1-mobile-vi.png) · [Bước 2](../../../audit-evidence/web-ux-07/step2-mobile-vi.png) · [Bước 3](../../../audit-evidence/web-ux-07/step3-mobile-vi.png) · [Bước 4](../../../audit-evidence/web-ux-07/step4-mobile-vi.png)

## 4. Demo URL

- `https://localhost:3443/destinations/da-nang#trip-builder` (khởi động bằng `./scripts/local/start-development.ps1` nếu local Vite đã dừng).
