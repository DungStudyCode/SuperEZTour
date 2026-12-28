# Tài liệu Super EZ Tour

| Nhu cầu | Tài liệu |
|---|---|
| Bắt đầu làm việc | [README dự án](../README.md), [quy tắc agent](../AGENTS.md), [task registry](../.agents/ACTIVE_TASKS.md), [handoff](../.agents/HANDOFF.md) |
| Tiến độ và kế hoạch | [Project Status](PROJECT_STATUS.md), [Roadmap](ROADMAP.md), [Changelog](CHANGELOG.md) |
| Kiến trúc và quyết định | [Hệ thống](architecture/SYSTEM_ARCHITECTURE.md), [PostgreSQL](architecture/DATABASE_ARCHITECTURE.md), [ADR](decisions/ADR.md) |
| Nghiệp vụ, bảo mật, thiết kế | [Business Rules](BUSINESS_RULES.md), [Security](SECURITY.md), [Design System](DESIGN_SYSTEM.md) |
| Phát triển và vận hành | [Môi trường local](guidelines/DEVELOPMENT.md), [Bản địa hóa](guidelines/LOCALIZATION.md), [Deployment](operations/DEPLOYMENT.md), [Supabase](operations/SUPABASE.md) |
| Tính năng | [Tư vấn](features/CONSULTATION.md), [Chuyến đi của tôi · MT-01](features/MY_TRIP.md), [Đà Nẵng](features/DA_NANG.md), [Hà Nội](features/HANOI.md) |
| Admin và API | [Admin Portal](../apps/admin/README.md), [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Lead Management](../apps/api/LEAD_MANAGEMENT_LOCAL.md) |
| Contracts | [Admin V1](../packages/contracts/admin/v1/README.md), [Lead Management V1](../packages/contracts/admin/v1/LEADS.md), [Consultation V1](../packages/contracts/consultation/v1/README.md) |

## Báo cáo triển khai

- [PRODUCTION-STABILIZATION-01 · Phát hành và kiểm tra trực tuyến](reports/shared/PRODUCTION-STABILIZATION-01_RELEASE_REPORT.md)

- [BOOKING-01 · Quản lý đặt dịch vụ](reports/shared/BOOKING-01_SERVICE-CONFIRMATION_REPORT.md)

- [MEDIA-LIBRARY · Thư viện Media dùng chung](reports/shared/MEDIA-LIBRARY_SHARED_REPORT.md)
- [COMMERCE-DUAL · Quản lý giá VND/KRW](reports/shared/COMMERCE-DUAL_VND-KRW_REPORT.md)

- [ADMIN-PRODUCT-DELETE · Vòng đời sản phẩm](reports/admin/ADMIN-PRODUCT-DELETE_LIFECYCLE_REPORT.md)
- [HONEYMOON-01 · Customer và Admin](reports/shared/HONEYMOON-01_CUSTOMER-ADMIN_REPORT.md)
- [DAILY-TOUR-01 · Quản lý sản phẩm Daily Tour](reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md)

- Customer Web và Admin · [AUTH-01B đến AUTH-06 · Tài khoản, My Trip, CRM và phát hành có kiểm soát](reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md).

- Customer Web · [NAVBAR-01 Customer Navbar Layout](reports/web/NAVBAR-01_CUSTOMER-NAVBAR-LAYOUT_REPORT.md).

- Customer Web · [AUTH-01 Customer Authentication UI/UX](reports/web/AUTH-01_CUSTOMER-AUTHENTICATION-UIUX_REPORT.md).

- Customer Web · [MT-04 My Trip Premium UI/UX](reports/web/MT-04_MY-TRIP-PREMIUM-UIUX_REPORT.md).

- Shared · [Production Demo Catalog Publication](reports/shared/PROD-DEMO-DATA_CATALOG-PUBLICATION_REPORT.md).

- Shared · [Production Full Project Sync](reports/shared/PROD-FULL-SYNC_RELEASE_REPORT.md).

