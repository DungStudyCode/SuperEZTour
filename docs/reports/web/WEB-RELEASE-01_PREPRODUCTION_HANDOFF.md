# WEB-RELEASE-01 — PRE-PRODUCTION AUDIT & HANDOFF

- **Task:** `WEB-RELEASE-01 — RESUME FULL AUDIT & COMPLETE HANDOFF`
- **From / To:** `WEB_AGENT` → `ADMIN_AGENT` (cc: `WEB_LEAD`, Product Owner)
- **Thời gian hoàn thành kiểm thử:** `2026-12-21T22:34:00+07:00`
- **Branch / HEAD:** `main` · `2f9b9b197c008e4a426a57cee72270b82e9f8bda` (đồng bộ `origin/main`)
- **Trạng thái source bàn giao:** **`WEB_RELEASE_READY_FOR_ADMIN_DEPLOY`**
- **Trạng thái xuất bản nội dung Blog:** **`SEPARATED_DRAFT_ONLY`** (không tự import/publish lên Production)
- **Quyết định phát hành trong lượt này:** Không commit, không push, không deploy (tuân thủ yêu cầu bàn giao để `ADMIN_AGENT` commit/push).

---

## 1. Phân loại toàn bộ 91 mục chưa commit trong working tree

### 1.1. Danh sách **43 file PHẢI COMMIT & PHÁT HÀNH** (trong release-input allowlist)

Gồm **41 modified** + **2 untracked** (`HeroCanvas2DStage.jsx`, `SignaturePhotoCanvas2D.jsx` — cả hai đều được `lazyWithRetry` import trực tiếp bởi `HeroBanner.jsx:24` và `SignatureJourneys.jsx:26`; **bắt buộc commit cùng** để không vỡ build).

| Nhóm thay đổi | Số file | Nội dung chính |
|---|---:|---|
| Universal Renderer / Canvas 2D failover (`WEB-PERF-06..11`) | 29 | `HeroBanner/*`, `SignatureJourneys/*`, `AirplanePortalScene.jsx`, `SignatureCulinaryJourney.*`, `DaNangDestinationFilm.*`, `HanoiAwakeningHero/*`, `HanoiSeasons3D/*`, `SignatureIconicAttractions.jsx`, `ItineraryStickyTimeline.jsx`, `NatureLandscapes/*`, `TimeTransformationScene.jsx`, `DestinationNavigation/*`, `PremiumServices.css`, `ProductCollection.*`, `performanceGovernance.test.js` (`GOV-09..12`) |
| Ngôn ngữ / Header / Search / Locale sync | 4 | `DestinationHeader.jsx` (dùng `LanguageSelector` đã commit sẵn trong `HEAD`), `DestinationSearchModal.jsx` (`siteMedia`), `SavedPrivateTours.jsx` (truyền `locale`), `FloatingActions.*` (mobile mascot bubble `EF-04`) |
| Chuẩn hóa định dạng giờ 24h (`TIME-24`) | 2 | `ha-noi.config.js`, `vietnamDestinations.js` |
| API cleanup type import không dùng | 1 | `apps/api/src/modules/customer/routes.ts` (gỡ import type `FastifyReply` thừa) |
| Test script & devDependencies kiểm thử UI | 3 | `apps/web/package.json`, `package.json`, `package-lock.json` (`eslint`, `stylelint`, `@playwright/test`, `@axe-core/playwright`) |
| **Tổng release-input** | **43** | Đã kiểm thử đầy đủ (build, test, lint, preview) |

### 1.2. Danh sách **48 mục LOẠI KHỎI RELEASE BINARY / CẦN ĐỒNG BỘ RIÊNG**

