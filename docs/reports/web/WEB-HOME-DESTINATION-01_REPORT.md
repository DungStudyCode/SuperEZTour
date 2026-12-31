# WEB-HOME-DESTINATION-01 — Premium Cinematic Expanding Cards (10 Destinations)

- **Trạng thái:** **`WEB_HOME_DESTINATION_01_READY_FOR_OWNER_UI_UX_REVIEW`** (Chưa deploy Production)
- **Localhost Demo:** `https://localhost:3443/#destinations`
- **HTML Evidence Gallery (ngoài repo):** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\WEB-HOME-DESTINATION-01-EVIDENCE\index.html`

## 1. Thay đổi đã thực hiện

| File | Vai trò |
|---|---|
| `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.jsx` | Khung 5-card sliding window (`44%` active / `14%×4` collapsed), hover-intent `55ms`, cân đối `4/3/2` card khi lọc vùng, sliding underline đo bằng `ResizeObserver`, tiến độ + bộ đếm, lưu & khôi phục trạng thái Back (`sessionStorage`), sửa route sống Phú Quốc (`/destinations/phu-quoc`), ẩn FloatingActions cục bộ trên Mobile khi `#destinations` hiển thị, `30` trải nghiệm icon SVG (`lucide-react`), scroll-snap auto-active Mobile. |
| `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.css` | Đồng bộ container `--home-container-max: 1440px` & `--home-container-px` (`LΔ=0.0px`, `RΔ=0.0px` với Marketplace trên 6/6 Desktop), khoảng thở `72–96px`, chiều cao gallery `520–572px`, bo góc `22px`, transition `560ms cubic-bezier(0.22,1,0.36,1)`, parallax chuột nhẹ, `prefers-reduced-motion`, Mobile `86%` card + peek kế tiếp. |
| `apps/web/src/pages/Home/sections/DestinationNavigation/destinationShowcaseData.js` | Dữ liệu biên tập KO/VI chuẩn Korean-first cho 10 điểm đến, `30` trải nghiệm, `10` effectId, focal point riêng cho cả trạng thái thu nhỏ và mở rộng (giữ nguyên `vietnamDestinations.js` không ảnh hưởng MegaMenu/Search). |
| `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationAmbientEffects.jsx` / `.css` | 10 hiệu ứng ambient khác biệt chỉ chạy trên **1 card active**, dừng khi ra khỏi viewport / `document.hidden` / `prefers-reduced-motion`, dùng `createManagedRafLoop` cho Canvas2D nhẹ (`HIGH/BALANCED/LITE`, `0` WebGL context). |
| `apps/web/public/assets/home/destinations/` | 3 bộ ảnh tối ưu WebP mới: `da-nang-golden-bridge.webp` (`3:4`, 171.7 KB + `768w`), `da-lat-misty-pines.webp` (281.0 KB + `1280w`/`768w`), `ho-chi-minh-twilight.webp` (115.5 KB + `1280w`/`768w`). Tái sử dụng 7 ảnh chất lượng cao từ kho canonical hiện có. |

## 2. Kết quả kiểm thử & Đo đạc thực tế

- **ESLint:** `0` lỗi, `0` cảnh báo.
- **Unit & Performance Governance Tests:** `45/45` web unit tests PASS + `42/42` perf/governance tests PASS (`GOV-01..12`).
- **Production Build:** PASS (`11.99s`, chunk `DestinationNavigation-O8bUPisy.js` `32.48 kB` / `11.59 kB` gzip).
- **Padding Alignment vs Marketplace (`https://localhost:3443/`):**
  - `2560×1440`, `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `1280×720`: **`LΔ = 0.0px`, `RΔ = 0.0px`, `overflowX = 0`**.
  - Tablet (`1024×768`, `820×1180`, `768×1024`): **`LΔ = 0.0px`, `overflowX = 0`**.
  - Mobile (`430×932`, `390×844`, `375×667`, `360×640`, `320×568`): **`LΔ = 0.0px`, `overflowX = 0`**, không bị mascot/chat/back-to-top che nội dung khi cuộn trong section.
- **Performance:** `DCL = 494ms`, `avgFrame = 16.67ms` (`~60 FPS`), **`1` ambient stage / `1` canvas active duy nhất**.
- **Filters & Navigation:** `north=4`, `central=4`, `south=2`, `all=10`; click `Đà Nẵng` → Back khôi phục chính xác `{ region: "central", activeId: "da-nang" }`; click `Phú Quốc` điều hướng thẳng tới `/destinations/phu-quoc`.
- **Console Errors:** `0` lỗi phát sinh từ `DestinationNavigation` (ghi nhận sẵn ngoài phạm vi: `401` phiên guest, `THREE.WebGLRenderer` trên Chrome headless, cảnh báo `fetchPriority` trong `PremiumProductCard.jsx`).
- **Giới hạn trung thực:** Chưa kiểm thử trên thiết bị điện thoại vật lý iOS/Android & Safari WebKit; chưa deploy Production theo yêu cầu nhiệm vụ.
