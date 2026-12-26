# System Architecture — Super EZ Tour

## AUTH-05 · Shared API

Hai frontend gọi API cùng origin qua proxy đã xác thực. Fastify kiểm tra địa chỉ proxy, proof và origin chính xác từ cấu hình shared ingress. Digest phiên và state Kakao gắn với origin. Mỗi site đăng nhập riêng, đọc cùng UUID và dữ liệu. Không cấp CORS liên site. URL email và callback theo origin đã xác minh. CUSTOMER_DATABASE_URL phải cùng host, cổng, database và project với DATABASE_URL. Worker chạy trong vòng đời Fastify, dùng hàng đợi PostgreSQL cho gửi thư và thu hồi avatar.

## Customer Account · AUTH-02/03/04 · 2026-12-12

Shared Fastify API quản lý xác thực Customer và phiên opaque trong cùng PostgreSQL. Chọn phương án này để khóa tài khoản, thu hồi phiên và audit cùng transaction, tái sử dụng môi trường PostgreSQL cô lập và guard Admin hiện có. Cấu hình Supabase Auth hosted chưa được xác minh. Cookie Customer riêng, Secure, HttpOnly, SameSite=Lax. Write yêu cầu JSON và Origin chính xác. OAuth callback dùng state một lần và cookie riêng. Liên kết Kakao yêu cầu mật khẩu, xóa qua Kakao yêu cầu đăng nhập lại đúng subject và phiên.

My Trip sử dụng store hiện có, khóa ghi theo tài khoản và kiểm tra revision phía server. Trình duyệt chỉ xóa bản khách khớp snapshot đã được server chấp nhận. CRM ghi liên kết UUID trong transaction tạo Lead. Shared Media lưu ảnh đã xử lý, API kiểm tra phiên Customer hoặc quyền ADMIN trước khi đọc. [Hợp đồng và điều kiện kích hoạt](../reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md).

## 1. Business & Product Positioning

**Super EZ Tour** is a Korean-first inbound private travel platform specializing in 100% tailor-made journeys across Vietnam for South Korean travelers (`market = 'KR'`), with full bilingual runtime support in **Korean (`ko`, primary customer default)** and **Vietnamese (`vi`, internal review & editorial parity)**.

Core architectural principles:
- **Conversion-First Cinematic Storytelling:** Editorial photography, 3D WebGL scenes, MapLibre 3D terrain, and GSAP ScrollTrigger timelines support private tour comprehension and qualified consultation requests.
- **Strict Server Authority:** Fastify (`@superez/api`) owns all validation, canonicalization, authorization, idempotency, and PostgreSQL persistence. The browser never accesses database tables directly.
- **Explicit Production Gates:** Customer PII intake and OpenAPI documentation fail closed in production until legal consent wording, operational contact channels, and Supabase production roles are separately approved.

---

## 2. Enterprise Monorepo Topology (npm Workspaces)

The repository uses native **npm Workspaces** (`node >=24 <25`) with one authoritative root `package-lock.json` and zero external orchestration bloat:

```text
SuperEZTour/
├── apps/
│   ├── web/                # @superez/web — React 18 + Vite 6 customer SPA
│   └── api/                # @superez/api — Fastify 5 + TypeScript + PostgreSQL Lead API
├── packages/
│   └── contracts/          # @superez/contracts — Versioned JSON Schemas & shared domain rules
├── infrastructure/
│   ├── docker/             # Local PostgreSQL 17 dev/test Docker Compose definitions
│   └── nginx/              # Reference Nginx static + /api/v1 reverse-proxy template
├── scripts/
│   ├── deployment/         # Zero-downtime atomic symlink PowerShell deploy & rollback scripts
│   └── validation/         # Automated contract & KO/VI localization parity validators
└── docs/                   # Canonical architecture, feature, operations & ADR documentation
```

`apps/admin` is the independent React/TypeScript/Vite CRM workspace at `/admin/`. The accepted local demo shares Fastify with the customer application. [Current milestone status](../PROJECT_STATUS.md).

### Workspace Dependency Graph

```mermaid
flowchart TD
    WEB["@superez/web\n(React 18 + Vite 6 SPA)"]
    ADMIN["@superez/admin\n(React + TypeScript + Vite CRM)"]
    API["@superez/api\n(Fastify 5 + TypeScript + pg)"]
    CONTRACTS["@superez/contracts\n(Consultation v1 JSON Schemas & Canonical Rules)"]
    PG[("PostgreSQL 17 / Supabase\nPrivate Schema: superez_leads")]

    WEB -->|"Workspace ESM + JSON Schema Import"| CONTRACTS
    ADMIN -->|"Admin V1 JSON Schemas"| CONTRACTS
    ADMIN -.->|"Same-origin /api/v1/admin/"| API
    API -->|"Workspace ESM + JSON Schema Import"| CONTRACTS
    WEB -.->|"Same-Origin POST /api/v1/leads\n(Idempotency-Key)"| API
    API -->|"Parameterized SQL Pool"| PG
```

