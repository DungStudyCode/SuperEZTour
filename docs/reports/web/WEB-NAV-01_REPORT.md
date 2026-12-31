# WEB-NAV-01 — Cinematic Transparent Navigation V2 (PA2 V2)

**Trạng thái:** `WEB_NAV_01_READY_FOR_OWNER_REVIEW`  
**Môi trường kiểm chứng:** `https://localhost:3443/` (Vite Web behind local HTTPS Shared API gateway, `VITE_MARKETPLACE_ENABLED=true`)  
**Git / Deploy:** **CHƯA commit, CHƯA push `main`, CHƯA deploy Production** (chờ Product Owner nghiệm thu trên localhost).  
**Tham chiếu thiết kế:** `SuperEZ-Navbar-PA2-V2.html` (đã đối chiếu trực tiếp, **không** commit file demo vào repo).

---

## 1. Tóm tắt thay đổi (Shared-first, giữ nguyên 100% nghiệp vụ thật)

| File | Vai trò | Thay đổi chính |
|---|---|---|
| [variables.css](file:///d:/workplace/SuperEZTour/apps/web/src/styles/variables.css) | Design Tokens | Bổ sung tokens PA2 V2 (`#102E40`, `#FFFCF5`, `#F1C888`, `#F5D7A5`, `92px → 74px`, Tablet `72px`, Mobile `64px → 60px`). |
| [useNavbarScroll.js](file:///d:/workplace/SuperEZTour/apps/web/src/hooks/useNavbarScroll.js) | Shared Scroll State A/B/C | Ngưỡng Ivory Glass `> 55px`, Smart Hide `> max(220px, 63% innerHeight)`, chống rung `6px`, giữ đồng bộ Lenis/GSAP, không tạo Lenis thứ hai. |
| [LanguageContext.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/context/LanguageContext.jsx) | Shared Locale/Currency Sync | Tự đồng bộ `selectCurrency(null)` khi chuyển `KO`/`VI` (`KO → ₩ KRW`, `VI → ₫ VND`). |
| [LanguageSelector.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx) & [.css](file:///d:/workplace/SuperEZTour/apps/web/src/components/common/LanguageSelector/LanguageSelector.css) | Premium Language Selector V2 | SVG cờ Hàn/Việt sắc nét, capsule trigger (Transparent & Ivory), popover `#fffdf8` `min(298px, 100vw-24px)`, **bỏ hàng tiền tệ tách riêng**, phím tắt `ArrowUp/Down`/`Home`/`End`/`Escape`, click-outside, clamping an toàn ở `320px`. |
| [BrandLogo.css](file:///d:/workplace/SuperEZTour/apps/web/src/components/common/BrandLogo/BrandLogo.css) | Wordmark PA2 V2 | `Times New Roman` + fallback KO, mascot tròn `44px → 38px`, `SUPER/TOUR` Ivory hoặc Navy, `EZ` Champagne Gold `#F1C888` / `#CA752E`. |
| [Header.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/Header/Header.jsx) & [.css](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/Header/Header.css) | Shared Customer Header | Ivory Glass `92px → 74px`, center 4 mục (`Điểm đến`, `Khám phá sản phẩm`, `Chuyến đi`, `Về chúng tôi`) với underline Champagne Gold chạy từ tâm, right tools (`Search | Divider | Language V2 | Account | Tư vấn ↗`). Mobile `<= 680px`: `Logo | Search | Flag+KO/VI | Hamburger`. |
| [MegaMenu.css](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/MegaMenu/MegaMenu.css) | MegaMenu & Drawer | Nâng cấp nền `#FFFCF9`, viền Champagne Gold, hiệu ứng `fade + translateY + scale`, bảo toàn 10 điểm đến & 10 loại sản phẩm thật. |
| [MobileMenu.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/MobileMenu/MobileMenu.jsx) | Mobile Drawer | Drawer Ivory `#FFFDF8`, hỗ trợ vuốt phải đóng, accordion `Điểm đến`/`Khám phá sản phẩm`, `Chuyến đi`, khu vực **Tài khoản / Đăng nhập**, `NGÔN NGỮ` V2, CTA `Tư vấn ↗` đáy có safe-area. |
| [DestinationHeader.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx) & [.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css) | 10 Destination Pages | **State A Transparent** trên trang Discovery có Hero full-bleed (Đà Nẵng, Phú Quốc, Hà Nội...), **State B Ivory Glass** ngay khi cuộn `> 55px` hoặc trên route sáng (`/itinerary`, `/blog`), **State C Smart Hide** khi cuộn sâu. Bảo toàn Scroll Spy, Lenis, hash deep-link, anchor từng điểm đến, và việc gỡ icon Chat trước đó. |
| [CustomerAccount.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/customer-account/CustomerAccount.jsx) | Optional label prop | Thêm prop `showLabel` tùy chọn cho nút Tài khoản trong Mobile Drawer của DestinationHeader. |

---

## 2. Kết quả kiểm thử kỹ thuật

| Kiểm tra | Kết quả |
|---|---|
| `npx eslint` (7 file JS/JSX đã sửa) | **PASS** (`ESLINT=0`, 0 errors/warnings) |
| `npm test` (`@superez/web`) | **PASS** (`46/46`) |
| `npm run test:perf` (GOV-01..12 + media tests) | **PASS** (`42/42`) |
| `vite build` (`VITE_MARKETPLACE_ENABLED=false`) | **PASS** (`BUILD_FALSE=0`) |
| `vite build` (`VITE_MARKETPLACE_ENABLED=true`) | **PASS** (`BUILD_TRUE=0`, `11.71s`) |
| Ma trận responsive **16 viewport** (`2560×1440` → `320×568`, KO & VI) | **PASS** (`bad=0`, `overflowX=0`, `outOfHeader=0`) |
| Console / Page errors (trừ `401` guest session) | **PASS** (`errors=0`) |

---

## 3. Kiểm chứng State A / B / C, KO/VI & Currency Sync

- **Đà Nẵng Discovery (`/destinations/da-nang`):** Top `92px` `isTransparent: true`, cuộn `> 55px` chuyển Ivory Glass `74px` mượt, đổi `VI → KO` giữa trang giữ nguyên `scrollY` (`160 → 160`, **`drift: 0px`**), `localStorage.superez_language = "ko"`, `superez.marketCurrency.v1 = null` (auto-sync `KRW`).
- **Phú Quốc Discovery (`/destinations/phu-quoc`):** Top `92px` Transparent → Scrolled `74px` Ivory Glass (`rgba(255, 252, 245, 0.96)`), chữ `VI` chuyển sắc nét sang Navy `#102E40`.
- **Phú Quốc Itinerary (`/destinations/phu-quoc/itinerary`):** Đã sửa override legacy tối màu → khởi đầu Ivory `rgb(255, 252, 245)` + Navy `rgb(16, 46, 64)`.
- **Hà Nội Discovery (`/destinations/ha-noi`):** Top `92px` Transparent, đã sửa tương phản `Thiết kế tour` (Champagne Gold `#F1C888`) và khoảng thở giữa nav trung tâm với `Chuyến đi` (**`gap: 32px`**, `scrollWidth: 1440`).
- **Homepage (`/`):** Khởi đầu Ivory `93px` (do nền trắng + hero bo góc) → Scrolled `75px` Ivory Glass → Deep scroll `isHidden: true` → Cuộn ngược `isHidden: false`.
- **Language Selector V2 Popover:** Chỉ gồm đúng **2 lựa chọn** (`한국어 / ₩ KRW`, `Tiếng Việt / ₫ VND`), `separateCurrencyGroup: false`. Trên `320×568`: `left: 12px, right: 308px, fits: true`.
- **Trang liên quan:** Marketplace (`/marketplace`), Blog (`/destinations/da-nang/blog`), Đà Nẵng Services (`/destinations/da-nang/itinerary`), Consultation (`/consultation`) đều `overflowX: 0`, `outOfHeader: 0`.

---

## 4. Bằng chứng trực quan (lưu ngoài repo)

Thư mục: [WEB-NAV-01-EVIDENCE](file:///C:/Users/DUNG/.gemini/antigravity/brain/a1d1291d-37bc-4ea6-928f-9a26b24ca806/WEB-NAV-01-EVIDENCE)
- `before/`: 22 ảnh trước sửa (`01`..`17`, Homepage, Dropdowns, Language Selector, Search, Account, Marketplace, Đà Nẵng, Phú Quốc, Tablet `768`, Mobile `390` & `320`).
- `after/`: 22+ ảnh sau sửa (`01`..`19`, gồm Hà Nội `11c`, Phú Quốc Itinerary `11d`, Đà Nẵng Mobile Transparent `18` & Drawer `19`, Mobile `390` & `320` KO/VI).
- `video/`: `9700f209442e07f0ba6a9cdac22674db.webm` (chuyển trạng thái Transparent → Hover → Language V2 → Ivory Glass → Smart Hide → Reveal → Homepage Dropdowns & CTA).

---

## 5. Ghi chú trung thực & Giới hạn

- **Không chạm Admin Portal**, không ghi đè các file uncommitted của agent khác trong working tree.
- Nút `Tài khoản` bên trong Mobile Drawer của `DestinationHeader` hiện dùng style pill text-only rõ ràng (`Tài khoản` / `계정`); icon `UserRound` bị ẩn do kế thừa `display: inline-grid` từ stylesheet tài khoản — có thể tinh chỉnh ở lượt polish tiếp nếu Owner muốn.
- **Chưa kiểm thử bằng phiên đăng nhập thật** (chỉ kiểm tra UI guest dialog và logic dropdown menu `account.profile`).
- Chưa commit/push/deploy theo đúng yêu cầu của `WEB-NAV-01`.
