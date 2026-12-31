# WEB-RELEASE-02 — Full Customer Web Pre-Production Audit & Handoff

- **Trạng thái bàn giao:** **`WEB_RELEASE_READY_FOR_ADMIN_DEPLOY`**
- **Thời gian bàn giao:** `2026-12-31T21:05:47+07:00`
- **Branch / `HEAD` / `origin/main`:** `main` · `8f998cb3746835c9c44403956f4ef3465b11c67` (`HEAD == origin/main`, `Unify customer quotes and trips at /bookings with account navigation and lifecycle actions`)
- **Phạm vi bàn giao của `WEB_AGENT`:** Toàn bộ **Customer Website (`apps/web/`)** và báo cáo Web (`docs/reports/web/`). Không commit, không push `origin/main`, không deploy Production.
- **Lưu ý tích hợp quan trọng cho `ADMIN_AGENT`:** Trong working tree hiện có các thay đổi chưa commit thuộc `apps/admin/`, `apps/api/`, `packages/contracts/admin/v1/customer-schemas.json` và `packages/ui/*` (bao gồm `apps/api/migrations/054_consultation_session_scope.sql`, `apps/api/src/modules/leads/customer-link.ts`). Các file `ConsultationContext.jsx`, `consultationApiService.js`, `consultationAttempts.js` và `AccountDialog.jsx` phía Web tương thích với các thay đổi Consultation/Account này — `ADMIN_AGENT` cần đối chiếu cùng `apps/api` và `packages/ui` trước khi commit/deploy toàn dự án.

---

## 1. Branch, HEAD, `origin/main` và thời gian bàn giao

| Mục | Giá trị |
|---|---|
| Workspace | `D:\workplace\SuperEZTour` |
| Production URL | `https://superez.site` |
| Branch | `main` |
| `HEAD` | `8f998cb3746835c9c44403956f4ef3465b11c67` |
| `origin/main` | `8f998cb3746835c9c44403956f4ef3465b11c67` |
| Thời gian | `2026-12-31T21:05:47+07:00` |
| Quét bí mật (`git diff`) | `SECRET_HITS=0` |
| File rác / media tạm trong repo | `0` file |

---

## 2. Danh sách chính xác file Customer Web cần commit và phát hành (`60` modified + `1` deleted)

### 2.1. Modified (`59` files tồn tại + `1` deleted)

- **PA2 V2 Navbar, Language Selector & Tokens (`WEB-NAV-01`)**
  - `apps/web/src/styles/variables.css`
  - `apps/web/src/hooks/useNavbarScroll.js`
  - `apps/web/src/context/LanguageContext.jsx`
  - `apps/web/src/components/common/BrandLogo/BrandLogo.css`
  - `apps/web/src/components/common/LanguageSelector/LanguageSelector.css`
  - `apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx`
  - `apps/web/src/components/layout/Header/Header.css`
  - `apps/web/src/components/layout/Header/Header.jsx`
  - `apps/web/src/components/layout/MegaMenu/MegaMenu.css`
  - `apps/web/src/components/layout/MobileMenu/MobileMenu.jsx`
  - `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css`
  - `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx`
- **Homepage Full-bleed Hero & Legacy Slide 01 (`WEB-HOME-02` + polish PO)**
  - `apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.css` *(gồm fix Tablet `768×1024` `padding-right: 88px`, per-letter shadows, Champagne Gold CTA pill, gỡ `.pa2-hero-active-hint`)*
  - `apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx` *(gỡ nhãn `11 điểm đến` / `11개 여행지`, khôi phục Slide 01 brand banner gốc)*
- **Homepage Destination Showcase (`WEB-HOME-DESTINATION-01`) & Product Collection**
  - `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.css`
  - `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.jsx`
  - `apps/web/src/pages/Home/sections/ProductCollection/productCategories.js`
  - `apps/web/public/assets/home/product-collection/home-service-accommodation{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-daily-tour{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-golf{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-private-tour{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-ticket-voucher{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-utilities{,-480w,-768w}.webp` (3)
- **Floating Chat Widget (Navy · Ivory · Champagne Gold)**
  - `apps/web/src/features/customer-account/ChatPage.jsx`
  - `apps/web/src/features/customer-account/customerChat.css`
- **Phú Quốc Three Islands World (cập nhật eyebrow & trình bày)**
  - `apps/web/src/features/destinations/components/PhuQuoc/ThreeIslandsWorld.css`
  - `apps/web/src/features/destinations/components/PhuQuoc/ThreeIslandsWorld.jsx`
  - `apps/web/src/features/destinations/components/PhuQuoc/threeIslands.data.js`
