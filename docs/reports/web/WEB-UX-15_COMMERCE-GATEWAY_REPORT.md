# WEB-UX-15 · Discovery to Commerce Gateway — Implementation Report

- **Task ID:** `WEB-UX-15`
- **Owner:** `WEB_AGENT`
- **Status:** `WEB-UX-15_COMMERCE_GATEWAY_READY_FOR_OWNER_REVIEW`
- **Date:** `2026-12-13`
- **Localhost Demo:**
  - Discovery + Commerce Gateway: `https://localhost:3443/destinations/da-nang` (immediately after Screen 06 `#culinary`, before Screen 07 `#final-cta`)
  - Destination Commerce Page: `https://localhost:3443/destinations/da-nang/itinerary`

---

## 1. Navbar & Navigation Terminology Update (KO/VI)

Updated navigation labels for the Da Nang Commerce route while strictly preserving the `/destinations/da-nang/itinerary` route, API contracts, deep links, and tour-itinerary schedule copy (`Lịch trình đề xuất` / `#itinerary`):

- **VI:** `Lịch trình` → **`Khám phá dịch vụ`**
- **KO:** `추천 일정` → **`여행 상품 둘러보기`**
- **Updated files:**
  - `apps/web/src/features/destinations/data/destinationNav.config.js`
  - `apps/web/src/locales/vi.json` & `apps/web/src/locales/ko.json` (`destinationNav.daNang.itinerary`)
  - `apps/web/src/features/destinations/DestinationPage.jsx` (`document.title` for `effectiveMode === 'itinerary'`)
  - `apps/web/src/features/destinations/components/DaNang/DaNangItineraryHero.jsx` (kicker, hero title, quick-nav aria-label; preserved `Lịch trình đề xuất` quick-jump pill for `#itinerary`)
  - `apps/web/src/features/destinations/data/destinationRoutes.test.js` (added explicit KO/VI navbar label assertions)

---

## 2. Shared Catalog & Real Commerce Section Cross-Check

Per Product Owner directive (*"Đối chiếu danh mục với Shared Catalog và các section Commerce hiện tại trước khi triển khai. Chỉ hiển thị nhóm dịch vụ thực sự tồn tại."*), the 6 candidate service groups were audited against `packages/contracts/marketplace.js` (`marketCategories`), `catalogApiAdapter.js`, and `DaNangItineraryPage.jsx`:

| # | Service Group (VI / KO) | Shared Catalog Categories | Verified Target Anchor | Media Registry ID (`da-nang.media.js`) | Status |
|---|---|---|---|---|---|
| 01 | **Tour riêng** / `프라이빗 투어` | `private-tours`, `honeymoon` | `/destinations/da-nang/itinerary#private-packages` | `holiday-family-resort` | Included |
| 02 | **Khách sạn & Resort** / `호텔 & 리조트` | `accommodation` | `/destinations/da-nang/itinerary#accommodation` | `holiday-resort-spa` | Included |
| 03 | **Tour trong ngày** / `데이투어 · 체험` | `daily-tours`, `experiences`, `cruises`, `golf` | `/destinations/da-nang/itinerary#daily-tours` | `heritage-hoi-an-lanterns` | Included |
| 04 | **Vé & Trải nghiệm** / `입장권 · 미식 · 스파` | `attraction-tickets`, `dining`, `spa-wellness` | `/destinations/da-nang/itinerary#vouchers` (`DaNangVouchers` Travel Lifestyle Explorer) | `attraction-golden-bridge-clouds` | Included |
| — | ~~Voucher & Ưu đãi~~ | None in `marketCategories` or `DaNangItineraryPage` (no promo/discount deals section exists) | — | — | **Omitted** (prevents fake deals/duplicate anchors) |
| 05 | **Tiện ích du lịch** / `트래블 에센셜` | `private-transport`, `local-guides` (+ Fast Track / eSIM in `DaNangEssentials`) | `/destinations/da-nang/itinerary#essentials` | `city-han-dragon-bridge` | Included |

---

## 3. Reusable Commerce Gateway Architecture & Design

Created a reusable destination-configurable transition component positioned between Screen 06 (`#culinary`) and Screen 07 (`#final-cta`), keeping the 7-Screen Discovery roadmap intact and preserving anchor `#discovery-itinerary-bridge` for Screen 06's Skip button and header fallback:

- `apps/web/src/features/destinations/components/CommerceGateway/DestinationCommerceGateway.jsx`
- `apps/web/src/features/destinations/components/CommerceGateway/DestinationCommerceGateway.css`
- `apps/web/src/features/destinations/components/CommerceGateway/CommerceGatewayIcons.jsx`
- `apps/web/src/features/destinations/components/CommerceGateway/da-nang.commerce-gateway.js`
- Mounted in `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx` and removed obsolete `DaNangDiscoveryBridge.jsx` / `DaNangDiscoveryBridge.css`.

### Visual & Interaction Highlights
- **Art Direction:** Luxury Travel Editorial (`Deep Navy` × `Champagne Gold` × `Brand Orange`), inheriting global `--font-primary` (`Times New Roman` + `Noto Serif KR`).
- **Editorial Copy:**
  - VI: `Đà Nẵng đang chờ bạn.` / `Chuyến đi của riêng bạn bắt đầu từ đây.`
  - KO: `다낭이 당신을 기다립니다.` / `당신만의 여행이 여기서 시작됩니다.`
- **Asymmetric Magazine Composition:** Row 1 (`7fr` + `5fr` flagship duo) + Row 2 (`4fr` + `4fr` + `4fr` curated trio with subtle editorial cadence), bright full-bleed photos with localized bottom legibility feather only (no full-image dark overlay), zero fake prices/discounts/stats.
- **Custom Signature SVG Icons & Hover Polish:** Bespoke stroke icons per category with hover micro-animations, smooth image expansion, Champagne Gold hairline highlight, desktop hover description reveal (always visible on touch viewports), and animated arrow.
- **Primary Conversion Stage:** Prominent Brand Orange CTA (`Khám phá dịch vụ Đà Nẵng` / `다낭 여행 상품 둘러보기`) → `/destinations/da-nang/itinerary`, paired with slogan `Tour riêng 100% · Không ghép đoàn.` / `100% 프라이빗 투어 · 단체 합류 없음.` directly below. Removed secondary `Thiết kế chuyến đi riêng` CTA from this block.
- **Scroll-Driven Animation:** Scrubbed reversible GSAP ScrollTrigger (`refreshPriority: -10`, `invalidateOnRefresh: true`, `IntersectionObserver` + `ResizeObserver` refresh sync after upstream lazy pin-spacers settle): typography line-masking reveal, staggered card `clip-path` reveals, subtle multi-layer image scroll parallax, and post-grid CTA reveal. Zero long pin, zero wheel lock, zero autoplay, full `prefers-reduced-motion` support.
- **Media Governance (`WEB-ASSET-01`):** 100% reused existing high-resolution WebP assets from `DA_NANG_MEDIA_REGISTRY`; zero duplicated images and zero new image folders.

---

## 4. Verification Summary

- **Unit Tests (`7/7 PASS`):** `node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js apps/web/src/features/destinations/data/destinationRoutes.test.js`
- **Production Build (`PASS`):** `npm --workspace @superez/web run build` (`vite v6.4.6`, 1,923 modules, 10.89s, 0 errors)
- **Live Chrome Verification (`https://localhost:3443/destinations/da-nang`, KO & VI, 6 viewports: `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`):**
  - Navbar renders `Khám phá dịch vụ` (VI) and `여행 상품 둘러보기` (KO) across routes.
  - All 5 service cards render crisp WebP imagery (`naturalWidth > 0`, `0` 404s, `0` pageErrors, `0` `overflowX`), computed font `"Times New Roman", "Noto Serif KR", ...`.
  - Scroll-driven reveal + reverse scroll verified (cards smoothly retract to `0` above trigger and restore cleanly scrolling down).
  - Primary CTA navigates directly to `/destinations/da-nang/itinerary` with updated KO/VI `document.title` and active navbar state.
  - All 5 service group cards navigate cleanly to their real section anchors (`#private-packages`, `#accommodation`, `#daily-tours`, `#vouchers`, `#essentials`), settling accurately under the sticky header (`top: 62px`).
- **Protected Scope Verified:** Screen 01–06, Screen 07 (`#final-cta`), Shared Catalog, Pricing Logic, Booking Mode, My Trip, Backend/API/Database, and Production deployment untouched. Temporary scratch screenshots deleted per Artifact Retention Policy.