### Architecture Boundary Rules
1. `@superez/web` **must never** import `@superez/api` code or database drivers.
2. `@superez/api` **must never** import React/DOM components from `@superez/web`.
3. `@superez/contracts` **must remain zero-dependency and environment-agnostic** (pure JSON schemas, canonical ID sets, and pure string/date normalizers).
4. Secrets (`DATABASE_URL`, `MIGRATION_DATABASE_URL`, `LEAD_DIGEST_KEY`) exist exclusively in server-side environment configuration and must never be prefixed with `VITE_`.
5. Admin browser source imports shared contracts and calls Fastify. It shares neither customer UI nor direct database access. Fastify keeps separate Admin auth and Lead Management modules and a dedicated Lead Management pool and role.

### Admin architecture

The Admin app consumes versioned contracts from `packages/contracts/admin/v1`. It has authentication, dashboard, lead and employee modules, a route-backed lead drawer, and an ephemeral disclosure flow. Server-side sessions and scoped queries remain authoritative. Migrations 001–005 provide intake, identity, and Lead Management schema. The production deployment pattern remains a future routing and operational verification task. [Admin runbook](../../apps/admin/README.md) · [Security](../SECURITY.md).

---

## 3. Frontend Architecture (`@superez/web`)

### 3.1 Routing & Code Splitting
- **`/` (`Home`):** Lazy-loaded editorial homepage with 7 curated sections (`HeroBanner`, `DestinationNavigation`, `SignatureJourneys`, `TravelThemes`, `PremiumServices`, `WhyChooseUs`, `TravelReviews`) wrapped by the Home layout (`Header`, `MegaMenu`, `MobileMenu`, `Footer`, `FloatingActions`).
- **`/destinations/:slug` (`DestinationPage`):** Lazy-loaded destination landing coordinator:
  - `ha-noi`: Dynamically loads `HanoiExperiencePage` (10 active editorial & interactive screens).
  - `da-nang`: Dynamically loads `DaNangExperiencePage` (14 immersive scenes, with Three.js `FlyThroughScene` isolated into its own async chunk so `three` is never downloaded on `/` or `/destinations/ha-noi`).
  - Unconfigured Vietnam destinations (`sa-pa`, `ha-long`, `ninh-binh`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`): Renders the localized Coming Soon experience with direct 1:1 consultation CTA.
- **`*` (Fallback):** Safe localized Not-Found / Coming-Soon recovery view.

### 3.2 Three-Lifecycle Coordinator Pattern
`DestinationPage.jsx` enforces strict separation across three React `useEffect` lifecycles:
1. **Route Lifecycle (`[slug]`):** Scrolls to `(0, 0)` only when navigating to a different destination, initializes the singleton `LenisManager` (`src/utils/lenisManager.js`), and cleans up on route exit.
2. **Document & SEO Lifecycle (`[destination, isKorean, slug]`):** Updates `document.title` and `<html lang="ko|vi">` without touching scroll state or WebGL canvases.
3. **Layout-Aware Reflow Lifecycle (`[language, destination]`):** Awaits `document.fonts.ready` followed by a double `requestAnimationFrame` before calling `ScrollTrigger.refresh()`, preserving the user's exact scroll position across `KO ↔ VI` switches.

### 3.3 State Management
- **`LanguageContext`:** Single source of truth for `'ko'` (default) and `'vi'`, persisted to `localStorage['superez_language']`. Global UI strings reside in `src/locales/{ko,vi}.json`; destination-heavy dictionaries load inside their respective destination modules.
- **`ConsultationContext`:** Manages modal/drawer visibility, focus restoration, destination-scoped `quickDrafts` in RAM, and the idempotent submission state machine (`consultationAttempts.js`).
- **`TripBuilderContext`:** Scoped to destination routes; synchronizes attraction selections (`Interactive3DMap`), culinary selections (`HanoiTaste3D` / `CulinaryFilmScene`), itinerary duration, and the 7-step `TripBuilderMorph` customizer.

---

## 4. Backend Architecture (`@superez/api`)

- **Runtime:** Node.js 24 LTS (`>=24 <25`), Fastify 5, strict TypeScript (`erasableSyntaxOnly: true`), `pg` connection pool.
- **Lifecycle Separation:** `src/app.ts` (`buildApp` factory supporting `app.inject` tests and `onClose` pool teardown) is cleanly separated from `src/server.ts` (process listener and idempotent `SIGINT`/`SIGTERM` graceful shutdown).
- **Modules:**
  - `health`: `GET /health/live` (process liveness `200`) and `GET /health/ready` (verifies `superez_leads.leads` & `superez_leads.notification_outbox` existence via `to_regclass`, returning `200` or `503 DATABASE_UNAVAILABLE`).
  - `leads`: `POST /api/v1/leads` with route-scoped `@fastify/rate-limit`, strict AJV validation (`removeAdditional: false`, `coerceTypes: false`), domain canonicalization (`NFC` Unicode, `+8210...` Korean mobile normalization, `Asia/Seoul` calendar validation), HMAC-SHA-256 payload digesting, and atomic 6-table PostgreSQL persistence.
- **Privacy-Safe Observability:** Default Fastify request logging is disabled; custom `onResponse` logs emit only `{ requestId, route, method, status, elapsedMs }`. Error responses strictly conform to `error.schema.json` without stack traces, SQL details, or echoed PII.

## 5. SYSTEM-DATA-AUDIT-01 · Kiến trúc dữ liệu thực tế

**SYSTEM_DATA_ARCHITECTURE_READY_FOR_REVIEW · 2026-12-07 (Asia/Bangkok).** AS-IS dựa trên metadata PostgreSQL trong transaction READ ONLY, inventory container, GET qua Local HTTPS, và source trong repo. Working tree có thể đi trước release. Các trạng thái feature không được xác nhận bằng tên file. TO-BE dưới đây áp dụng MY-TRIP-01 PO01–PO10 và chưa triển khai.

### 5.1 System Architecture và module dependencies · AS-IS

```mermaid
flowchart LR
  Local["Customer + Admin · localhost:3443"] --> Bridge["Local gateway / Protected mTLS bridge"]
  Online["Customer + Admin · superez.site"] --> Apex["Nginx apex /api"]
  Bridge --> Protected["Protected Ingress · exact Origin"]
  Protected --> API["Fastify Shared API"]
  Apex --> API
  API --> DB[("Supabase canonical · catalog / admin / leads")]
  API --> Media[("Shared Media · original / display")]
  API --> Worker["Notification worker"]
  Worker --> DB
  Test["Disposable test API / browser"] --> TestDB[("PostgreSQL + media test riêng")]
```

Local và online dùng một dịch vụ nghiệp vụ, với session độc lập theo origin. Legacy Local PostgreSQL/media còn giữ theo G4; automated tests phải dùng target disposable. ViVu là container khác, ngoài luồng dữ liệu sơ đồ này. [Hạ tầng và G4](DATABASE_ARCHITECTURE.md) · [Local gateway](../../infrastructure/nginx/superez-local-shared-bridge.conf.example) · [Fastify wiring](../../apps/api/src/app.ts)

```mermaid
flowchart TD
 Catalog["Shared Catalog DTO"] --> Home["Customer · Home / Marketplace / PDP"]
 Catalog --> Trip["Trip Builder / SavedPrivateTours"]
 Catalog --> Pricing["Private Tour backend estimator"]
 Pricing --> Home
 Pricing --> Trip
 Trip -. "Cấu hình Tour đơn / draft context" .-> Intake["Consultation v1 · gate riêng"]
 Intake --> CRM["Admin CRM · lead lifecycle"]
 CRM --> Outbox["Outbox → worker → SSE"]
 Auth["Auth / session / CSRF / RBAC"] --> CRM
 Auth --> Editor["Admin Catalog / media / preview"]
 Editor --> Catalog
 Contracts["@superez/contracts"] --> Intake
 Contracts --> Catalog
```

### 5.2 ERD · AS-IS, PK/FK canonical

31 bảng ứng dụng trong ba schema. ERD dùng tên bảng không kèm schema để đọc dễ hơn. Bảng khóa bên dưới ghi đầy đủ cột; view/JSONB không được biểu diễn như FK. Quan hệ sơ đồ nhấn mạnh bảng cha và bảng phụ thuộc; cột nullable hoặc UNIQUE được diễn giải thêm bên dưới.

```mermaid
erDiagram
  employee_security_audit {
    key id PK
    key actor_id FK
    key target_id FK
  }
  employee_sessions {
    key id PK
    key employee_id FK
  }
  employees {
    key id PK
  }
  lead_notes {
    key id PK
    key author_id FK
    key lead_id FK
  }
  lead_security_audit {
    key id PK
    key actor_id FK
    key lead_id FK
  }
  login_challenges {
    key browser_digest PK
  }
  notifications {
    key id PK
    key lead_id FK
    key outbox_id FK
    key recipient_id FK
  }
  accommodation_profiles {
    key product_id PK, FK
  }
  accommodation_rooms {
    key product_id PK, FK
    key id PK
  }
  admin_product_audit {
    key product_id PK, FK
    key revision PK
    key actor_id FK
  }
  categories {
    key id PK
  }
  destinations {
    key id PK
  }
  media_assets {
    key id PK
    key created_by FK
  }
  private_tour_finance {
    key product_id PK, FK
  }
  private_tour_itinerary {
    key product_id PK, FK
  }
  private_tour_pricing {
    key product_id PK, FK
  }
  product_content {
    key id PK
    key product_id FK
  }
  product_destinations {
    key product_id PK, FK
    key destination_id PK, FK
  }
  product_media {
    key id PK
    key asset_id FK
    key product_id FK
  }
  product_placements {
    key product_id PK, FK
    key placement PK
  }
  product_source_review {
    key product_id PK, FK
  }
  product_styles {
    key product_id PK, FK
    key style PK
  }
  products {
    key id PK
    key category_id FK
    key primary_destination_id FK
  }
  related_products {
    key product_id PK, FK
    key related_id PK, FK
  }
  consent_receipts {
    key lead_id PK, FK
  }
  lead_activity {
    key id PK
    key lead_id FK
  }
  lead_idempotency {
    key scope PK
    key attempt_key PK
    key lead_id FK
  }
  lead_private {
    key lead_id PK, FK
  }
  leads {
    key id PK
    key assignee_id FK
    key closed_by FK
  }
  migration_history {
    key name PK
  }
  notification_outbox {
    key id PK
    key lead_id FK
  }
  employees o|--o{ employee_security_audit : actor_id
  employees o|--o{ employee_security_audit : target_id
  employees ||--o{ employee_sessions : employee_id
  employees ||--o{ lead_notes : author_id
  leads ||--o{ lead_notes : lead_id
  employees ||--o{ lead_security_audit : actor_id
  leads ||--o{ lead_security_audit : lead_id
  leads ||--o{ notifications : lead_id
  notification_outbox ||--o{ notifications : outbox_id
  employees ||--o{ notifications : recipient_id
  products ||--o| accommodation_profiles : product_id
  accommodation_profiles ||--o{ accommodation_rooms : product_id
  employees ||--o{ admin_product_audit : actor_id
  products ||--o{ admin_product_audit : product_id
  employees ||--o{ media_assets : created_by
  products ||--o| private_tour_finance : product_id
  products ||--o| private_tour_itinerary : product_id
  products ||--o| private_tour_pricing : product_id
  products ||--o{ product_content : product_id
  destinations ||--o{ product_destinations : destination_id
  products ||--o{ product_destinations : product_id
  media_assets o|--o{ product_media : asset_id
  products ||--o{ product_media : product_id
  products ||--o{ product_placements : product_id
  products ||--o| product_source_review : product_id
  products ||--o{ product_styles : product_id
  categories ||--o{ products : category_id
  destinations ||--o{ products : primary_destination_id
  products ||--o{ related_products : product_id
  products ||--o{ related_products : related_id
  leads ||--o| consent_receipts : lead_id
  leads ||--o{ lead_activity : lead_id
  leads ||--o| lead_idempotency : lead_id
  leads ||--o| lead_private : lead_id
  employees o|--o{ leads : assignee_id
  employees o|--o{ leads : closed_by
  leads ||--o{ notification_outbox : lead_id
```

| Bảng | PK | FK và quy tắc xóa đã quan sát |
|---|---|---|
| `superez_admin.employee_security_audit` | `id` | `actor_id → superez_admin.employees(id)` ON DELETE RESTRICT; `target_id → superez_admin.employees(id)` ON DELETE RESTRICT |
| `superez_admin.employee_sessions` | `id` | `employee_id → superez_admin.employees(id)` ON DELETE RESTRICT |
| `superez_admin.employees` | `id` | Không có |
| `superez_admin.lead_notes` | `id` | `author_id → superez_admin.employees(id)`; `lead_id → superez_leads.leads(id)` |
| `superez_admin.lead_security_audit` | `id` | `actor_id → superez_admin.employees(id)`; `lead_id → superez_leads.leads(id)` |
| `superez_admin.login_challenges` | `browser_digest` | Không có |
| `superez_admin.notifications` | `id` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE; `outbox_id → superez_leads.notification_outbox(id)` ON DELETE CASCADE; `recipient_id → superez_admin.employees(id)` ON DELETE CASCADE |
| `superez_catalog.accommodation_profiles` | `product_id` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.accommodation_rooms` | `product_id, id` | `product_id → superez_catalog.accommodation_profiles(product_id)` |
| `superez_catalog.admin_product_audit` | `product_id, revision` | `actor_id → superez_admin.employees(id)`; `product_id → superez_catalog.products(id)` |
| `superez_catalog.categories` | `id` | Không có |
| `superez_catalog.destinations` | `id` | Không có |
| `superez_catalog.media_assets` | `id` | `created_by → superez_admin.employees(id)` |
| `superez_catalog.private_tour_finance` | `product_id` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.private_tour_itinerary` | `product_id` | `product_id → superez_catalog.products(id)` ON DELETE CASCADE |
| `superez_catalog.private_tour_pricing` | `product_id` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_content` | `id` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_destinations` | `product_id, destination_id` | `destination_id → superez_catalog.destinations(id)`; `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_media` | `id` | `asset_id → superez_catalog.media_assets(id)`; `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_placements` | `product_id, placement` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_source_review` | `product_id` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.product_styles` | `product_id, style` | `product_id → superez_catalog.products(id)` |
| `superez_catalog.products` | `id` | `category_id → superez_catalog.categories(id)`; `primary_destination_id → superez_catalog.destinations(id)` |
| `superez_catalog.related_products` | `product_id, related_id` | `product_id → superez_catalog.products(id)`; `related_id → superez_catalog.products(id)` |
| `superez_leads.consent_receipts` | `lead_id` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE |
| `superez_leads.lead_activity` | `id` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE |
| `superez_leads.lead_idempotency` | `scope, attempt_key` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE |
| `superez_leads.lead_private` | `lead_id` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE |
| `superez_leads.leads` | `id` | `assignee_id → superez_admin.employees(id)`; `closed_by → superez_admin.employees(id)` |
| `superez_leads.migration_history` | `name` | Không có |
| `superez_leads.notification_outbox` | `id` | `lead_id → superez_leads.leads(id)` ON DELETE CASCADE |

Nguồn ERD là catalog runtime `pg_class`, `pg_namespace`, `pg_constraint` với `pg_get_constraintdef` trong READ ONLY; đối chiếu [migration 001](../../apps/api/migrations/001_lead_foundation.sql), [007](../../apps/api/migrations/007_product_catalog.sql), [017](../../apps/api/migrations/017_shared_media.sql) và [026](../../apps/api/migrations/026_accommodation_admin_foundation.sql). Bảng lead_idempotency có UNIQUE lead_id. Khóa ghép phòng là product_id + id. Trường actor/target tùy loại audit, assignee/closed_by và asset_id có thể nullable. Lead destination và lựa chọn dịch vụ trong payload không tự tạo FK sang Catalog. Media trong room JSONB/rich text đi qua validation và projection, không có FK trực tiếp cho từng key.

### 5.3 Catalog và dữ liệu runtime · AS-IS

Tại thời điểm audit, container chạy `superez-api:20261207-hyatt-demo`. Canonical cluster `7709921036448056681` có 27 migration, mới nhất 027, 10 điểm đến, 40 sản phẩm, 28 sản phẩm Published không illustrative và 94 bản ghi media. Media mount RW từ `/opt/superez/media` sang `/var/lib/superez/media`. Hyatt rev49 Published/Closed, 22 Room UUID theo số đếm. Catalog publication và Sales Status là hai trục riêng; Published/Closed không đồng nghĩa đủ điều kiện bán hoặc thêm Trip. Không thấy view `published_closed_accommodation` của migration 028 trong runtime; hành vi projection bổ sung của image đang chạy cần kiểm bằng response tương ứng. GET qua Local HTTPS trả readiness 200, categories 200 (10), products 200 (20 mục trang đầu), auth/me 401 khi không session. Không có mutation hoặc credential/PII trong evidence.

| Catalog ID | Tổng / Published nghiệp vụ | Quan hệ hoặc giới hạn |
|---|---:|---|
| private-tours | 23 / 20 | Itinerary, pricing và finance riêng theo product UUID; finance chỉ phía Admin. |
| accommodation | 2 / 1 | Profile và room JSONB theo FK; reference price không phải selling price. |
| attraction-tickets | 2 / 1 | Product chung; slot/hạng vé chưa chứng minh có estimator riêng. |
| cruises | 1 / 0 | Product chung; chưa có hồ sơ public tại checkpoint. |
| dining | 2 / 1 | Product chung; ưu tiên ẩm thực của Builder là dữ liệu khách, không phải SKU. |
| experiences | 3 / 2 | Product chung; không suy ra availability theo slot. |
| golf | 1 / 0 | Product chung; khác travel style golf của tour. |
| local-guides | 2 / 1 | Product chung; UI preference ngôn ngữ không tạo booking guide. |
| private-transport | 2 / 1 | Product chung; lịch xe/giá theo tuyến chưa được xác nhận bằng API. |
| spa-wellness | 2 / 1 | Product chung; lịch trị liệu không suy ra từ Catalog. |

Mỗi loại dùng products.category_id và primary_destination_id. Điểm đến phụ, travel styles, placement, nội dung, related và media phụ thuộc product. Các public view tách bản projection khỏi bảng ghi. Runtime có `visible_categories`, `product_projection`, `published_products`, `preview_products`, `public_private_tour_pricing`, `published_tour_secondary_destinations`. Giá/listing truyền qua DTO, không dùng metadata Admin làm public stock hoặc price. [Taxonomy](../../apps/api/migrations/007_product_catalog.sql) · [Catalog API](../../apps/api/src/modules/catalog/routes.ts)

### 5.4 Data Flow và UI → Store → API → Service → Database

```mermaid
flowchart LR
 AdminUI["Admin Editor"] --> Guard["Auth / RBAC / CSRF"] --> Draft["Catalog write + revision audit"] --> Core[("Product graph")]
 Draft --> File[("Media metadata + objects")]
 Core --> Projection["Public / protected projection"] --> Web["Customer UI"]
 Core --> Estimate["Tour estimate + pricing revision"] --> Web
 Web --> Browser[("Destination state / saved Tour in browser")]
 Browser -. "Single-tour context · gate" .-> Intake["Consultation validation / idempotency"]
 Intake --> Lead[("Lead + private + consent + activity")]
 Lead --> CRM["CRM scoped by role"]
 CRM --> Outbox[("Notification outbox")]
 Intake --> Outbox
 Outbox --> Worker["Worker / delivery"] --> SSE["SSE invalidate / refetch"] --> CRM
```

| UI | Store hoặc adapter | API → service → dữ liệu | Evidence |
|---|---|---|---|
| Home, Marketplace, PDP | Catalog hook keyed path và DTO adapters | GET Catalog → routes/projection → Catalog views. Detail có media/content/related theo guards của route. | [Hook](../../apps/web/src/pages/Marketplace/catalogClient.js) · [Routes](../../apps/api/src/modules/catalog/routes.ts) |
| Admin Products và Preview | Draft API calls/editor state | Admin catalog drafts → catalog-drafts/accommodation → products + child rows + audit. Protected Preview là projection theo session. | [Routes](../../apps/api/src/modules/admin/routes.ts) · [Drafts](../../apps/api/src/modules/admin/catalog-drafts.ts) |
| Private Tour pricing | usePublicTourPricing + selection | GET configuration / POST estimate → tour-pricing-routes → public pricing view; result có revision. Admin finance riêng. | [Hook](../../apps/web/src/features/commerce/product-detail/private-tour/usePublicTourPricing.js) · [Estimator](../../apps/api/src/modules/catalog/tour-pricing-routes.ts) |
| Trip Builder | TripBuilderContext và localStorage saved Tour | Không có Trip persistence API/DB trong inventory. Một context theo destination và một tập Tour trình duyệt, không đồng bộ hai origin. | [Trip state](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) · [MT-01](../features/MY_TRIP.md) |
| Consultation | ConsultationContext, form và attempt state | POST /api/v1/leads → validation/service/repository → lead/private/consent/idempotency/activity/outbox. Schema v1 nhận một privateTour tùy chọn. Live intake không được suy ra từ route; gate tài liệu hiện hành vẫn áp dụng. | [Contract](../../packages/contracts/consultation/v1/request.schema.json) · [Repository](../../apps/api/src/modules/leads/repository.ts) · [Gates](../features/CONSULTATION.md) |
| CRM | TanStack Query scoped theo identity | /api/v1/admin/leads → policy/store → lead, notes, activity, security audit; quản trị assignment/status cùng outbox. | [Lead Drawer](../../apps/admin/src/features/leads/LeadDrawer.tsx) · [API](../../apps/api/src/modules/admin-leads/routes.ts) |
| Admin sign-in | Browser cookie + session provider | auth/csrf, login, me → admin store → employees, sessions, challenges, audit; role và session-bound scope phía API. | [Auth & session](../../apps/api/src/modules/admin/routes.ts) · [Store](../../apps/api/src/modules/admin/store.ts) |
| Notifications | Admin SSE/UI + query invalidation | Outbox transaction → worker với SKIP LOCKED → notifications. SSE phát update/heartbeat, UI đọc lại API; không phải replication. | [Worker](../../apps/api/src/modules/notifications/worker.ts) · [SSE](../../apps/api/src/modules/notifications/routes.ts) |
| Product media | Admin Media library, public/protected DTO URLs | Catalog media routes/storage → asset metadata và binary original/display; product_media.asset_id là FK trực tiếp. | [Storage](../../apps/api/src/modules/catalog/media-storage.ts) · [Media API](../../apps/api/src/modules/catalog/routes.ts) |

### 5.5 Ownership, persistence và invalidation · AS-IS

| Dữ liệu | Nguồn chuẩn và chủ ghi nghiệp vụ | Bản dẫn xuất / vòng đời |
|---|---|---|
| Product, taxonomy, publication, Sales Status | Canonical Catalog; Admin API có quyền và revision/audit | Public/protected DTO. Web fetch theo path; focus/visibility revalidate có throttle, không push Catalog đồng bộ tức thì. |
| Giá bán và estimate | Backend pricing configuration và estimator; Admin Pricing quản lý cấu hình | UI format giá và giữ kết quả theo selection/revision. Finance không thuộc Customer DTO. |
| Media | Asset metadata canonical cùng binary trong mount; Admin upload được kiểm quyền | Projection dùng URL; source static trong repo và link ngoài có lifecycle khác. Hash định danh asset, không thay quyền sử dụng. |
| Chuyến đi chưa gửi | Trình duyệt theo origin, do khách chỉnh | Provider RAM và saved Tour localStorage. Local/Online cùng Catalog nhưng draft browser độc lập. |
| Lead, contact, consent | CRM/Consultation canonical; Intake tạo, Admin/Consultant có scope xử lý | PII tách lead_private, consent riêng, retry idempotent. UI cache theo identity, mutation invalidate lead/list/dashboard/activity. |
| Session và nhân viên | Admin identity canonical, session/challenge lifecycle qua auth API | Cookie HttpOnly/Secure theo origin và server-side session digest; không đồng bộ cookie giữa Local và Online. |
| Thông báo | Outbox + notifications canonical, worker xử lý | SSE báo thay đổi để refetch, không phải nguồn sự thật của lead. |
| Contracts, locale, fixture | Repo (WEB_LEAD/WEB_AGENT); hạ tầng Shared và retention do DATA-UNIFICATION-01 | Versioned schemas, translations và fixtures không thay row canonical. |

Fastify đặt no-store mặc định; public media route cũng đặt no-store. Phạm vi audit không xác nhận TTL của CDN/browser ngoài các response/API controls đã đọc. Không có sync engine Local↔Online trong luồng: hai frontend gọi cùng nguồn, các cache UI có thể thấy dữ liệu ở thời điểm khác nhau. [App headers](../../apps/api/src/app.ts) · [Catalog hook](../../apps/web/src/pages/Marketplace/catalogClient.js) · [Admin invalidation](../../apps/admin/src/features/leads/LeadDrawer.tsx)

### 5.6 Hardcode, mock, duplicate, orphan và legacy

- **Hardcode:** TripBuilderContext chứa lựa chọn mặc định, alias ẩm thực, locale và nhánh Hà Nội/Đà Nẵng. Header hiện trỏ vào Đà Nẵng. Đây là UX defaults, không phải dữ liệu đặt dịch vụ. Rủi ro chuyển điểm đến thay state hoặc vô tình chọn dịch vụ trả phí. [Context](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) · [Header](../../apps/web/src/components/layout/Header/Header.jsx)
- **Mock:** taxonomy bốn nhóm của Commerce Foundation/fixtures khác 10 category ID PostgreSQL. Foundation resolver mở khả năng theo kiểm chứng runtime; không dùng fixture làm fallback cho chuyến đi thật. [Product schema](../../apps/web/src/features/commerce/catalog/productSchema.js) · [Fixtures](../../apps/web/src/features/commerce/__fixtures__/crossDestination.fixtures.js) · [Capability](../../apps/web/src/features/commerce/booking/bookingModeResolver.js)
- **Duplicate:** canonical có 0 nhóm slug trùng ở mốc audit. Saved Tour ghi đè cùng product UUID, nên hai ngày/cấu hình cho cùng tour có thể mất dòng. Hai tầng dữ liệu destination wizard và saved Tour hiện không có workspace lifecycle thống nhất. [Saved Tour storage](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx)
- **Orphan candidates:** 84/94 asset rows không có tham chiếu trực tiếp từ product_media.asset_id. Đây không phải kết quả orphan: cần đối chiếu room JSONB, rich text, cover, media library, filesystem và provenance. Audit không quét tất cả binary/JSON reference và không đánh dấu SAFE_DELETE.
- **Disconnected/legacy:** v1 Consultation không nhận nhiều dòng hoặc nhiều điểm đến theo snapshot; CRM chưa có projection chuyến đi. Schema hiện hành không có trip/trip-line hay estimator đầy đủ cho 10 loại. Local DB/media lịch sử và rollback evidence tiếp tục giữ tại G4. Migration 028 có trong source, không có trong inventory canonical 001–027 tại checkpoint. [MT-01](../features/MY_TRIP.md) · [Migration 028](../../apps/api/migrations/028_closed_accommodation_publication.sql) · [G4](DATABASE_ARCHITECTURE.md#post-cutover-stabilization)

### 5.7 TO-BE · MY-TRIP-01 đã duyệt nghiệp vụ

```mermaid
flowchart LR
 Entry["Header / Home / Destination / Marketplace / PDP"] --> Trips[("Nhiều draft theo origin · hạn 30 ngày từng chuyến")]
 Trips --> Validate["Catalog UUID / revision / Sales Status revalidation"]
 Validate --> Total["Estimate hợp lệ theo currency + quote-only"]
 Total --> Review["Review nhiều điểm đến · có dịch vụ hoặc yêu cầu chung"]
 Review --> Intake["Consultation versioned · validation + idempotency"]
 Intake --> Lead["Một lead + snapshot bất biến"]
 Lead --> CRM["CRM hiện có · nhóm theo điểm đến"]
```

Ưu tiên khóa ranh giới sau trước MT-03: (1) migration draft cũ theo UUID dòng và cấu hình/ngày, giữ PO05 chặn Published/Closed; (2) capability matrix cho 10 danh mục, estimate revalidation khi xem tổng và giữ Reference Price ngoài tổng; (3) contract nhiều điểm đến, một destination chính cho routing và snapshot nhiều dòng hoặc rỗng cho yêu cầu chung; (4) consent, retention, RBAC và idempotency khi gửi lại, không lưu PII trong browser draft; (5) kiểm demo 10 điểm đến, phân biệt dữ liệu có thật, trạng thái trống và test synthetic disposable. Regression phải chứng minh đổi KO/VI giữ ID và không lẫn draft giữa origin, price drift không giữ giá cũ trong tổng, và retry không sinh thêm lead. Wire schema, rollout và live intake cần gate triển khai riêng. [Phạm vi đã duyệt](../features/MY_TRIP.md)

**Giới hạn xác minh:** snapshot runtime ở thời điểm audit; không kiểm thử ghi, không phát notification, không test intake có PII, không xác nhận mới runtime session Admin. File/code chỉ là bằng chứng chức năng dự kiến nếu không có kiểm chứng runtime tương ứng. G4 và Accommodation Wave 02 LOCKED.

### 5.8 MT-02 · Data Contract Freeze

TO-BE thiết kế một Shared My Trip Store theo origin, store nhiều chuyến và configuration tagged theo 10 Catalog IDs. Catalog UUID/revision là dữ liệu xác minh sản phẩm; pricing revision đến từ backend estimate riêng. Saved Tour import có kiểm lại eligibility và marker chống nhân đôi. Intake versioned chuyển một snapshot nhiều điểm đến và nhiều dòng vào một lead CRM hiện có, hoặc nhận yêu cầu chung không có dòng. [Contract và field mapping](../features/MY_TRIP.md#mt-02--data-contract-freeze--ready_for_review).

AS-IS kiểm lại ngày 2026-12-07 qua PostgreSQL READ ONLY: image `superez-api:20261207-hyatt-demo`, canonical cluster `7709921036448056681`, 27 migration đến 027, chưa có 028 và chưa có view `published_closed_accommodation`. Source 028 có thay đổi publication constraint và view; My Trip không dùng hai thay đổi đó làm dependency. G4 và Accommodation Wave 02 LOCKED.

---

## 6. Permanent Frontend Performance & Universal Experience Standard (`WEB-PERF-01`–`11` · `WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`)

Officially locked on **2026-12-19** upon Product Owner closure of `WEB-PERF-06` → `WEB-PERF-11` (see [Final Acceptance Report](../reports/web/WEB-PERF-11_FINAL_ACCEPTANCE_REPORT.md) and [Development Guidelines](../guidelines/DEVELOPMENT.md#5-customer-web-performance-governance-mandatory--web-perf-0111-permanent-standard)).

### 6.1 Mandatory Product Standard

> **ONE WEBSITE. ONE DESIGN. ONE EXPERIENCE. ALL DEVICES. ALL SCREEN SIZES. ALL EFFECTS. ALL INPUT METHODS.**

- **Accessibility First:** Respect `prefers-reduced-motion: reduce` (the **only** condition allowed to switch an animated scene to static mode).
- **Zero Desktop-Only Effects:** Never design cinematic or interactive effects exclusively for Desktop/Laptop and degrade Mobile/Tablet into static layouts.
- **Zero Hardware / Viewport / Input Effect Removal:** Never remove or disable effects based on CPU, GPU, RAM, WebGL availability, viewport size, DPR, network speed, or touchscreen/coarse pointer. Adapt framing, render resolution, renderer backend, and touch/keyboard input equivalence instead.

### 6.2 Mandatory Shared Architecture Primitives (`apps/web/src/core/performance/`)

Every future Page, Scene, Destination Screen (including `WEB-PQ-05` Phú Quốc SC05 onward), and Animated Component **must** inherit the locked shared performance stack:

1. `AdaptiveRenderingEngine` (bidirectional FPS recovery, hardware/tier quality scaling without feature removal)
2. `ResponsiveCinematicContract` (adaptive framing/pin/travel profiles across Desktop, Ultrawide, Tablet, Mobile Portrait & Landscape)
3. `UniversalRendererContract` (`webgl → canvas2d → css-gpu` failover, zero-Three.js Canvas 2D fallback, live `webglcontextlost` recovery with hysteresis & progress snapshot)
4. `UniversalInputContract` (Pointer Events + Mouse/Trackpad/Touch/Stylus/Keyboard/Hybrid live switching + `pointercancel` cleanup)
5. `SmartLoadingShell` (lightweight brand loading shell, zero fake percentage)
6. `CriticalResourceReadiness` (above-the-fold readiness states `LOADING` / `READY` / `DEGRADED` / `ERROR` with soft timeout)
7. `ViewportSceneController` (`DORMANT` → `LOOKAHEAD` → `ACTIVE` progressive scene lifecycle & hash deep-link hydration)
8. `ProgressiveScenePreloader` (deduplicated lookahead chunk & media preloading without premature React mounting)
9. `AnimationLifecycleManager` (`createManagedRafLoop` with `0/sec` offscreen rAF, route cleanup `cleanupDetachedRouteAnimations`, WebGL slot tracking)
10. `ResponsiveImage` (`getResponsiveImageProps` / `<ResponsiveImage />` with explicit dimensions and density `srcSet`)
11. `SectionErrorBoundary` (isolated per-section fault containment)
12. `Canvas Pixel Budget` (`computeOptimalCanvasSize` capping 4K/Ultrawide/high-DPR fill-rate safely without clipping)
13. Permanent Automated Guardrails **`GOV-01`..`GOV-12`** (`npm --workspace @superez/web run test:perf`)

### 6.3 Closure Baseline & Known Scope Boundaries (2026-12-19)

- **Effect Parity (`EF-01`..`EF-57`):** `56/57 FULL (98.2%)` (`53` `VERIFIED FULL` + `3` `OWNER APPROVED` Responsive Equivalence: `EF-02`, `EF-03`, `EF-41`), `1/57 PARTIAL` (`EF-55`: `4/5` active Admin Preview Wrappers verified; `1/5` legacy `/marketplace/admin-preview/catalog/:productId` tracked in Admin Functional Backlog as `KNOWN LIMITATION`), `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `0 NOT TESTED` (effect groups).
- **Verified Engineering Evidence:** `93/93` Automated Tests PASS, `3/3` Production Builds PASS, `32/32` Viewport Matrix PASS, `30.22-minute` continuous soak PASS (`ΔNodes = 0`, `ΔListeners = 0`, `0` orphan pin-spacer, `0` pageerror), `49/49` live WebGL failover recovery PASS, Cross-Browser verification PASS (Chrome 159, Edge 159, Firefox 144.0.2, Playwright WebKit 26.0).
- **Remaining Physical-Device Verification:** Real iPhone/iPad Safari, physical Android Chrome, and physical 4K/Ultrawide hardware monitors remain `NOT TESTED`.