- **Sửa cảnh báo React 18 `fetchPriority` → `fetchpriority` (`WEB-RELEASE-02`)**
  - `apps/web/src/features/commerce/components/PremiumProductCard.jsx`
  - `apps/web/src/features/commerce/product-detail/daily-tour/DailyTourExperience.jsx`
  - `apps/web/src/features/commerce/product-detail/golf/GolfExperience.jsx`
  - `apps/web/src/features/destinations/components/Hanoi/HanoiAwakeningHero/HanoiAwakeningHero.jsx`
- **Consultation / Customer Account / Commerce CSS (working tree đã có sẵn)**
  - `apps/web/src/components/common/QuoteModal/QuickConsultationForm.css`
  - `apps/web/src/components/common/QuoteModal/QuickConsultationForm.jsx`
  - `apps/web/src/components/common/QuoteModal/quickSubmissionCopy.js`
  - `apps/web/src/context/ConsultationContext.jsx`
  - `apps/web/src/features/commerce/product-detail/daily-tour/dailyTour.css`
  - `apps/web/src/features/commerce/product-detail/honeymoon.css`
  - `apps/web/src/features/customer-account/AccountDialog.jsx`
  - `apps/web/src/features/customer-account/CustomerAccount.jsx`
  - `apps/web/src/features/customer-account/accountCopy.js`
  - `apps/web/src/features/customer-account/customerAccount.css`
  - `apps/web/src/features/trip-center/tripCenter.css`
  - `apps/web/src/services/consultationApiService.js`
  - `apps/web/src/services/consultationAttempts.js`
  - `apps/web/src/services/consultationIntegration.test.js`
- **Báo cáo Web đã cập nhật**
  - `docs/reports/web/WEB-PQ-09_SIGNATURE_INTRO_REPORT.md`

### 2.2. Deleted (`1` file — đã xác minh `0` tham chiếu còn sót trong `apps/web/src`)

- `apps/web/src/components/common/QuoteModal/QuickConsultationReceipt.jsx`

### 2.3. Tài liệu dùng chung cần cập nhật khi commit cùng release

- `.agents/ACTIVE_TASKS.md`
- `.agents/HANDOFF.md`
- `docs/PROJECT_STATUS.md`

---

## 3. Danh sách file untracked bắt buộc phải stage (`31` files + báo cáo này)

- **Destination Showcase Source (`3` files)**
  - `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationAmbientEffects.css`
  - `apps/web/src/pages/Home/sections/DestinationNavigation/DestinationAmbientEffects.jsx`
  - `apps/web/src/pages/Home/sections/DestinationNavigation/destinationShowcaseData.js`
- **Destination Showcase WebP Assets (`8` files)**
  - `apps/web/public/assets/home/destinations/da-lat-misty-pines{,-1280w,-768w}.webp` (3)
  - `apps/web/public/assets/home/destinations/da-nang-golden-bridge{,-768w}.webp` (2)
  - `apps/web/public/assets/home/destinations/ho-chi-minh-twilight{,-1280w,-768w}.webp` (3)
- **Product Collection New WebP Assets (`12` files — tham chiếu trực tiếp trong `productCategories.js`)**
  - `apps/web/public/assets/home/product-collection/home-service-cruises{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-honeymoon{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-local-guides{,-480w,-768w}.webp` (3)
  - `apps/web/public/assets/home/product-collection/home-service-spa{,-480w,-768w}.webp` (3)
- **Báo cáo Web (`9` files)**
  - `docs/reports/web/WEB-HOME-02_REPORT.md`
  - `docs/reports/web/WEB-HOME-DESTINATION-01_REPORT.md`
  - `docs/reports/web/WEB-NAV-01_REPORT.md`
  - `docs/reports/web/WEB-PQ-MOBILE-05_REPORT.md`
  - `docs/reports/web/WEB-PQ-MOBILE-06_REPORT.md`
  - `docs/reports/web/WEB-PQ-MOBILE-07_REPORT.md`
  - `docs/reports/web/WEB-PQ-MOBILE-08_REPORT.md`
  - `docs/reports/web/WEB-PQ-SIGNATURE-10_REPORT.md`
  - `docs/reports/web/WEB-RELEASE-02_PREPRODUCTION_HANDOFF.md` *(file này)*

---

## 4. Danh sách file cần **LOẠI KHỎI RELEASE** (không stage nhầm)

### 4.1. Local AI Tooling, IDE & Preview Scripts (tuyệt đối loại khỏi release)
- `.agents/plugins/`
- `.agents/skills/`
- `.codex/`
- `.playwright/`
- `.serena/`
- `.vscode/`
- `scripts/local/bootstrap-ai-tooling.ps1`
- `scripts/local/install-design-skills.mjs`
- `scripts/local/lan-preview-server.mjs`
- `scripts/local/start-lan-preview.ps1`
- Mọi file `.env*`, `.local/` (kể cả LAN Preview CA/private key), `node_modules/`, `apps/web/dist/`, bằng chứng ngoài repo (`WEB-RELEASE-02-EVIDENCE/`, `WEB-HOME-02-EVIDENCE/`, `WEB-NAV-01-EVIDENCE/`).

