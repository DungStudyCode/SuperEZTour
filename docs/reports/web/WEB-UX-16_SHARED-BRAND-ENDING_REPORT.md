# WEB-UX-16 · Shared Signature Brand Ending — Implementation Report

- **Task ID:** `WEB-UX-16`
- **Owner:** `WEB_AGENT`
- **Status:** `WEB-UX-16_SHARED_BRAND_ENDING_READY_FOR_OWNER_REVIEW`
- **Date:** `2026-12-13`
- **Localhost Demo (10/10 Destination Discovery Routes):**
  - `https://localhost:3443/destinations/da-nang`
  - `https://localhost:3443/destinations/ha-noi`
  - `https://localhost:3443/destinations/sa-pa` · `/ha-long` · `/ninh-binh` · `/hue` · `/nha-trang` · `/da-lat` · `/ho-chi-minh` · `/phu-quoc`

---

## 1. Single Shared Brand Ending Architecture (10/10 Destinations)

Built one unified brand recognition finale shared identically across all 10 Vietnam Destination Discovery pages — replacing the previous `CinematicEndingScene` and removing traditional multi-column Footers (`SharedFooter` / `DestinationFooter`) from all 10 Discovery routes:

- **New Shared Component:**
  - `apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.jsx`
  - `apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.css`
- **Integrated across all 10 Destination Discovery routes:**
  - `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx` (`da-nang` — lazy-loaded after Commerce Gateway & Travel Journal; removed `CinematicEndingScene` and `SharedFooter`)
  - `apps/web/src/features/destinations/components/Hanoi/HanoiExperiencePage.jsx` (`ha-noi` — lazy-loaded; removed `CinematicEndingScene` and `DestinationFooter`)
  - `apps/web/src/features/destinations/DestinationPage.jsx` (all 8 remaining Destination Discovery pages: `sa-pa`, `ha-long`, `ninh-binh`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`)
- **Removed obsolete unused components:**
  - `apps/web/src/features/destinations/components/CinematicEnding/`
  - `apps/web/src/features/destinations/components/DestinationFooter/`
- **Preserved Traditional Shared Footer on non-Discovery routes:**
  - Homepage (`/`) and Da Nang Commerce (`/destinations/da-nang/itinerary`) retain `<SharedFooter />` unchanged.

---

## 2. Visual Identity, Scroll Choreography & Minimal Legal Edge

- **Art Direction:** Premium Brand Identity × Cinematic Logo Reveal on Midnight Navy (`#051122` → `#0B2242`), Champagne Gold (`#D4B478`), and Brand Orange (`#F28B49` / `#E06725`), inheriting `--font-primary` (`Times New Roman` + `Noto Serif KR`).
- **Official Brand Assets (Zero Duplication / Zero Redesign):**
  - Reuses `BRAND_CONFIG.mascot` (`/assets/brand/zizi-mascot.png`) illuminated by a warm studio halo on Midnight Navy (zero "ZIZI" naming anywhere in UI text or `alt` attributes).
  - Monumental `SUPER EZ TOUR` serif wordmark with Brand Orange `EZ` and animated light sweep.
  - Official bilingual slogan:
    - KO: `100% 단독 투어 · 다른 팀과 합류 없이`
    - VI: `Tour riêng 100% · Không ghép đoàn.`
- **Scroll-Driven GSAP ScrollTrigger Choreography (`refreshPriority: -20`, `+=165%` desktop pin, `start: 'top 92%' / end: 'bottom bottom'` on `≤768px`, 100% reversible on reverse scroll, zero autoplay):**
  - `00–20%`: Midnight Navy depth aura & converging Champagne Gold light rays.
  - `20–40%`: Sculptural wireframe globe & 3 animated Champagne Gold / Brand Orange orbital rings (`stroke-dashoffset`).
  - `40–60%`: Official Super EZ Tour Mascot reveal (circular mask, studio halo bloom, controlled scale).
  - `60–80%`: `SUPER EZ TOUR` monumental typography `clip-path` masking reveal.
  - `80–90%`: Luminous sheen sweep across Brand Orange `EZ` + official slogan & single-line legal bar reveal.
  - `90–100%`: Stable brand recognition hold with subtle mascot float, orbital breath, and offscreen-paused 2D Canvas starlight dust (`IntersectionObserver` + `prefers-reduced-motion` cleanup).
- **Minimal Single-Line Legal & Contact Edge Bar:**
  - Displays copyright, official contact (`Hotline 1900 8899` · `booking@supereztour.com` via `BRAND_CONFIG.contact` / `companyInfo.contact`), verified business legal fields (only when `companyInfo.legal.isVerified`), and accessible in-place dialogs for `Chính sách bảo mật` / `개인정보처리방침` and `Điều khoản sử dụng` / `이용약관` (Escape / backdrop close + focus restoration).

---

## 3. Verification Summary

- **10/10 Destination Discovery Routes Verified in Live Chrome (`https://localhost:3443/destinations/*`):**
  - All 10 routes (`ha-noi`, `sa-pa`, `ha-long`, `ninh-binh`, `da-nang`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`) render `[data-brand-ending="shared-signature"]`, `mascotLoaded: true`, `hasTraditionalFooter: false`, `mentionsZizi: false`, `hasLegalBar: true`, `overflowX: 0`.
- **Preserved Shared Footer Verified:** `/` and `/destinations/da-nang/itinerary` both retain `.luxury-editorial-footer`.
- **Scroll Phases & Reverse Scroll Verified (`1440×900`):**
  - `5%` (`globe: 0, mascot: 0, wordmark: 0`) → `32%` (`globe: 0.94`) → `52%` (`mascot: 0.96`) → `72%` (`wordmark: 0.97`) → `95%` (`settled: true`, all `1.0`).
  - Reverse scroll (`95% → 10% → 95%`) restores `0 → 1` cleanly; Policy dialog opens & closes with Escape.
- **6 Viewports Verified (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** `settled: true`, `overflowX: 0`, `wordmarkClipped: false`, `Times New Roman` + `Noto Serif KR` computed font, full KO/VI legibility.
- **Unit Tests (`7/7 PASS`) & Production Build (`@superez/web` `vite build` PASS).** Temporary scratch screenshots cleaned up per Artifact Retention Policy. Production untouched.
