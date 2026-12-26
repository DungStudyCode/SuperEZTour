# WEB-GLOBAL — Unified Language & Automatic Currency

**Ngày:** 2026-12-20  
**Trạng thái:** **`WEB_GLOBAL_UNIFIED_LANGUAGE_CURRENCY_READY_FOR_OWNER_REVIEW`** (chờ Product Owner nghiệm thu; chưa commit/push/deploy).

## 1. Removed Currency Selector Inventory (Customer Web)

| Tệp | Thành phần đã loại bỏ | Hành vi thay thế |
|---|---|---|
| `apps/web/src/components/layout/Header/Header.jsx` | Mục `표시 통화/Tiền tệ`, `언어에 따라 자동 설정/Tự động theo ngôn ngữ`, nút chọn `KRW`/`VND`, gọi `setCurrency` | Shared `<LanguageSelector variant="header" />` (`Globe + KO/VI + Chevron`, dropdown chỉ có `한국어` / `Tiếng Việt` + checkmark) |
| `apps/web/src/features/commerce/product-detail/daily-tour/DailyTourRequest.jsx` | Nút `.curr-btn` chuyển đổi thủ công `KRW ↔ VND` | Tự động dùng `currency` từ `useLanguage()` (`KO → KRW`, `VI → VND`) |
| `apps/web/src/features/commerce/product-detail/daily-tour/DailyTourExperience.jsx` | State `currency` độc lập và callback `onCurrency` | Suy diễn trực tiếp `const currency = l === 'ko' ? 'KRW' : 'VND'` |
| `apps/web/src/features/my-trip/DailyTourConfiguration.jsx` | `<select name="currency">` (`KRW`/`VND`) trong form chỉnh sửa Daily Tour | Tự động tính estimate theo `locale === 'ko' ? 'KRW' : 'VND'` khi người dùng lưu cấu hình mới |

- **Admin & Backend:** Giữ nguyên hoàn toàn (`apps/admin/src/features/products/accommodation/pricing/SurchargeAndSimulatorTabs.tsx`, `apps/api/src/modules/catalog/currency.ts`, `apps/api/src/modules/admin/routes.ts`).

## 2. Shared Language Selector Implementation

- **Component dùng chung duy nhất:** `apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx` + `.css`.
- **Tích hợp toàn bộ Header variants:**
  - `Header.jsx` (`variant="header"`)
  - `DestinationHeader.jsx` Desktop (`variant="destination"`) & Mobile drawer (`variant="inline"`) — bảo toàn `handleLanguageChange` giữ nguyên `scrollY`
  - `MobileMenu.jsx` (`variant="inline"`)
- **UI & Accessibility:**
  - Trigger: `Globe2` + `KO`/`VI` + `ChevronDown` (không hiển thị mã tiền tệ).
  - Dropdown: chỉ `한국어` và `Tiếng Việt` kèm icon checkmark trên mục đang chọn.
  - Hỗ trợ `ArrowUp/ArrowDown/Home/End/Escape`, trả focus về trigger, click ngoài/blur ngoài đóng menu, mục chạm `>= 40–42px`, tôn trọng `prefers-reduced-motion`.

## 3. Single Source of Truth & Legacy Preference Handling

- **`apps/web/src/features/commerce/displayCurrency.js`**:
  - `displayCurrency(locale)` luôn trả `'KRW'` cho `'ko'` và `'VND'` cho `'vi'`. Không còn bất kỳ manual override nào có thể tạo ra trạng thái `KO + VND` hoặc `VI + KRW`.
  - `clearLegacyCurrencyPreference()` tự động dọn `superez_currency`, `superez_display_currency`, `preferredCurrency`, `currencyMode` trên cả `localStorage` và `sessionStorage` khi tải module và khi đổi ngôn ngữ. Không đụng chạm dữ liệu giao dịch, booking hoặc My Trip.
  - `selectCurrency()` giữ vai trò no-op tương thích ngược (chỉ gọi dọn key cũ, không ghi preference thủ công).
- **`apps/web/src/context/LanguageContext.jsx`**:
  - Loại bỏ `setCurrency` khỏi context value; giữ `currency: displayCurrency(language)` và `currencyRevision` để re-render khi `/api/v1/catalog/currency` tải xong chính sách tỷ giá.

## 4. Global Price Synchronization Matrix