### 4.2. File thuộc `apps/admin`, `apps/api`, `packages/*` (`ADMIN_AGENT` kiểm tra & quyết định staging riêng)
- `apps/admin/src/features/customers/{Customers.tsx,customers.module.css,model.ts}`
- `apps/api/migrations/054_consultation_session_scope.sql` *(untracked)*
- `apps/api/src/modules/customer/admin.ts`
- `apps/api/src/modules/leads/{chat.ts,repository.ts,customer-link.ts}` *(trong đó `customer-link.ts` untracked)*
- `apps/api/tests/integration/{customer.test.ts,daily-tour.test.ts,honeymoon.test.ts}`
- `apps/api/tests/support/{provision-disposable.ts,provision-managed-lead-role.ts}`
- `packages/contracts/admin/v1/customer-schemas.json`
- `packages/ui/{Chat.tsx,CustomerQuote.css,CustomerQuote.tsx,Quotation.tsx,chatStream.ts}`
- `docs/reports/admin/ADMIN-RELEASE-03_FULL-PRODUCTION-DEPLOY_REPORT.md` *(untracked)*

---

## 5. SHA-256 Manifest (`90` file Customer Web — nguồn chuẩn)

File gốc cũng được lưu ngoài repo tại: `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\WEB-RELEASE-02-EVIDENCE\web-release-02.sha256`

