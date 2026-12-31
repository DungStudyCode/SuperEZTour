# WEB-HOME-02 — Cinematic Hero & Navbar Integration (PA2 V2)

**Trạng thái:** `WEB_HOME_02_READY_FOR_OWNER_REVIEW`  
**Môi trường kiểm chứng:** `https://localhost:3443/` (`VITE_MARKETPLACE_ENABLED=true`)  
**Git / Deploy:** **CHƯA commit, CHƯA push `main`, CHƯA deploy Production** (chờ Product Owner nghiệm thu trên localhost).  
**Tham chiếu:** `SuperEZ-Navbar-PA2-V2.html`.

---

## 1. Tóm tắt triển khai

| Thành phần | File | Thay đổi chính |
|---|---|---|
| Full-bleed Hero (11 slide) | [HeroBanner.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx) · [HeroBanner.css](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.css) | Bỏ carousel bo góc và preview trái/phải; mở rộng full-bleed `100vw`, `92svh` (`min 620px`, `max 980px`), Mobile `88svh` tối ưu dọc + safe-area. `EffectFade` crossfade + camera zoom nhẹ + GSAP line-masking reveal. Auto-slide `5500ms` (không dừng khi hover), hỗ trợ click, swipe, keyboard và nút **Tạm dừng / Tiếp tục**. |
| Slide 01 Brand Panorama | `HeroBanner.jsx` | Thay mockup trắng bằng ảnh hoàng hôn thật `/assets/destinations/phu-quoc/phu-quoc-north-ganh-dau-sunset-real.webp`, nhấn mạnh **`Super EZ Tour`** và slogan **`Tour riêng 100% · Không ghép đoàn.`** (`100% 프라이빗 투어 · 단체 합류 없이.`). |
| 10 Slide Điểm đến | `HeroBanner.jsx` | Bảo toàn đầy đủ 10 điểm đến (`Đà Nẵng`, `Hà Nội`, `Hạ Long`, `Sa Pa`, `Ninh Bình`, `Huế`, `Nha Trang`, `Đà Lạt`, `TP. Hồ Chí Minh`, `Phú Quốc`), toàn bộ ảnh `1920×1080` WebP, copy KO/VI đầy đủ, CTA text link gạch chân Champagne Gold + `ArrowUpRight`, `object-position` riêng cho Desktop & Mobile. |
| Signature Hero Nav | `HeroBanner.jsx` / `.css` | Bỏ hoàn toàn hàng pill xám bên dưới. Tích hợp bên trong Hero: trái (`↓ Cuộn để khám phá`), giữa (**timeline 11 đoạn Champagne Gold** đồng bộ auto-slide + nút mở **bộ chọn nhanh 11 điểm đến**), phải (`01 / 11`, `Pause/Play`, `Prev/Next`, cách nút Chat/Mascot nổi `33px` sạch ở `1440px`). |
| Transparent Navbar (1 chiều cao) | [Header.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/Header/Header.jsx) · [Header.css](file:///d:/workplace/SuperEZTour/apps/web/src/components/layout/Header/Header.css) | `.site-header-wrapper.is-hero-overlay { height: 0 }` đưa Hero lên sát `top: 0` dưới Navbar trong suốt (`rgba(0,0,0,0)`, chữ trắng ngà, `EZ` & CTA Champagne Gold). Khóa **1 chiều cao cố định `76px` Desktop (`77px` gồm `1px` border) · `72px` Tablet · `64px` Mobile**. Cuộn `> 55px` chuyển Ivory Glass `rgba(255,252,245,0.94)` + `blur(18px)`; mở dropdown chuyển nền Ivory đặc để không bị Hero che. |

---

## 2. Kết quả kiểm thử

| Hạng mục | Kết quả |
|---|---|
| `npx eslint` (`Header.jsx`, `HeroBanner.jsx`) | **PASS** (`ESLINT=0`) |
| `npm test` (`@superez/web`) | **PASS** (`46/46`) |
| `npm run test:perf` (GOV-01..12 + media) | **PASS** (`42/42`) |
| Dual-flag build (`false` / `true`) | **PASS** (`HomeRoute` giảm `130.44 kB → 122.20 kB`, build final `5.99s`) |
| Kiểm tra **11/11 slide** (`naturalWidth >= 1000`, `complete=true`) | **PASS** (`slides=11, badImg=0`) |
| Ma trận **10 viewport × KO/VI = 20 lượt** (`1920×1080` → `320×568`) | **PASS** (`badOv=0`) |
| Navbar States (`top` → `scrolled` → `hidden` → `revealed`) | **PASS** (`77px rgba(0,0,0,0)` → `77px rgba(255,252,245,0.9)` → `hidden: true` → `revealed: true`) |
| Khoảng cách nút `Next` và Chat nổi (`1440×900`) | **PASS** (`nextRight: 1316`, `chatLeft: 1349`, khe hở `33px`) |

---

## 3. Bằng chứng trực quan (ngoài repo)

Thư mục: [WEB-HOME-02-EVIDENCE](file:///C:/Users/DUNG/.gemini/antigravity/brain/a1d1291d-37bc-4ea6-928f-9a26b24ca806/WEB-HOME-02-EVIDENCE)
- `before/`: `home-before-1440-vi.png`, `home-before-390-vi.png`
- `slides-desktop/`: `slide-01..11-desktop-vi.png` (đủ 11/11 slide)
- `slides-mobile/`: `slide-01..11-mobile-390-vi.png` (đủ 11/11 slide)
- `states/`: `final-1440-slide01-vi.png`, `final-1440-slide06-vi.png`, `final-320-slide06-ko.png`, `picker-open-1440-vi.png`, `home-scrolled-ivory-1440.png`, `hero-dropdown-open-1440.png`, `home-1920-vi.png`, `home-768-vi.png`, `home-320-ko.png`
- `video/`: `0c039fab594c913a5611dfc8eeb4041f.webm`

---

## 4. Ghi chú trung thực & Dọn dẹp

- **0 file tạm / screenshot / script** trong repo (toàn bộ để ở `brain/.../WEB-HOME-02-EVIDENCE/` và `scratch/`).
- Có `1` console error `HTTP 422` khi load trang từ một request API nền có sẵn (không xuất phát từ Hero/Navbar).
- Chưa commit, push `main` hoặc deploy Production — chờ Product Owner nghiệm thu trên **`https://localhost:3443/`**.