| Nhóm | Số mục | Phân loại | Ghi chú |
|---|---:|---|---|
| Báo cáo task & governance docs (`docs/**`, `AGENTS.md`, `.agents/*.md`, `.gitignore`) | 37 | `DOCS_ONLY` — **không đưa vào Docker/Web bundle** | Commit riêng theo quản trị tài liệu nếu Owner/`ADMIN_AGENT` duyệt; tránh ghi đè sửa đổi cục bộ của `ADMIN_AGENT` |
| Cấu hình lint & UI validation (`eslint.config.js`, `stylelint.config.js`, `scripts/validation/ui.{config,spec}.mjs`) | 4 | `DEV_TOOLING` — không ảnh hưởng runtime | Có thể commit cùng `package.json` nếu muốn giữ `npm run ui:check` |
| Script & plugin AI dùng chung (`.agents/plugins/`, `.agents/skills/`, `scripts/local/bootstrap-ai-tooling.ps1`, `scripts/local/install-design-skills.mjs`) | 4 | `SHARED_AI_TOOLING` | Ngoài phạm vi runtime |
| Thư mục cấu hình local IDE/agent (`.codex/`, `.playwright/`, `.serena/`, `.vscode/`) | 4 | `EXCLUDE_FROM_RELEASE` | Giữ local, không commit vào release branch |
| Ghi chú dữ liệu `.local/data-unification-g1-*` | *(ignored)* | `ADMIN_AGENT_OWNED` | **Tuyệt đối không chạm** |

---

## 2. Thay đổi so với Production hiện tại

- **Production đang chạy (`https://superez.site`):** commit **`2f9b9b1`** (sạch từ detached worktree, đã deploy ở lượt trước theo chỉ thị trực tiếp của Owner):
  - API: `20261221-220124-2f9b9b1-8d2c3eff`
  - Web: `20261221-220151-2f9b9b1-6d22580f`
  - Admin: `20261221-220226-2f9b9b1-42621237`
  - Nginx: `/api/v1/(leads|catalog|blog)(/|$)` đã mở (`HTTP 200`).
  - DB: `49` migrations (`049_stay_inquiry_snapshot.sql`), `10` categories, `27` published products, `superez_blog` sẵn sàng (`0` categories, `0` articles).
- **Delta khi commit & deploy 43 file trên:** bổ sung Universal Renderer failover (`WebGL` → `Canvas 2D` không biến mất hiệu ứng), `LanguageSelector` thống nhất trên `DestinationHeader`, bong bóng mascot mobile (`FloatingActions`), `siteMedia` cho `DestinationSearchModal`, `locale` cho `SavedPrivateTours`, chuẩn hóa giờ 24h (`TIME-24`), `GOV-09..12`, và gỡ import type thừa trong `apps/api/src/modules/customer/routes.ts`. **Không có thay đổi DB schema hoặc migration mới.**

---

## 3. Kết quả kiểm thử từng module & build (trên working tree gồm cả 43 file)

| Hạng mục | Lệnh / Phương pháp | Kết quả |
|---|---|---|
| **Web Unit + Commerce + Phu Quoc + Governance** | `node --test` toàn bộ 29 file `apps/web/src/**/*.test.js` | **PASS `197/197`** (`0` fail, `904ms`) |
| — Trong đó `performanceFoundation` & `performanceGovernance` (`GOV-01..12`) | `npm run test:perf --workspace @superez/web` | **PASS `38/38`** |
| — Trong đó Phu Quoc Blog (`PQ-BLOG-01..03`) | `blogPhuQuoc.test.js` | **PASS `3/3`** |
| — Trong đó Product Card V2.1 & Marketplace | `productCardModel.test.js`, `marketplace.test.js` | **PASS `15/15`** |
| **API Unit + Blog Sanitizer** | `npm test --workspace @superez/api` | **PASS `71/71`** (`2.53s`) |
| **Admin Unit** | `npm test --workspace @superez/admin` | **PASS `34/34`** (`0.40s`) |
| **ESLint (29 file JS/JSX đã sửa/untracked)** | `npx eslint --quiet` | **PASS `0` lỗi** |
| **TypeScript Typecheck** | `tsc --noEmit` (`api` & `admin`) | **PASS** (`API_TSC=0`, `ADMIN_TSC=0`) |
| **Web Dual Production Build** | `VITE_MARKETPLACE_ENABLED=true` & `false` | **PASS** (`12.91s` / `11.40s`, exit `0`; `dist` hiện để ở `true`) |
| **Isolated Postgres 17 Blog Import** | Ephemeral `postgres:17-bookworm` + `migrate()` + `importBlogPackage()` | **PASS** (`da-nang` 24 + `phu-quoc` 24 x2 idempotent) |
| **Tổng cộng automated tests** | Web + API + Admin | **PASS `302/302`** |