- Shared · [PROJECT-CLEANUP-01 Repository Cleanup](reports/shared/PROJECT-CLEANUP-01_REPORT.md).
- Customer Web · [Đà Nẵng Catalog Demo Data](reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md).
- Shared · [03.5 Security, Integration QA & Production Readiness](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md).

- Admin · [ACC-AUDIT-01 Onboarding lưu trú thực tế](reports/admin/ACC-AUDIT-01_REAL_WORLD_ACCOMMODATION_REPORT.md).
- Admin · [ACC-ADMIN-02 Accommodation Foundation](reports/admin/ACC-ADMIN-02_ACCOMMODATION_FOUNDATION_REPORT.md).
- Admin · [ACC-ADMIN-USABILITY-01 Hyatt Real-World Test](reports/admin/ACC-ADMIN-USABILITY-01_HYATT_REAL_WORLD_REPORT.md).
- Admin · [APM-01 Admin UI Foundation](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md), [03.3C Admin Portal](reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md), [03.4 Notifications](reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md).
- Backend · [03.3A Authentication](reports/backend/TASK-03.3A_ADMIN-AUTHENTICATION_REPORT.md), [03.3B Lead Management API](reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md).
- Customer Web · [ACC-WEB-04 Real World Hyatt Data](reports/web/ACC-WEB-04_HYATT-REAL-DATA_REPORT.md), [ACC-WEB-03 Signature Accommodation PA4](reports/web/ACC-WEB-03_SIGNATURE-ACCOMMODATION_REPORT.md), [ACC-WEB-02 Wave 01 Foundation Closure](reports/web/ACC-WEB-02_WAVE01-CLOSURE_REPORT.md), [ACC-WEB-SYNC-01 Customer Data & API Requirements](reports/web/ACC-WEB-SYNC-01_CUSTOMER_DATA_API_REQUIREMENTS.md), [Hà Nội Screen 6 Atlas](reports/web/TASK-HANOI-SCREEN6_ATLAS-V1_REPORT.md), [Đà Nẵng Commerce Task 02](../apps/web/src/features/commerce/TASK_02_IMPLEMENTATION_REPORT.md), [Đà Nẵng Commerce Task 04](reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md), [Đà Nẵng Commerce Task 05](reports/web/TASK-DA-NANG-05_PAGE-INTEGRATION_REPORT.md), [Đà Nẵng Commerce Task 05.1](reports/web/TASK-DA-NANG-05.1_COMPACT-NAV-JOURNAL_REPORT.md), [TPMS Accommodation Stage 00 Web Discovery](reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md), [Đà Nẵng Accommodation Showcase V2](reports/web/TASK-DANANG-ACCOMMODATION-SHOWCASE-V2_REPORT.md).

## Audits và bằng chứng

- [Kiến trúc tổng thể](audits/SUPER_EZ_FULL_ARCHITECTURE_AUDIT.md), [Auth và Lead Management](audits/TASK03_3_ADMIN_AUTHENTICATION_LEAD_MANAGEMENT_SOURCE_ARCHITECTURE_AUDIT.md), [03.3B Lead Security](audits/TASK-03.3B_LEAD-MANAGEMENT-SECURITY_AUDIT.md), [03.3C Admin Portal](audits/TASK-03.3C_ADMIN-PORTAL-ARCHITECTURE_AUDIT.md).
- [Đà Nẵng Commerce Audit](audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md), [Implementation Plan V2](audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md).
- [Hà Nội Screen 6 Shared Map](audits/HANOI_SCREEN6_SHARED_MAP_SOURCE_AUDIT.md), [Hà Nội Screen 7 Journal](audits/HANOI_SCREEN7_JOURNAL_SOURCE_AUDIT.md).
- [Bằng chứng audit và kiểm thử](../audit-evidence/).

## TPMS Accommodation