```text
0a66a1ae9394905690ef96d8fe8fe7abc20bee39db54479cb0fa562a52fa8419  apps/web/public/assets/home/destinations/da-lat-misty-pines.webp
092286153d83e19dcf7cadbde89ec7c07803af8709638c0bebd7916687a98cbd  apps/web/public/assets/home/destinations/da-lat-misty-pines-1280w.webp
ba45855b8aab8b69dceab6f3ecee4ee8464715a24ec93100c228d59b9c83e7ba  apps/web/public/assets/home/destinations/da-lat-misty-pines-768w.webp
169dea9aa72c63c88383ca2f8067bd658dc73ec2927258308320850251565e03  apps/web/public/assets/home/destinations/da-nang-golden-bridge.webp
3d365267ecda40debf473135a36112229b919e5a528ae2e6e21f1fcc243d1795  apps/web/public/assets/home/destinations/da-nang-golden-bridge-768w.webp
327832b6cbdb04d888fdf9f2af14d522c1b3eb4a1eb0ad7f9fdc5cec12ec25f5  apps/web/public/assets/home/destinations/ho-chi-minh-twilight.webp
cebbea507986310bec75a9ebe535632438ca866379075982b6766e32a4be9e5c  apps/web/public/assets/home/destinations/ho-chi-minh-twilight-1280w.webp
41f89aac080944bb91d41c2291423319cae6062a9b774ea26674f19f1b560e19  apps/web/public/assets/home/destinations/ho-chi-minh-twilight-768w.webp
e6b7fa41876d281c2d03267e2bd3b16220ca3b6be3f7d5386bf6bb08e985a62b  apps/web/public/assets/home/product-collection/home-service-accommodation.webp
6af5a0558b8675f82d3a8dbc4c4afc40fd20afc5cb44ed9824e7fc9747ad6434  apps/web/public/assets/home/product-collection/home-service-accommodation-480w.webp
8864fa3b5900a1ed3ea798a53b8f9ca84a85855b7dd929011076bbe632db75a4  apps/web/public/assets/home/product-collection/home-service-accommodation-768w.webp
07539b60e8cbb62b94e37c5b239dfc362843aa6b536e29248762c36596988a20  apps/web/public/assets/home/product-collection/home-service-cruises.webp
546c5ba8ff952280e4eac4f75f31f3c256591ec8d632150443fb017f0c21e9d4  apps/web/public/assets/home/product-collection/home-service-cruises-480w.webp
151f766c2b6db749ac43d79dce65e4f0a6bfe9e08879a9762232599840d5ec49  apps/web/public/assets/home/product-collection/home-service-cruises-768w.webp
6fcdcc4c488463ea4537b0654c5f24e33ed07d0e7db363e92dfff8186cee197a  apps/web/public/assets/home/product-collection/home-service-daily-tour.webp
0fcef19dd85ec3d983a04cf57dc0d283209c80e5b321b1aacc529f90f2899cbf  apps/web/public/assets/home/product-collection/home-service-daily-tour-480w.webp
2662d535e56e88463b199d543dcf666e1089ddeda0f9ad7c51122bbc09577d08  apps/web/public/assets/home/product-collection/home-service-daily-tour-768w.webp
9c2f353f947c4e0bfb9d344b736928e5e7c1594a2c56b9c21c4cfd21584b4258  apps/web/public/assets/home/product-collection/home-service-golf.webp
203812ae6c1cee1c192216cb4148df8dbd5a4d91c7eb44a376368ea7659919be  apps/web/public/assets/home/product-collection/home-service-golf-480w.webp
2146b3dda5cbdcae97a84170543b7b1f858b29d66c0c2f3a38b6bb6ffa7a304e  apps/web/public/assets/home/product-collection/home-service-golf-768w.webp
ebf460e9906c7b7bc11884ea2382e47aa03054b8b9a9612cb8117400cac74fec  apps/web/public/assets/home/product-collection/home-service-honeymoon.webp
ed592f3e1e48b56f90d1991c9a02d918bd9d9ded276cb43a276a9c9882957a43  apps/web/public/assets/home/product-collection/home-service-honeymoon-480w.webp
c708dbc8306911672bd81d1abf1ed75c43cf1f734a528f53d8949cf0ce2f9c89  apps/web/public/assets/home/product-collection/home-service-honeymoon-768w.webp
a1bd0d7960f707ff3d51fd170057618713d72b740cc212f82fa971fe06fa1185  apps/web/public/assets/home/product-collection/home-service-local-guides.webp
60ca1735f3b5b516bd60f0d61e9857f8592b4b96a05c3956836714e5179c82a7  apps/web/public/assets/home/product-collection/home-service-local-guides-480w.webp
59577f984fd44682523e9cb29b1390686d893a9575e590f106ac60eb0294540c  apps/web/public/assets/home/product-collection/home-service-local-guides-768w.webp
7916f2f41da19b8e8c38981854f516480518ed602a11911887be766cf2321821  apps/web/public/assets/home/product-collection/home-service-private-tour.webp
a9b617e38d134a594515444554a379a10703199ad28dfeaaa512579655123b05  apps/web/public/assets/home/product-collection/home-service-private-tour-480w.webp
143fc21b894813796634f204ff8e57cb0c64cfed53bf41dcb2e9156e3f076873  apps/web/public/assets/home/product-collection/home-service-private-tour-768w.webp
0f4f4767dbd2d0ec14cd8c8acf0e56bb1bc4195040e22aed5775b1ae9a6110b1  apps/web/public/assets/home/product-collection/home-service-spa.webp
763e01e42a7c65fda83af4833cb2979f487278f66d018d80c6593639baf9349e  apps/web/public/assets/home/product-collection/home-service-spa-480w.webp
f4261d6c337909e9efb248220dc958e3b7fa92089dfddd2c427418fdcabf37d4  apps/web/public/assets/home/product-collection/home-service-spa-768w.webp
dda14407007e6ce13b422e863fb67d8c1e556d62f271bbe07b50f05f296261d6  apps/web/public/assets/home/product-collection/home-service-ticket-voucher.webp
5c9e0130c3e315b54913f65a9c0dde1c072f1cbfa1c869525ce751ea109480c6  apps/web/public/assets/home/product-collection/home-service-ticket-voucher-480w.webp
a72e3dc686fc24e2595079de58d14596cfa67944f79a0a9bda5c041ff09fb895  apps/web/public/assets/home/product-collection/home-service-ticket-voucher-768w.webp
a491b43e7bbca9ebc145fcf0048ebdc5e629bd748d2c7489875202f1c6a15cba  apps/web/public/assets/home/product-collection/home-service-utilities.webp
e06e52c91424b41d5a9a2dc9018def4799c19a2e66ffff7124c8beebbd18649a  apps/web/public/assets/home/product-collection/home-service-utilities-480w.webp
def1c6ea64d32a6d19641688a9434bde4bd8d1236a6789af8f90a929dd5173d4  apps/web/public/assets/home/product-collection/home-service-utilities-768w.webp
aa14f9c0793c6e95cafbdd98840fc367227d0b998833beb9fef93d722302df93  apps/web/src/components/common/BrandLogo/BrandLogo.css
5d9175a208b2be50630fb544bbd06053aeeeff7bf0b01d55ce88ba931437f138  apps/web/src/components/common/LanguageSelector/LanguageSelector.css
df6eea21a6b0e3e05a2a87ccd7fec2ae0c02a82b3cbb3673c4ed797023b34fa0  apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx
9bfc91e5358f4e2a4d00ecb619a048fdd9918c512b5654419516391fb40e494d  apps/web/src/components/common/QuoteModal/QuickConsultationForm.css
c0699a69593d5ce737d8d830834428d915b119880b55ac29b21c1914221eb8bb  apps/web/src/components/common/QuoteModal/QuickConsultationForm.jsx
c8ee68d81f54f7889109e5af39c97dabb2c4a3c0fb48ec033cf877249363e176  apps/web/src/components/common/QuoteModal/quickSubmissionCopy.js
a7c5a32e90412a29ed6d38eb70930caa7c81380ef33c23e9673d3aadaf9751a6  apps/web/src/components/layout/Header/Header.css
bacfbe382d5bd493b02ae3a05cb4b21cd5d3fa5aa9dd5b7c52abc9f42185b1df  apps/web/src/components/layout/Header/Header.jsx
e43a8802588024122f3c122d74ef1857559403370c29fd89cc601242536871b8  apps/web/src/components/layout/MegaMenu/MegaMenu.css
e4a51f086d5f88a114100b4a817ff2493a8a4b08766c90a43c5d1328b0b4cb73  apps/web/src/components/layout/MobileMenu/MobileMenu.jsx
df2ebcc9193a998d9634fcfceb6da649a2fc477b3e20d0365d14858645541666  apps/web/src/context/ConsultationContext.jsx
e5559bdca157c913cf20351fee45edbcec78f7a559271d69271179452edb89ef  apps/web/src/context/LanguageContext.jsx
c600bf07d5351d3227b8de399df816d9e9df8d436b39d2682ad5fd52a8608738  apps/web/src/features/commerce/components/PremiumProductCard.jsx
279775a19547187d9b30f718f3dacf59cdc12b49a53917db8ec3417567c09f61  apps/web/src/features/commerce/product-detail/daily-tour/dailyTour.css
0ade83647fa4bb51ea9f65c8c19ab87aab15dc924e6b11444d427e14af9bf7c4  apps/web/src/features/commerce/product-detail/daily-tour/DailyTourExperience.jsx
bc3eac59764d68ea7cca0c4c96eb95b91f716500276b174fc923e1f1d5a49be6  apps/web/src/features/commerce/product-detail/golf/GolfExperience.jsx
80d7b8252e35646b0d65d7e118c9dbe9701991f6b1ee1de562e3c2d66004bc41  apps/web/src/features/commerce/product-detail/honeymoon.css
ec52554bbbc761dea5c698b1f7f23a5b6d49efe939cf3db19630326b39f1e241  apps/web/src/features/customer-account/accountCopy.js
791c89d0c001a38eebca2324dee85639a4c8617fb0c185c5a36e9029cdd42975  apps/web/src/features/customer-account/AccountDialog.jsx
e2bd11523576588f6540da7a9310d61d2ebf4929dea89b43a59d44c7eba79036  apps/web/src/features/customer-account/ChatPage.jsx
d7506e2188288ef32969e2819497001204a4363a979bb1da4e6af055c937bd4f  apps/web/src/features/customer-account/customerAccount.css
84d3d7860bf9ad8b90e0ddf85c9e3411d21968640b3e052ab6c3ad69354bd1e0  apps/web/src/features/customer-account/CustomerAccount.jsx
9b362e6dbdf99fb0e5d08b07732d19a218b552f815f347f1c59a179acde8f182  apps/web/src/features/customer-account/customerChat.css
74e43331829fa35bb4570f8cb38168a36b65615cad8aef903b400b6398cf86b6  apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css
4b5e1e87fd5b066fbf2e835f4eb2b86475b60db3bf979c50b0668b2727c11eec  apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx
6377257186465582dd360a3ed34d339ce6588f23c6bd107e756139534c448a99  apps/web/src/features/destinations/components/Hanoi/HanoiAwakeningHero/HanoiAwakeningHero.jsx
22dca3040b2b95603ef8388e25b2c2b4f0f40885896b68ae65b16a6dec2c4b09  apps/web/src/features/destinations/components/PhuQuoc/threeIslands.data.js
dea00310260bab56797225a87a078086fe3769039a8de85228fe65515dd10117  apps/web/src/features/destinations/components/PhuQuoc/ThreeIslandsWorld.css
d12c14af4a5bf6379d154556d0228c8ad2695e0f0c67cfd7fc877fa79286db93  apps/web/src/features/destinations/components/PhuQuoc/ThreeIslandsWorld.jsx
d8d8b09aeb980b99382fca5e9bd4d4a3650251324e8c90d7388dbcf42945f58c  apps/web/src/features/trip-center/tripCenter.css
ca50f341302f37893f0cc5b717703efecec5c409953db2bd94f9b9fb1387e1d7  apps/web/src/hooks/useNavbarScroll.js
33f6f56bed4148000320131f723cbb7cdfa061bc8e6071723f1d7bb1b7cfe915  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationAmbientEffects.css
c495ff7fa10135de700e0e30abd0e71a97cad0473be084117f159ad691103c1c  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationAmbientEffects.jsx
96528c38e15078bf8eb5178d4be541fbe2187dffbb35360302afd4a4c951704e  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.css
7fa6ec59890c31b26b1bee50b3f5afbce16c415c51cdec6a33fe113d5f88a01a  apps/web/src/pages/Home/sections/DestinationNavigation/DestinationNavigation.jsx
b530ad35973cf43d33a28205bbce7a9dd5e9317a9ac97e52ab6248e7c977160e  apps/web/src/pages/Home/sections/DestinationNavigation/destinationShowcaseData.js
88099780115daa739a95d91983ed84db5082a249fd1a2d73eef665814e684df7  apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.css
9d30b7b3f881bf709a0357e1207dac710a6c1c361c12be23838e7811290a72b3  apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx
c36ea87f8345c90d2c039a0530801823bcd486a6ab84b3b9c28735463b63b45b  apps/web/src/pages/Home/sections/ProductCollection/productCategories.js
2ea3050e1dbbe63f23df5412ea011f1ed553c3c27f0eed307be71321ebad214f  apps/web/src/services/consultationApiService.js
00616a0d3b357fed3725c7248c122c20505001eb8513d5af8130241ea8bbd331  apps/web/src/services/consultationAttempts.js
d52186e5126af984f7053c62b45edbe64422af47eb64d935d30e58017bbf9bf0  apps/web/src/services/consultationIntegration.test.js
a4815b32f1c7f39534278a6ed65e3548b507af6c46bb7b5ad1853777285890f9  apps/web/src/styles/variables.css
e11bccdeaf3f362423443ee8f64d69340c9ff157088291e63033f16e02efa757  docs/reports/web/WEB-HOME-02_REPORT.md
6732b8a88c18916943d1920735cc9dcc9c3a6f14481ff4a27c16c21a9034598f  docs/reports/web/WEB-HOME-DESTINATION-01_REPORT.md
6465540d9c2e2f89c9d8f851ef3c59d91825c7b042c88806f35d1ddcf51d445e  docs/reports/web/WEB-NAV-01_REPORT.md
a0d5f796e37ad8c517e893f550003333d2bbb7d941e5cce9af30c795691965ee  docs/reports/web/WEB-PQ-09_SIGNATURE_INTRO_REPORT.md
803c614aa708acd49f2b0f23d48cdc9e6668159a5481d32da668ce78399943ac  docs/reports/web/WEB-PQ-MOBILE-05_REPORT.md
c92ed1764ebb10a54140ce96d5d5f9e0de7fbac5544478d4268c4c057e43594d  docs/reports/web/WEB-PQ-MOBILE-06_REPORT.md
efeb0b206f2e1d00937a35cf996157ce595270953ecb2eba3aeeec231ea6c40f  docs/reports/web/WEB-PQ-MOBILE-07_REPORT.md
88f6073031282885e0a4ba6f055b46e0b967290ebc285e03a27faf392c4b4226  docs/reports/web/WEB-PQ-MOBILE-08_REPORT.md
150249662004255be0e55bb5c1a80ec25f0be2f66074aa88607d1bf983afd063  docs/reports/web/WEB-PQ-SIGNATURE-10_REPORT.md
```