### 3.1. Kết quả kiểm tra Production Preview bằng Headless Chrome (`apps/web/dist`, `VITE_MARKETPLACE_ENABLED=true`)

| Viewport | Route | `hScroll` | `imgs` | `broken` | Renderer / Ghi chú | Console/Page Errors |
|---|---|---:|---:|---:|---|---|
| 1440×900 | `/` (Home) | `0` | 18 | `0` | OK | `0` |
| 1440×900 | `/destinations/da-nang` | `0` | 7 | `0` | OK | `0` |
| 1440×900 | `/destinations/ha-noi` | `0` | 9 | `0` | OK | `0` |
| 1440×900 | `/destinations/phu-quoc` | `0` | 10 | `0` | `canvas2d` | `0` |
| 1440×900 | `/destinations/phu-quoc#three-islands` | `0` | 31 | `0` | `canvas2d`, `css-gpu` | `0` |
| 1440×900 | `/destinations/phu-quoc#south-island` | `0` | 77 | `0` | `canvas2d`, `css-gpu` | `0` |
| 1440×900 | `/destinations/phu-quoc#east-island` | `0` | 30 | `0` | OK (`hdrBottom: 76`) | `0` |
| 1440×900 | `/destinations/phu-quoc/itinerary` | `0` | 10 | `0` | OK (`hdrBottom: 76`) | `0` |
| 1440×900 | `/destinations/da-nang/itinerary` | `0` | 11 | `0` | OK (`hdrBottom: 76`) | `0` |
| 1440×900 | `/destinations/phu-quoc/blog` | `0` | 3 | `0` | OK (`hdrBottom: 76`) | `0` |
| 1440×900 | `/destinations/da-nang/blog` | `0` | 3 | `0` | OK | `0` |
| 1440×900 | `/marketplace` | `0` | 3 | `0` | OK (API offline trong preview) | `0` |
| 1440×900 | `/my-trip` | `0` | 2 | `0` | OK | `0` |
| 390×844 | `/`, `/destinations/phu-quoc`, `/itinerary`, `/blog`, `/marketplace`, `/my-trip` | `0` | 2–18 | `0` | OK (`hdrBottom: 64`) | `0` |

> **Lưu ý kiểm thử trung thực:** `vite preview` chạy không có backend API proxy, nên dữ liệu catalog/blog động, luồng gửi lead thực tế, tài khoản Admin đã đăng nhập và thiết bị vật lý iOS/Android được ghi nhận là **`NOT TESTED` trong lượt preview cục bộ này** (các unit/contract test cho Card, Consultation, Currency, My Trip, Blog đều `PASS`, và live Production `2f9b9b1` đã trả `200` trên 14/14 routes & APIs). Route `/destinations/phu-quoc/services` không phải route chuẩn — route chuẩn là `/destinations/phu-quoc/itinerary`.

---

## 4. Blog Phú Quốc (`apps/api/data/blog/phu-quoc-articles.json`)