| Khu vực | Trạng thái | Cơ chế đồng bộ |
|---|---|---|
| Homepage / Destination / Discovery | PASS | `useLanguage` + `displayCurrency(locale)` |
| Marketplace Listing & Price Filters | PASS (đã gia cố) | `moneyText` / `filterThreshold` / `comparablePrice` + re-sync khi `currencyRevision` tăng sau khi policy tải xong |
| Commerce Gateway / Cards | PASS | `formatCatalogPriceAmount` qua `displayCurrency(locale)` |
| Daily Tour PDP & Request | PASS | Đã bỏ `.curr-btn`; tự đổi `₩98,000` (KO) ↔ `1.690.000 ₫` (VI) không cần reload |
| Private Tour PDP | PASS | `usePublicTourPricing` query `?currency=` theo `displayCurrency(locale)` + `AbortController` |
| Honeymoon PDP | PASS | `currency = displayCurrency(l)`, quote key gắn `currency` |
| Golf PDP | PASS | `moneyText` + `catalogPaths.golfEstimate(..., displayCurrency(locale))` |
| Accommodation PDP | PASS (đã gia cố) | `AccommodationPricingPanel.jsx` chuyển catalog/quote/average/nightly qua `moneyText(..., quote.currency, locale, 1, product.id)` |
| My Trip & Summary | PASS | `convertedItem` theo `targetCurrency = displayCurrency(locale)` + drift check theo `targetCurrency` |
| Daily Tour Config trong My Trip | PASS | Đã bỏ `<select name="currency">`; giữ nguyên dữ liệu item/giao dịch đã lưu đến khi khách lưu cấu hình mới |
| Customer Account & Request History | PROTECTED | Không tự ý đổi hoặc xóa đơn vị tiền tệ của lịch sử yêu cầu/giao dịch đã xác lập |

## 5. Kết quả xác minh

- **Tests:** `15/15 PASS` (`currency.test.js`, `performanceGovernance.test.js`, `dailyTourModel.test.js`), bao gồm test khóa `KO → KRW` / `VI → VND` ngay cả khi chèn lại `superez_currency` cũ.
- **Dual Production Builds:** `VITE_MARKETPLACE_ENABLED=false` PASS & `VITE_MARKETPLACE_ENABLED=true` PASS (`✓ built in 10.34s`).
- **Live Chrome Verification (`https://localhost:3443`):**
  - Legacy conflict (`superez_language='ko'`, `superez_currency='VND'`, `preferredCurrency='VND'`, `sessionStorage.superez_currency='VND'`): sau reload cả 3 key tiền tệ đều `null`, `lang='ko'`, trigger `KO`.
  - Header Dropdown (KO & VI): chỉ 2 option `한국어` / `Tiếng Việt` kèm checkmark, `hasForbiddenCurrencyUI: false`.
  - Keyboard: `ArrowDown` focus `한국어`, `Escape` đóng và trả focus về trigger.
  - Daily Tour PDP (`DT-DAD-0005`): `hasCurrBtn: false`, KO `성인 1인 기준 ₩98,000` ↔ VI `Giá từ / người lớn 1.690.000 ₫`.
  - DestinationHeader (`/destinations/phu-quoc`): `yBefore: 1050 → yAfter: 1050` (`delta = 0`), `langAfter: "vi"`.
  - Tablet `768×1024` & Mobile `390×844`: `overflowX = 0`, `optionCount = 2`, `hasCurrUI = false`.
- **Artifact Screenshots (ngoài repo):** `wg-lang-header-ko-1440.png`, `wg-lang-header-vi-1440.png`, `wg-lang-marketplace-ko-1440.png`, `wg-lang-marketplace-vi-1440.png`, `wg-lang-dailytour-vi-1440.png`, `wg-lang-dailytour-ko-1440.png`, `wg-lang-destheader-ko-1440.png`, `wg-lang-tablet-768.png`, `wg-lang-mobile-390.png`.
- **Known Limitations:** Kiểm thử thực hiện trên Chrome headless/emulation; thiết bị vật lý (iPhone/iPad Safari, Android Chrome) giữ trạng thái `NOT TESTED`. Khi backend `/api/v1/catalog/currency` chưa sẵn sàng, giá giữ nguyên mệnh giá gốc trung thực (không tự tạo tỷ giá).

## 6. Source Files Changed

- `apps/web/src/components/common/LanguageSelector/LanguageSelector.jsx` (mới)
- `apps/web/src/components/common/LanguageSelector/LanguageSelector.css` (mới)
- `apps/web/src/features/commerce/displayCurrency.js`
- `apps/web/src/context/LanguageContext.jsx`
- `apps/web/src/components/layout/Header/Header.jsx`
- `apps/web/src/components/layout/MobileMenu/MobileMenu.jsx`
- `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx`
- `apps/web/src/features/commerce/product-detail/daily-tour/DailyTourRequest.jsx`
- `apps/web/src/features/commerce/product-detail/daily-tour/DailyTourExperience.jsx`
- `apps/web/src/features/my-trip/DailyTourConfiguration.jsx`
- `apps/web/src/features/commerce/product-detail/accommodation/AccommodationPricingPanel.jsx`
- `apps/web/src/pages/Marketplace/Marketplace.jsx`
- `apps/web/src/features/commerce/pricing/currency.test.js`