---

## 6. Kết quả Build, Unit Tests, ESLint và Performance Governance

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| Toàn bộ Web Unit + Governance Tests (35 files) | **`223/223 PASS`** | `0` fail, `0` skipped (`620ms`) |
| `npm test` (consultation + localization) | **`46/46 PASS`** | `UNIT_EXIT=0` |
| `npm run test:perf` (`GOV-01..12` + media + PQ + itinerary) | **`42/42 PASS`** | `PERF_EXIT=0` |
| `npx eslint src --quiet` | **`0` lỗi** | `LINT=0` |
| Production build `VITE_MARKETPLACE_ENABLED=false` | **`PASS`** | `6.13s`, `index-Cny34BCT.js` (`397.36 kB` / `129.69 kB` gzip) |
| Production build `VITE_MARKETPLACE_ENABLED=true` | **`PASS`** | `5.85s`, `index-BFZdJPgk.js` (`398.80 kB` / `130.08 kB` gzip) |
| `HomeRoute` chunk | **`123.76 kB`** | `39.11 kB` gzip |
| `PhuQuocIslandUniverseScene` chunk | **`492.45 kB`** | `159.90 kB` gzip |
| Homepage FCP (`https://localhost:3443/`) | **`64ms`** | `11` slides, `17` ảnh, `0` broken, `hasDemoLabel: false` |
| Reduced Motion (`prefers-reduced-motion: reduce`, PQ `390×844`) | **`PASS`** | `ovX: 0`, `hasH1: true`, `prefersReduced: true` |