- **Kiểm tra nội dung & schema:** **PASS `100%`**
  - `schemaVersion: 1`, `preserveExistingCategories: true`
  - **6 chuyên mục:** `guide`, `places`, `islands`, `entertainment`, `food`, `stay` (khi import sau Đà Nẵng giữ nguyên `sort_order 1..8` của Đà Nẵng và thêm `islands` = 12, `entertainment` = 13).
  - **24 bài viết** (`slug` duy nhất, `destinationSlugs` gồm `phu-quoc`), **24 cover độc nhất**, **82 tham chiếu ảnh nội dung** (`106/106` key resolve từ `phu-quoc.media.js`, `0` cross-city fallback).
  - Độ dài nội dung: VI `450–909` từ (`3–5` phút đọc), KO `637–1507` ký tự (`2–4` phút đọc).
  - `0` rò rỉ nội dung Đà Nẵng, `0` giá cứng bịa đặt, **`24/24` ở trạng thái `DRAFT`, `publishedAt: null`**.
  - Kiểm tra qua `apps/api/src/modules/blog/sanitizer.ts` theo đúng mapping của `importer.ts`: **`issues: []`**.
- **Kết quả import thực tế trên PostgreSQL 17 cô lập:**
  - `da-nang-articles.json`: `8` categories upserted, `24` inserted, `0` updated.
  - `phu-quoc-articles.json` lần 1: `6` categories upserted, `24` inserted, `0` updated.
  - `phu-quoc-articles.json` lần 2 (idempotency): `6` categories upserted, **`0` inserted, `24` updated**.
  - Tổng trong DB cô lập: **`10` categories, `48` articles (`48 DRAFT`, `0 PUBLISHED`), `96` translations (KO/VI)**.
- **Hướng dẫn import & publish cho `ADMIN_AGENT` (chỉ chạy khi được Owner duyệt):**
  1. Backup DB Production trước (mẫu: `/opt/superez/backups/release-2f9b9b1-20261221T150008Z`).
  2. Chạy `importBlogPackage(pool, json, actorId)` (file `dist/modules/blog/importer.js` trong image API mới nhất) với `da-nang-articles.json` và/hoặc `phu-quoc-articles.json` qua `MIGRATION_DATABASE_URL` hoặc role có quyền ghi `superez_blog`. Lưu ý `apps/api/Dockerfile` chưa COPY thư mục `apps/api/data/blog/`, nên stream file JSON qua stdin hoặc mount read-only khi chạy lệnh CLI import.
  3. **Không tự publish:** giữ `DRAFT` để Product Owner kiểm tra trong Admin Blog CMS (`/admin/blog`) trước khi xuất bản từng bài hoặc theo đợt.

---

## 5. Media & Dọn dẹp

- **Phú Quốc static assets (`apps/web/public/assets/destinations/phu-quoc/`):** `401` files, **`66.69 MB`**, phẳng WebP, **`0` file chưa commit**.
- **Đà Nẵng static assets (`apps/web/public/assets/destinations/da-nang/`):** `118` files, **`32.31 MB`**.
- **Delta asset so với bản trước (`a84767a..HEAD`):** `376` file đã commit và push sẵn trên `origin/main` (`2f9b9b1`).
- **Dọn dẹp đã thực hiện:** đã xóa `debug.log` (crashpad error log 264 bytes) và 2 file phiên `.playwright-cli/` cũ (`console-2026-12-21T13-26-32-577Z.log`, `page-2026-12-21T13-26-33-568Z.yml`). Không có file `.md` trùng tên trong `docs/reports/`. Không chạm `.local/data-unification-g1-*` hoặc các thay đổi của `ADMIN_AGENT`.

---

## 6. Dependency cần `ADMIN_AGENT` xử lý khi commit/phát hành