- [Accommodation V1 Master Specification và RTM](architecture/ACCOMMODATION_MASTER_SPEC.md).
- [ACC-WEB-05 Signature Accommodation: Travel Journey Experience](reports/web/ACC-WEB-05_TRAVEL-JOURNEY-EXPERIENCE_REPORT.md).
- [ACC-WEB-06 Section 02: Signature Stay Overview](reports/web/ACC-WEB-06_SIGNATURE-STAY-OVERVIEW_REPORT.md).
- [ACC-WEB-07 Section 03: Signature Experience & Facilities (PA3)](reports/web/ACC-WEB-07_SIGNATURE-EXPERIENCE-FACILITIES_REPORT.md).
- [ACC-WEB-08 Section 04: Signature Stay Explorer (PA3)](reports/web/ACC-WEB-08_SIGNATURE-STAY-EXPLORER_REPORT.md).
- [ACC-WEB-09 Section 05: Minimal Location & Connectivity (PA1)](reports/web/ACC-WEB-09_MINIMAL-LOCATION-CONNECTIVITY_REPORT.md).

## Home First

- [HOME-01 Commerce Navbar và Mega Menu](reports/web/TASK-HOME-01_COMMERCE-NAVBAR_REPORT.md).
- [HOME-03 Visual Product Category Collection](reports/web/TASK-HOME-03_VISUAL-PRODUCT-COLLECTION_REPORT.md).
- [SHOP-01 Marketplace UI Prototype](reports/web/TASK-SHOP-01_MARKETPLACE-PROTOTYPE_REPORT.md).
- [SHOP-02 Shared Product Detail UI Prototype](reports/web/TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md).
- [SHOP-03 Product Catalog Database & API Foundation](reports/backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md).
- [SHOP-04 Customer Web Catalog Integration](reports/web/TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md).

## Product Detail V2

- [PDP-00 Targeted Source Discovery](reports/web/TASK-PDP-00_TARGETED-SOURCE-DISCOVERY_REPORT.md).
- [PDP-01 Shared Product Detail Foundation](reports/web/TASK-PDP-01_SHARED-PRODUCT-DETAIL-FOUNDATION_REPORT.md).

## Destination UX & Performance