---

## 7. Lỗi phát hiện và đã sửa trong đợt này

| Mã | Mức độ | Mô tả | Nguyên nhân & Cách sửa | Xác minh |
|---|---|---|---|---|
| **WR02-01** | **P2** | Trên Tablet `768×1024`, mascot ZIZI che nút mũi tên `>` trong `.pa2-hero-controls` | `HeroBanner.css` line 568 đặt `padding-right: 0` ở `@media (max-width: 1060px)` → sửa thành **`padding-right: 88px`** | **`gap: +29px`** (`nextRight: 649`, `fabLeft: 678`), xem ảnh sau sửa |
| **WR02-02** | **P3** | React 18 console warning: `React does not recognize the fetchPriority prop` | 4 component dùng `fetchPriority=` camelCase → đổi sang **`fetchpriority=`** chữ thường (`PremiumProductCard.jsx`, `DailyTourExperience.jsx`, `GolfExperience.jsx`, `HanoiAwakeningHero.jsx`) | **`fetchPriorityWarnings: 0`** trên `/marketplace` & PDP |
| **WR02-03** | **P2** | Hero `.pa2-hero-copy::before` tạo mảng mờ xám trên nền trời cạnh chữ ngắn (`Huế`) | Đã gỡ hẳn pseudo-element, chuyển sang `text-shadow` ôm sát từng ký tự + bleed `.pa2-hero-mask` | Verified Desktop/Mobile (`Huế`, `Hà Nội`, `Phú Quốc`) |
| **WR02-04** | **P2** | Nút CTA Hero (`Khám phá Phú Quốc ↗`) khó đọc trên mặt biển sáng | Nâng cấp sang pill Champagne Gold + Deep Navy `#102E40` đồng bộ `Tư vấn ↗` | Verified Desktop/Mobile |
| **WR02-05** | **P3** | Pill dưới Hero còn hiển thị `11 điểm đến` / `11개 여행지` | Đã gỡ `.pa2-hero-active-hint` khỏi `HeroBanner.jsx/.css` | `hint: 0`, `txt: "Super EZ Tour"` |
| **WR02-06** | **P2** | Floating Chat FAB & cửa sổ `Tin nhắn tư vấn` chưa đồng bộ thương hiệu | Nâng cấp scoped trong `ChatPage.jsx` & `customerChat.css` (Admin `packages/ui/Chat.*` giữ nguyên) | Verified Desktop/Mobile VI |