1. **Commit đúng 43 file release-input** ở Mục 7 (gồm cả 2 untracked `HeroCanvas2DStage.jsx` & `SignaturePhotoCanvas2D.jsx`); **không** `git add -A` để tránh cuốn 48 mục tài liệu/IDE local.
2. Chạy `scripts/deployment/deploy.ps1 -Target All` (sau khi commit sạch hoặc qua detached worktree). **Không cần chạy migration DB** (`049` đã áp dụng).
3. Giữ nguyên Nginx `/etc/nginx/snippets/superez-customer-api.conf` đã mở `/api/v1/(leads|catalog|blog)(/|$)`.
4. Nếu Product Owner yêu cầu đưa 24 bài Phú Quốc (hoặc 24 bài Đà Nẵng) lên Admin CMS, chạy import ở chế độ `DRAFT` (xem Mục 4) — chỉ publish khi có duyệt nội dung từ Owner.
5. **Lỗi đã ghi nhận / còn tồn tại (không P0/P1):**
   - Hash `#west-coast` / `#north-island` không phải hash trực tiếp mở world (redirect an toàn về `/destinations/phu-quoc`, không lỗi JS/ảnh).
   - Vite build cảnh báo chunk `vendor-three` > 500 kB (`518.56 kB`, gzip `129.14 kB`) và dynamic/static import `my-trip/store.js` — không chặn build hoặc runtime.
   - `apps/api/Dockerfile` không copy `apps/api/data/blog/` vào image (dễ mount/stream khi import, không ảnh hưởng API runtime).

---

## 7. SHA-256 Manifest của 43 file release-input đã kiểm thử