- [WEB-UX-02 Responsive Viewport, Adaptive Layout & Global Scroll Hold](reports/web/WEB-UX-02_RESPONSIVE-VIEWPORT-SCROLL-HOLD_REPORT.md).
- [WEB-UX-04 Experience Collection (PA1)](reports/web/WEB-UX-04_EXPERIENCE-COLLECTION_REPORT.md).
- [WEB-UX-05 Travel Lifestyle Explorer (PA3)](reports/web/WEB-UX-05_TRAVEL-LIFESTYLE-EXPLORER_REPORT.md).
- [WEB-UX-06 Travel Essentials Scroll Reveal](reports/web/WEB-UX-06_TRAVEL-ESSENTIALS-SCROLL-REVEAL_REPORT.md).
- [WEB-UX-07 Compact Trip Designer (PA1)](reports/web/WEB-UX-07_COMPACT-TRIP-DESIGNER_REPORT.md).
- [WEB-UX-10 (V2 · PA4) Screen 02 Signature Immersive Storytelling](reports/web/WEB-UX-10_SIGNATURE-DESTINATION-FILM_REPORT.md).
- [WEB-UX-11 (PA4) Screen 03 Signature Climate Explorer](reports/web/WEB-UX-11_SIGNATURE-CLIMATE-EXPLORER_REPORT.md).
- [WEB-UX-12 (PA4) Screen 04 Signature Nature & Landscapes](reports/web/WEB-UX-12_SIGNATURE-NATURE-LANDSCAPES_REPORT.md).
- [WEB-UX-13 (PA4 · Scene 01) Screen 05 Iconic Attractions — Above the Clouds](reports/web/WEB-UX-13_ICONIC-ATTRACTIONS_REPORT.md).
- [WEB-ASSET-01 Centralized Destination Media & Project Image Cleanup](reports/web/WEB-ASSET-01_DESTINATION-MEDIA-CLEANUP_REPORT.md).
- [WEB-PERF-01 Global Performance Baseline & Optimization Architecture](reports/web/WEB-PERF-01_GLOBAL-PERFORMANCE-BASELINE_REPORT.md).
- [WEB-PERF-02 Shared Smart Loading & Critical Path Optimization](reports/web/WEB-PERF-02_SMART-LOADING-CRITICAL-PATH_REPORT.md).
- [WEB-PERF-03 Progressive Rendering, Media Optimization & Resource Lifecycle](reports/web/WEB-PERF-03_PROGRESSIVE-MEDIA-LIFECYCLE_REPORT.md).
- [WEB-PERF-04 Global Performance Hardening & Final QA](reports/web/WEB-PERF-04_GLOBAL-HARDENING-FINAL-QA_REPORT.md).
- [WEB-PERF-06 Global Website Animation & Cross-Device Parity Audit](reports/web/WEB-PERF-06_GLOBAL_WEBSITE_ANIMATION_AUDIT_REPORT.md).
- [WEB-PERF-07 Large Desktop, Ultrawide & Cross-Device Animation Parity](reports/web/WEB-PERF-07_LARGE-DESKTOP-ULTRAWIDE-ANIMATION-PARITY_REPORT.md).
- [WEB-PERF-08 Universal Responsive Cinematic Experience](reports/web/WEB-PERF-08_UNIVERSAL_RESPONSIVE_CINEMATIC_REPORT.md).
- [WEB-PERF-09 Universal Renderer System (All Devices — All Effects)](reports/web/WEB-PERF-09_UNIVERSAL_RENDERER_SYSTEM_REPORT.md).
- [WEB-PERF-10 Universal Touch & Input Interaction Parity](reports/web/WEB-PERF-10_UNIVERSAL_TOUCH_INPUT_PARITY_REPORT.md).
- [WEB-PERF-11 Global Verification & Permanent Governance](reports/web/WEB-PERF-11_GLOBAL_VERIFICATION_AND_GOVERNANCE_REPORT.md).
- [WEB-PERF-11-FINAL Acceptance Closure Report](reports/web/WEB-PERF-11_FINAL_ACCEPTANCE_REPORT.md).
- [WEB-PQ-01 Phu Quoc Signature Island Journey · SC01 Arrival in Paradise](reports/web/WEB-PQ-01_PHU-QUOC-ARRIVAL-IN-PARADISE_REPORT.md).
- [WEB-PQ-02 Phu Quoc Signature Island Journey · SC02 The Pearl Island (Signature Island Postcards)](reports/web/WEB-PQ-02_PHU-QUOC-PEARL-ISLAND-POSTCARDS_REPORT.md).
- [WEB-PQ-03 Phu Quoc Signature Island Journey · SC03 Signature Tropical Climate (Your Perfect Season)](reports/web/WEB-PQ-03_PHU-QUOC-SIGNATURE-TROPICAL-CLIMATE_REPORT.md).
- [WEB-PQ-04 Phu Quoc Signature Island Journey · SC04 Into the Blue (Immersive Underwater Descent)](reports/web/WEB-PQ-04_PHU-QUOC-INTO-THE-BLUE_REPORT.md).
- [WEB-PQ-05 Phu Quoc Signature Island Journey · SC05 Island Wonders (The Island Expedition)](reports/web/WEB-PQ-05_PHU-QUOC-ISLAND-WONDERS_REPORT.md).
- [WEB-PQ-06 Phu Quoc Signature Island Journey · SC06 Taste of the Island (From Ocean to Table)](reports/web/WEB-PQ-06_PHU-QUOC-TASTE-OF-THE-ISLAND_REPORT.md).
- [WEB-PQ-GATEWAY Phu Quoc Signature Island Journey · Commerce Gateway (Your Island, Your Journey)](reports/web/WEB-PQ-GATEWAY_PHU-QUOC-COMMERCE-GATEWAY_REPORT.md).