---

## 8. Kết quả kiểm tra PC, Tablet, Mobile & Routes

- **Ma trận Responsive KO/VI (`16` viewports × `2` ngôn ngữ = `32` ô trên `/`):**
  - Desktop: `1920×1080`, `1536×864`, `1440×900`, `1366×768`, `1280×720`
  - Tablet: `1024×1366`, `820×1180`, `768×1024`, `1024×768`
  - Mobile: `430×932`, `412×915`, `390×844`, `375×667`, `360×800`, `360×640`, `320×568`
  - Kết quả: **`32/32` ô `ovX: 0`, `errors: []`**
- **20 Routes Customer (`https://localhost:3443/`):** `/`, `/marketplace`, `/destinations/da-nang{,/itinerary,/blog}`, `/destinations/phu-quoc{,/itinerary,/blog}`, `/destinations/ha-noi`, `/destinations/ha-long`, `/destinations/sa-pa`, `/destinations/ninh-binh`, `/destinations/hue`, `/destinations/nha-trang`, `/destinations/da-lat`, `/destinations/ho-chi-minh`, `/blog`, `/bookings`, `/consultation`, `/consultation/chat` → **`20/20` `HTTP 200`**, `0` broken images, `0` JS `pageerror` *(3 route `da-nang`, `phu-quoc/blog`, `da-lat` gặp timeout HMR tạm khi crawl liên tiếp đã được chạy lại và đều đạt `200`, `ovX: 0`, `broken: []`)*.
- **Tiền tệ theo ngôn ngữ (`/marketplace`, `12` cards):** **`KO → 원 (KRW)`** (`239,000원`, `285,000원`, `1,149,000원`), **`VI → ₫ (VND)`**.
- **PDP thực tế:** `/marketplace/products/tour-phu-quoc-3n2d-vi-tieu-va-bep-cho-duong-dong-0d1f9000e48777cefcd6cf81` → `ovX: 0`, `broken: []`, `fetchPriorityWarnings: 0`.

---

## 9. Bằng chứng Before / After (lưu ngoài repository)

