# WEB-PQ-09 — PA3 Signature Destination Cinematic Intro (6 Island Universe Worlds)

- **Trạng thái:** **`WEB_PQ_09_SIGNATURE_DESTINATION_READY_FOR_OWNER_REVIEW`** (Chưa push / chưa deploy Production)
- **URL Localhost (6 World):**
  - `https://localhost:3443/destinations/phu-quoc#north-island` (`01/08` · `BẮC ĐẢO` / `푸꾸옥 북부` / `North Phu Quoc`)
  - `https://localhost:3443/destinations/phu-quoc#west-coast` (`01/08` · `TRUNG TÂM & TÂY ĐẢO` / `푸꾸옥 중부 & 서부` / `Central & West Coast`)
  - `https://localhost:3443/destinations/phu-quoc#east-island` (`01/07` · `ĐÔNG ĐẢO` / `푸꾸옥 동부` / `East Phu Quoc`)
  - `https://localhost:3443/destinations/phu-quoc#south-island` (`01/10` · `NAM ĐẢO` / `푸꾸옥 남부` / `South Phu Quoc`)
  - `https://localhost:3443/destinations/phu-quoc#three-islands` (`01/09` · `CỤM 3 ĐẢO` / `푸꾸옥 3섬` / `Three Islands`)
  - `https://localhost:3443/destinations/phu-quoc#hon-thom` (`01/10` · `HÒN THƠM` / `혼똠섬` / `Hon Thom`)
- **Bằng chứng ngoài repo:** `WEB-PQ-09-EVIDENCE/index.html` và `WEB-PQ-09-EVIDENCE.zip`

## 1. Kiến trúc & File thay đổi
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/islandSignature.config.js`: Cấu hình chính thức 6 khu vực KO/VI + eyebrow `SUPER EZ TOUR · ISLAND COLLECTION` + timeline thuần hàm deterministic `0–100%`.
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/signaturePaths.generated.js`: 6 chữ ký SVG thư pháp vector từ **Great Vibes (SIL OFL 1.1)** — 0 font mạng, 0 FOUT, có pen-lift giữa các từ & nét vuốt flourish cuối.
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/IslandHandwrittenSignature.jsx`: Render mặt nạ `<mask>` viết từng nét theo `stroke-dashoffset` ghi trực tiếp DOM via ref (0 React re-render mỗi pixel).
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/IslandSignatureIntro.jsx` & `.css`: Shared intro dùng chung gắn thẳng vào `.xxx-scroller` hiện hữu của từng World (`--isig-vh` đồng bộ `scroller.clientHeight`, thanh tiến độ dùng đúng số chương thực tế từng World, tách riêng opacity chữ/scrim giữ ảnh nền `100%` tại `p=100%`).
- `apps/web/src/features/destinations/components/PhuQuoc/signatureIntro/islandSignature.test.js`: Unit test `PQ09-01..03`.
- Tích hợp vào đủ 6 World: `NorthernIslandWorld.jsx`, `WestCoastWorld.jsx`, `EastIslandWorld.jsx`, `SouthIslandWorld.jsx`, `ThreeIslandsWorld.jsx`, `HonThomWorld.jsx` (bảo toàn 100% scene nội dung phía sau).

## 2. Kết quả kiểm thử
- **Unit & Governance:** `22/22` tests (gồm `PQ09-01..03` + cả 6 World) & `42/42` perf/governance (`GOV-01..12`) **PASS**.
- **ESLint:** `0` lỗi / `0` cảnh báo.
- **Production Build:** **PASS (`12.87s`)**.
- **Chrome thực tế:**
  - 6/6 World VI (`progBottomGap: 50–51px`, `ovX: 0`, `imgOk: true`) & 6/6 World KO đúng chuẩn.
  - Dừng cuộn giữa nét: **`frozen: true`**; cuộn ngược: **`reversed: true`**.
  - `14/14` viewport (`2560`→`320px`): **`ovX: 0`, `scOvX: 0`, `pbGap: 40–89px`**.
  - Đã kiểm tra trực quan và sửa 3 lỗi thật: `bac-dao-100.png` tối Navy (sửa opacity), đáy `progress-bar` lệch `-10px` trên `trung-tam-tay` (sửa `--isig-vh`), và mảnh nét trái `(` của chữ hoa `S/T/I/H` trên `Great Vibes` (mở rộng `<mask>` bounds + strokeWidth).
  - **Giới hạn trung thực:** Chưa kiểm thử thiết bị điện thoại vật lý iOS/Android & Safari WebKit; chưa deploy Production.