```text
a2c016090fafca46d2740e3119605168761e5892c36614206a50fac0b202a9f5  apps/api/src/modules/customer/routes.ts
ac8cc4968a915635b1181410cb99455a31ff9c5fcca6db0a9ac1f3af8f59c987  apps/web/package.json
2e55f3043849b5db2361f3215f23aec23aa599f432770b4fc5548b37170dc25d  apps/web/src/components/common/DestinationSearch/DestinationSearchModal.jsx
2bee3f23c2d1a4efdf3b860f781179fad03a5e3baa9dd84ab0bd3c4c15aa4c41  apps/web/src/components/layout/FloatingActions/FloatingActions.css
efe7cd0ef331b356f563d33065d662a17e5c603512092cd7cf41f41331b00b79  apps/web/src/components/layout/FloatingActions/FloatingActions.jsx
581190c4f4a1342ab6fe7846922a052d9d3d9d78a00329d0f69d551ca8f98cae  apps/web/src/core/performance/performanceGovernance.test.js
b2c771542dc153c26e1ceb6b319dcf8f0544b008956c2dca21838c9afd76f52f  apps/web/src/data/vietnamDestinations.js
cfd6ef517a0798fe384dd2a1415ed92fa803a9a13b6c45b9ae6f044576065215  apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx
f4ed84993f871127635af0fee2ca84434b7fe4fb3e8e0c40c453f49e34d69bde  apps/web/src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.css
0bb9675da03f829e2ca2457a7b8d683f49fe2128acd726bf29e8afcc50175139  apps/web/src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.jsx
c7b0ccf0cf54538cdedb56495f5dcc792e67ee3e68ce1e31327c4a81e048dbe8  apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.css
6541bb21d5352ec6bf246cfe01d1e1477ef136126982aeac22523557e4d0e991  apps/web/src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.jsx
ceb0a6ae77d75f8a25aa5d15d2c847dca24ece9735d8b91eaf0435411ecaae2b  apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx
828cd9ee5742319a47a7ae98ea971e516e7fa7746c218c4658097fd147f3faec  apps/web/src/features/destinations/components/Hanoi/HanoiAwakeningHero/buildHanoiHeroTimeline.js
391bfa402a5148316f6eecdc5c2e749f8b88507717197f994b065b21eeba0b74  apps/web/src/features/destinations/components/Hanoi/HanoiSeasons3D/buildSeasonsTimeline.js
11c7060a12259cf4a76cada195fe6a5075fe6ecb00626a028853421bec6bf6bb  apps/web/src/features/destinations/components/Hanoi/HanoiSeasons3D/HanoiSeasons3D.css
5ac55cee77668b72499d50fcf33c2cc9a96f32cd7d0b01326649b2c97f616922  apps/web/src/features/destinations/components/IconicAttractions/SignatureIconicAttractions.jsx
0d9db56d402b636677628fc7068ce8b5e35154d21a5afb4089cff26d31433f05  apps/web/src/features/destinations/components/ItinerarySticky/ItineraryStickyTimeline.jsx
83ffbcc0549bff8ee88efc1146fcb49d68c7e448441785371e5b4651ed3f8f71  apps/web/src/features/destinations/components/NatureLandscapes/CinematicNavigationDock.css
4e096272e04347a7dd37ba061379556f54d3a595a9d460a57ff88d1458ecbe2b  apps/web/src/features/destinations/components/NatureLandscapes/CinematicNavigationDock.jsx
360caf8aa22246dcf0ad9bf4a30ff7a9e0bb2e2f7b965fc45f929beb9cde29b2  apps/web/src/features/destinations/components/NatureLandscapes/NatureElementEffects.jsx
249f58406afd0f4174ee06586606910c055bdfeb3b562838a4a749be3a1eeaf6  apps/web/src/features/destinations/components/NatureLandscapes/NatureElementsStage.jsx
00ee0edda5c521497bbdbf3e09ea9618449f6e2ee66f6d1945967b76d178ba4f  apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx
af418a94d24cc0d32d49ebc396e796bc71ab7ae12f94d38515ca8e0dc89bf37e  apps/web/src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx
8b94057bcf9fbcdacbd82defb1247f104a35ae7bb383dae4e68b9babdcf17eb2  apps/web/src/features/destinations/components/TimeTransformation/TimeTransformationScene.jsx
f12ea3b27d08869037e4187442131ae0aa84721d4f9310dd73dcee7978845518  apps/web/src/features/destinations/components/TripBuilderMorph/SavedPrivateTours.jsx
b4a26ac3c0fa96b0c61794d970d724711c2cadc29fed6615c0d0d135330c5d2b  apps/web/src/features/destinations/data/ha-noi.config.js
433e67b92c937e133e731a2cf15ad494a40c5b720e33771ad904b214b01716cc  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.css
0645ce9fe8e81a589c579c32d66bda6d50ae75291cef84c1e774d9335846149f  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.jsx
79478230a07c683426a507c43dd5702b3d968fc39e6f3695e9c5599d3e7b9e2e  apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.css
fe9177525f172dfeed5571c02e4c89f513b4afe2c56338f3173d4c1e23c1a9ed  apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx
61c1786265fba9e0326f979320c8237a01bb2d4e7761c37b94942184590f5bec  apps/web/src/pages/Home/sections/HeroBanner/HeroCanvas2DStage.jsx
a9cb2bc8a43986bd73b88fb7b9fbe21f5a1e479462018ba5fe8b7dce4feb7d16  apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx
cd95386da650dfd342f697bf18ac176bb3f385423cb7b7e2d861fc0be52b746c  apps/web/src/pages/Home/sections/HeroBanner/useMagnetic.js
cf1d0185ad0528e25eb5089e6fc1331049db61f04a3a68c290f973509db41d7f  apps/web/src/pages/Home/sections/PremiumServices/PremiumServices.css
28f0a5bed84e276c1e9fe5e8a8598c0118430228ebc32c13d4bbba864aab5dd8  apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.css
9bc7230a4e397ef8a5956940cc23593624fde0b4d2c9980a8aec762d45e9cfb3  apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.jsx
5920bf8e26de6aa75c323ce6018630429e9e0e4bd1d3fb00ff6c9dfda1d6c39b  apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.css
8714af030df7d9bd1b60047306f35357683ff944c1cc383b714d6a8baf2e1e88  apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx
1390aea71a275ae485163d3e9f6010f9ced4313e8f951536be57eb46855c1b44  apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoCanvas2D.jsx
b6d39659b98a3561e325b590cb02380d0114f022966c9f8cd172b9c3040fcdeb  apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx
08e79f015c2227f0e906d5cb91bd010997699030e23a91f5fcbf58625e6a6253  package.json
fe134d3067331786889b80adabf3e7de4492aa5a2549156a2e7211064fab745e  package-lock.json
```