Thư mục gốc: `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\`
- `WEB-RELEASE-02-EVIDENCE/home-768x1024-KO.png` *(BEFORE Tablet ZIZI đè nút `>`)* → `after-tablet-768x1024-controls.png` *(AFTER `gap: +29px`)*
- `WEB-RELEASE-02-EVIDENCE/home-320x568-VI.png`, `home-390x844-KO.png`
- `WEB-RELEASE-02-EVIDENCE/qa-recheck.json`, `qa-routes-final.json`, `qa-responsive.json`, `web-release-02.sha256`
- `WEB-HOME-02-EVIDENCE/states/`: `text-shadow-hue-{desktop,mobile}.png`, `text-shadow-hanoi-desktop.png`, `text-shadow-phuquoc-desktop.png`, `hero-cta-phuquoc-{desktop,hover,mobile}.png`, `hero-pill-no-count.png`, `chat-fab-{hover-desktop,mobile}.png`, `chat-window-vi-{desktop,mobile}.png`
- `WEB-NAV-01-EVIDENCE/`: bộ ảnh & video kiểm thử Navbar PA2 V2 `16/16` viewport.

---

## 10. Dependencies, Environment Variables và API liên quan

- **Không thêm dependency mới** vào `apps/web/package.json`.
- **Tên biến môi trường `VITE_*` được tham chiếu trong `apps/web`** *(không ghi giá trị bí mật)*:
  - `VITE_MARKETPLACE_ENABLED` *(Production bật `true`; đã build kiểm chứng cả `false` và `true`)*
  - `VITE_ENABLE_COMMERCE_PREVIEW` *(chỉ dev/preview, giữ tắt trên Production)*
  - `VITE_CATALOG_SYNTHETIC_INTAKE`, `VITE_CONSULTATION_SYNTHETIC`
  - `VITE_HANOI_SYNTHETIC_CONTACT_METHODS`, `VITE_HANOI_SYNTHETIC_INTAKE`, `VITE_HANOI_SYNTHETIC_POLICY`
  - `VITE_HONEYMOON_SYNTHETIC_INTAKE`, `VITE_HONEYMOON_SYNTHETIC_POLICY`
  - `VITE_PRIVATE_TOUR_SYNTHETIC_INTAKE`, `VITE_PRIVATE_TOUR_SYNTHETIC_POLICY`
- **API endpoints sử dụng:** `/api/health/ready`, `/api/v1/catalog/*`, `/api/v1/customer/session`, `/api/v1/customer/chat`, `/api/v1/consultation/*`, `/api/v1/bookings/*`.

---

## 11. Migration hoặc dữ liệu cần `ADMIN_AGENT` xử lý

- **`apps/web/` không có migration DB mới.**
- **Cảnh báo liên tầng:** Working tree hiện có file untracked `apps/api/migrations/054_consultation_session_scope.sql` (đã ghi trong `ACTIVE_TASKS.md` là live cùng `02b22b1`) và `apps/api/src/modules/leads/customer-link.ts` cùng một số thay đổi `apps/admin/*` / `apps/api/*` / `packages/ui/*`. `ADMIN_AGENT` cần kiểm tra trạng thái thực tế của `054` trên canonical DB và quyết định phạm vi commit cùng/riêng trước khi deploy.
- **Không** reset/seed DB, **không** publish Blog `DRAFT`, **không** bật Payment Gateway thật hoặc live transaction.

---

## 12. Giới hạn kiểm thử trung thực & Bước tiếp theo

- **Thiết bị vật lý iOS/Android & Safari WebKit:** `NOT TESTED` (kiểm thử thực hiện bằng Chromium headless emulation trên Desktop/Tablet/Mobile).
- **Tài khoản Customer đăng nhập thực tế:** `NOT TESTED` trên Production / localhost gateway trong phiên này (chỉ kiểm tra Guest công khai; không tạo lead/booking/thanh toán thật).
- **6 deep-link Island Universe (`#north-island`..`#hon-thom`) trên dev server:** trong lượt crawl tự động mới nhất, `#north-island` xác nhận render `bac-dao`, còn 5 hash kia chưa chờ kịp lazy overlay trên dev server Vite khi crawl liên tiếp (`ovX: 0`, `0` lỗi JS). Bằng chứng live Production 6/6 world + `60/60` Map Return round-trips trước đó đã được xác nhận trong `WEB-PQ-SIGNATURE-10` (`180bf9c`). `ADMIN_AGENT` nên mở kiểm tra lại `#hon-thom` và `#three-islands` trên Production sau deploy.
- **Ghi chú UI nhỏ (P3, không chặn phát hành):** Bubble lời chào ZIZI `"Bạn cần hỗ trợ chuyến đi? ×"` khi tự bật tạm che cụm `03 / 11` và `< >` ở góc dưới phải cho tới khi khách nhấn `×`.
- **Trạng thái dừng chỉnh sửa:** `WEB_AGENT` **ngừng sửa source** tại đây để `ADMIN_AGENT` tiếp nhận đúng SHA-256 manifest trên, đối chiếu, commit, push `origin/main` và deploy Production.

---

**Kết luận bàn giao:** **`WEB_RELEASE_READY_FOR_ADMIN_DEPLOY`**

### ADMIN-RELEASE-03 · đối chiếu cuối
90/90 tệp khớp manifest gốc. Đã sửa lỗi sao chép hai digest cruises-480w và ticket-voucher ở trên. Bổ sung tránh che điều hướng Hero sau bàn giao.

beb068a632d1315c13a4a9edb94d1525c5d671412a3613f3e46214581be9ace7  apps/web/src/components/layout/FloatingActions/FloatingActions.jsx
