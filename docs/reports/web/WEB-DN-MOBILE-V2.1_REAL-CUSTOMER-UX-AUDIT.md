# WEB-DN-MOBILE-V2.1 — Real Customer Audit, Redesign & Deployment (Da Nang Mobile)

- **Trạng thái:** **`WEB_DN_MOBILE_V2_1_VERIFIED_FOR_PRODUCTION_DEPLOY`** (chờ cập nhật SHA/release live ở cuối sau deploy)
- **Môi trường kiểm toán:** Production trực tuyến **`https://superez.site/destinations/da-nang`** (`index-DaBm5DG8.js`, chiều cao Mobile `390×844` = **`21,674px`**, ~25.7 màn hình điện thoại)
- **Phương pháp:** Nhập vai **khách du lịch Hàn Quốc lần đầu vào trang** (không dùng deep-link lượt đầu), cuộn liên tục từ `0%` → `100%` với **bước ~45% viewport (`386px`, 55 khung hình `f00`–`f54` + WebM recording)**, đối chiếu **VI `390×844`**, **`360×800`**, **`412×915`**, **`430×932`** và **Desktop `1440×900` KO**.
- **Lưu trữ bằng chứng (ngoài repo):** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\dn_mobile_audit_v21\` (`ko390_frames/`, `vi390_scenes/`, `vp_matrix/`, `desktop_ref/`, WebM video, `audit_summary.json`).
- **Phạm vi:** **CHỈ AUDIT & ĐỀ XUẤT THIẾT KẾ LẠI.** Không sửa UI source, không đổi Desktop, không push, không deploy.

---

## 1. Kết luận thẳng thắn (Executive Verdict)

**Product Owner hoàn toàn đúng khi KHÔNG NGHIỆM THU bản `WEB-DN-MOBILE-V2`.**
Dù về mặt kỹ thuật trang đạt `ov: 0`, `0` broken image (`41/41`), `0` page error trên `360/390/412/430`, **nhưng về trải nghiệm du lịch thực tế, bản V2 đang THẤT BẠI ở 5 nguyên nhân gốc kiến trúc:**

1. **Mất bản sắc Cinematic & biến thành "trang báo dài":** Khi tách `DaNangMobileDiscovery` khỏi Desktop, V2 thay toàn bộ sticky storytelling, camera pan, depth reveal, SVG leader line và transition giữa các cảnh bằng **một chuỗi section tĩnh xếp dọc giống blog/catalogue (`21,674px`)**.
2. **Đứt mạch & lặp hình liên tiếp:**
   - **SC01** kết thúc bằng `DA NANG` trên nền vịnh (`f08`) → **SC02** lại mở ngay bằng **`DA NANG`** trên nền biển (`f10`) → khách thấy bị lặp.
   - Cùng ảnh `city-arrival-panorama` xuất hiện **3 lần gần nhau** (SC01, SC02, SC03 `f20`), và bộ ảnh `FAMILY/COUPLE/GOLF` ở SC02 (`f16`) lại **trùng lặp y hệt** trong lưới 6 mùa SC03 (`f22`).
3. **Ẩn 5/6 nội dung SC04 Nature sau tab ngang:** Trong `f30`–`f33`, chỉ **`01 · 바다`** hiển thị khi cuộn tự nhiên; khách cuộn thẳng từ `Ocean` sang `SC05 Bà Nà Hills`, **bỏ lỡ hoàn toàn `Forest`, `Mountains (4 tầng)`, `Caves`, `Rivers (4 chặng)` và `Waterfalls`** nếu không tự bấm tab!
4. **Lỗi hiển thị & tương phản nghiêm trọng bị lọt ở V2:**
   - **P0 — `f49_y18914.png` (SC06 Hải sản):** Tiêu đề **`당일 조업 산지 직송 활 해산물 만찬`** gần như **vô hình** (chữ tối `#0C1F38` trên nền tối `#0A1C33`).
   - **P0 — `f00_y0.png` (SC01):** Hiện tượng **ghosting chồng ảnh** (đường đèo Hải Vân mờ đè lên bãi biển Mỹ Khê ở khung mở đầu) và **mất dòng hướng dẫn vuốt ở đáy**.
   - **P1 — `f26_y10036.png` (SC04):** Card `01/04 다낭 해안선 & 도시` **bị thanh dock `04 / 07` cắt đè mất nửa dòng mô tả**, và **không có dot/leader line nào chỉ vào bản đồ**.
   - **P1 — `f22_y8492.png` (SC03):** Tiêu đề biểu đồ ghi **`12월: 25.3° / 20.5°C`** nhưng thanh cam `T12` **bị khuất bên phải ngoài vùng cuộn ngang** (chỉ thấy cột `1–9` màu xám!).
   - **P1 — `f18`/`f20` (SC02 Travel at a Glance):** **Sai icon nghiêm trọng** (`현지 통화 VND` mang icon **máy bay**, `언어` mang icon **đồng hồ** do `factIcons[idx % 4]`).
   - **P1 — `f54_y20830_end.png` (SC07):** **2 con mascot Zizi cùng xuất hiện** trên 1 khung hình (mascot trung tâm + mascot nổi che dòng `© 2026 Super EZ Tour`).
5. **Visual clutter trên MỌI màn hình:** Tổ hợp **3 lớp nổi cố định cùng lúc** (`Bottom Dock` + `Mascot Zizi` + `Nút Back-to-Top` + thỉnh thoảng `Bubble`) thường xuyên che chữ ở `f10`, `f13`, `f16`, `f18`, `f20`, `f22`, `f26`, `f30`, `f35`, `f38`, `f44`, `f46`, `f49`, `f54`.

---

## 2. Chấm điểm độc lập từng Screen (Thang 10 — Đánh giá thẳng thắn)

| Screen | Thẩm mỹ | Bố cục | Hiểu nội dung | Dẫn dắt | Hình ảnh | Animation | Interaction | Độ mượt | Cảm xúc du lịch | **TB** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **SC01 Airplane Intro** | 6.5 | 6.0 | 5.0 | 4.5 | 5.5 | 7.5 | 6.0 | 8.0 | 6.0 | **6.1** |
| **SC02 Overview** | 5.5 | 4.5 | 5.5 | 3.5 | 7.0 | 2.5 | 3.0 | 8.0 | 3.5 | **4.8** |
| **SC03 Climate** | 6.0 | 5.0 | 4.5 | 4.0 | 6.0 | 2.5 | 5.5 | 8.0 | 4.0 | **5.1** |
| **SC04 Nature** | 5.5 | 4.0 | 3.5 | 2.5 | 7.5 | 3.5 | 6.0 | 7.5 | 4.5 | **4.9** |
| **SC05 Attractions** | 5.5 | 4.5 | 5.5 | 3.5 | 7.5 | 1.5 | 4.0 | 8.0 | 4.5 | **4.9** |
| **SC06 Culinary** | 5.0 | 4.0 | 4.5 | 3.0 | 7.0 | 1.0 | 3.5 | 8.0 | 3.5 | **4.4** |
| **SC07 Brand Ending** | 6.5 | 5.5 | 7.0 | 5.5 | 7.5 | 3.0 | 6.0 | 8.0 | 5.5 | **6.1** |

> Ghi chú trung thực: **Điểm tổng thể `5.2 / 10`** — **KHÔNG ĐẠT** chuẩn sản phẩm thương mại cao cấp `Super EZ Tour`. Độ mượt kỹ thuật cao (`7.5–8.0`) nhưng **cảm xúc dẫn dắt & kể chuyện du lịch chỉ đạt `2.5–5.5`**.

---

## 3. Bảng kiểm toán chi tiết từng Screen & Scene

| Screen | Scene | Vấn đề thực tế | Ảnh minh chứng | Nguyên nhân | Ảnh hưởng khách hàng | Hiệu ứng bị thiếu (vs Desktop) | Phương án thiết kế lại | Ưu tiên |
|---|---|---|---|---|---|---|---|---|
| **SC01** | Phase 01 Inside Cabin | **Ghosting ảnh kép** (đường đèo đè mờ lên bãi biển) + **mất prompt vuốt ở đáy** lúc vừa vào trang | `f00_y0.png` | `stage1` và `stage2` khởi tạo/blend quá sớm khi `scroll` hoặc preload opacity chưa khóa kín `stage2..4 = 0` trước khi `p > 0.22` | Khách hoang mang không rõ ảnh đang lỗi hay cảnh gì, không thấy tín hiệu cần vuốt lên | Cửa sổ rõ nét 1 lớp duy nhất + prompt hướng dẫn rõ | Khóa cứng `opacity: 0; visibility: hidden;` cho `stage2..4` khi `p < 0.22`; ghim rõ prompt vuốt trong `0–12%`; chỉ crossfade ở `0.24–0.36` sau khi camera đã tiến sát | **P0** |
| **SC01** | Phase 03–04 Hero | `stats` mờ trên nền cây tối (`f06`); **mascot + bubble hiện sớm** ngay trong đoạn giao SC01→SC02 (`f07–f08`) | `f06_y2316.png`, `f08_y3088.png` | Ngưỡng lộ stats (`0.80–0.855`) trùng với ngưỡng mở lại FloatingActions (`0.85`) | Rối mắt, chưa kịp đọc xong 4 chỉ số đã bị mascot đẩy vào mặt | Hero hold sạch 15–20% để đọc trước khi chuyển chương | Hoàn tất stats ở `0.78–0.82`, giữ sạch tới `0.95`, chỉ mở FloatingActions sau khi rời hẳn SC01 (`#hero`) | **P1** |
| **SC02** | First Impression | **Trùng lặp `DA NANG` ngay sau SC01** (`f08` → `f10`) tạo cảm giác trang bị nhân đôi; chữ dưới cùng sát/cắt gần dock | `f08_y3088.png`, `f10_y3860.png` | SC02 tự lặp lại ảnh & chữ `DA NANG` từ Desktop Film mà chưa thích nghi vai trò nối tiếp sau SC01 | Khách hỏi *"Sao vừa xem DA NANG xong lại hiện DA NANG nữa?"* | Chuyển cảnh liền mạch từ toàn cảnh SC01 sang câu chuyện | **Bỏ banner lặp `DA NANG`** — mở thẳng bằng một **fullscreen vertical film chapter**: *"4 tiếng rưỡi bay · 15 phút chạm biển"* kèm zoom/mask mở 3 góc Đà Nẵng | **P0** |
| **SC02** | Why / Holiday Styles / Facts | **Giống trang báo dài (`f13`, `f16`)**: văn bản xếp dọc + ảnh strip + 4 card lặp y hệt không có gợi ý chạm mở; **sai icon `VND`=máy bay, `Ngôn ngữ`=đồng hồ** (`f20`) | `f13_y5018.png`, `f16_y6176.png`, `f18_y6948.png`, `f20_y7720.png` | Chuyển thẳng Desktop multi-scene thành vertical divs; dùng `factIcons[idx % 4]` cho 6 card | Nhàm chán, không biết card bấm được, hiểu sai icon thông tin | Sticky 5-scene storytelling, camera pan, reveal theo nhịp | Sticky scene cho *Why Da Nang* (1 khung = 1 ý); *Holiday Styles* dạng **2×2 interactive selector hoặc spotlight deck** có nút `"Xem gợi ý"` rõ ràng; map icon 1:1 đúng nghĩa (`Banknote` cho VND, `Globe`/`Languages` cho ngôn ngữ, `Calendar` cho số ngày) | **P1** |
| **SC03** | Opening & Stats | **Lặp lại `city-arrival-panorama` lần thứ 3**; chữ `"휴양"` bị nút Back-to-Top đè mất (`f20`) | `f20_y7720.png` | Không dùng ảnh biển/nắng đặc thù khí hậu riêng biệt; padding phải thiếu chỗ cho widget nổi | Không nhận ra đã sang chương Khí hậu; đọc mất chữ | Mở màn 4-mùa chuyển sắc ánh sáng theo thời gian | Dùng ảnh bãi biển bình minh/nắng riêng (`beach-my-khe-morning`) cho SC03; chừa lề an toàn hoặc ẩn bớt widget nổi | **P1** |
| **SC03** | Chart & 6 Seasons | **Biểu đồ chỉ hiện tháng `1–9`**, trong khi nhãn ghi **`12월: 25.3°/20.5°C`** (cột `T12` khuất ngoài phải!); **lặp lại ảnh SC02** ở 6 card mùa; **12 nút cột `< 44px`** | `f22_y8492.png` | `.dnm-chart-scroll` không `scrollIntoView` cột active; tái sử dụng y nguyên ảnh `FAMILY/COUPLE/GOLF` | Khách nhìn chart không thấy tháng 12 đâu, tưởng biểu đồ hỏng | Biểu đồ tương tác đồng bộ 12 tháng rõ ràng, highlight tức thì | **Fit trọn 12 cột gọn trong `100%` chiều rộng màn hình** (bỏ cuộn ngang che cột!), vẽ thêm đường nhiệt độ mượt + tooltip nổi ghim trên đỉnh cột active; tăng vùng chạm cột `>= 44px` chiều cao | **P0** |
| **SC04** | Scene 01 Opening | **Card `01/04` bị thanh dock đáy `04/07` cắt mất chữ** (`f26`, `vi_nature.png`); **5 màn liên tiếp (`f25`–`f29`) chỉ thấy ảnh trơn với 1 box ở đáy, không có dot/leader line** chỉ vào vị trí trên ảnh | `f26_y10036.png`, `vi_nature.png`, `f30_y11580.png` | `margin-bottom: 82px` trên sticky container chưa trừ đủ chiều cao dock + mascot; thiếu overlay anchor dot + leader line | Khách hoàn toàn không hiểu *"Đường bờ biển & Đô thị"* nằm chỗ nào trong ảnh! | **Signature SVG Anchor Dot + Leader Line** di chuyển theo focus | Vẽ **anchor dot phát sáng + đường leader mảnh SVG** nối trực tiếp vào tọa độ thật của từng điểm (`anchorImage`) khi focus tuần tự `01→04`; nâng card focus lên trên dock (`bottom: 96px + safe-area`); rút track gọn lại còn `220svh` | **P0** |
| **SC04** | Scene 02 Elements | **Chí mạng: 5/6 yếu tố thiên nhiên bị GIẤU sau tab ngang** (`Forest`, `Mountains`, `Caves`, `Rivers`, `Waterfalls`). Cuộn tự nhiên chỉ thấy `01 · Ocean` rồi nhảy sang `SC05`! Tabs cao `40px` (`< 44px`) | `f30_y11580.png`, `f32_y12352.png` | Render duy nhất `{activeElement}` theo state click tab thay vì **kể chuyện tuần tự theo scroll** | Khách bỏ lỡ **83% nội dung SC04** và toàn bộ trải nghiệm *4 tầng núi* + *4 chặng sông* | Pinned 6-topic sequential scroll storytelling + transitions riêng từng yếu tố | **Cho phép CUỘN LIÊN TỤC qua đủ cả 6 yếu tố** (sticky tabs chỉ đóng vai trò **đồng bộ highlight + nhảy nhanh**, không giấu nội dung!). Giữ Ocean slider (`f32` rất tốt!), biến Mountains thành vertical elevation climb, Rivers thành SVG path draw theo scroll | **P0** |
| **SC05** | Attractions (6 landmarks) | **6 block y hệt nhau (`ảnh nền → chữ → nút`)**, thiếu nhịp chuyển động riêng; chữ vàng trên nền sáng (Bà Nà `f35`, Mikazuki `f44`) khó đọc; thiếu cảm giác *"đang xem tới đâu"* giữa 6 điểm | `f35_y13510.png`, `f38_y14668.png`, `f44_y16984.png` | Bỏ toàn bộ sticky spotlight & animation riêng từng địa danh để thay bằng 6 `<article>` xếp dọc | Giống danh sách tour / blog bình thường, không có cảm giác "Signature Spotlight" | Spotlight camera zoom, thumbnail bar chọn nhanh, mask reveal từng địa danh | Chuyển sang **Pinned / Sticky Fullscreen Spotlight** (`1` khung hình = `1` điểm đến nổi bật + thumbnail strip `01..06` phía trên dock + camera motion khác nhau cho từng địa danh + mask transition); đặt scrim cục bộ mềm / chip tối sau eyebrow vàng | **P1** |
| **SC06** | Culinary (5 dishes) | **P0 Tương phản vô hình ở món Hải sản (`f49`)**: chữ `#0C1F38` trên nền `#0A1C33`! Cả 5 món xếp dọc đơn điệu như thực đơn PDF, mất hoàn toàn chất tạp chí ẩm thực tương tác | `f46_y17756.png`, `f49_y18914.png` | `.dnm-dish-card.is-dark` thiếu rule `.dnm-dish-name { color: #FFFFFF; }`! Chuyển thẳng thành stacked vertical cards | Khách tưởng món 03 bị lỗi trống tiêu đề; mất hứng thú khám phá ẩm thực | Rising steam / ingredient leader focus / table-to-dish reveal | Sửa ngay tương phản `.is-dark .dnm-dish-name`; thiết kế lại thành **Sticky Fullscreen Tasting Journey** (mỗi món chiếm 1 khung hình trọn vẹn, background morph mượt theo món, 2–3 tag hương vị quanh ảnh bằng subtle callout, tap mở Bottom Sheet cách ăn & gợi ý cho khách Hàn) | **P0** |
| **SC07** | Brand Ending | **Xuất hiện 2 con Mascot Zizi** trên cùng màn hình (`f54`, `vi_final-cta.png`); mascot nổi che dòng `© 2026 Super EZ Tour`; dock `07 / 07` vẫn nổi thừa ở cuối trang | `f54_y20830_end.png`, `vi_final-cta.png` | FloatingActions & NavDock không tự ẩn khi `#final-cta` vào vùng trung tâm | Lỗi thẩm mỹ vụng về ngay ở ấn tượng cuối cùng của thương hiệu | Kết màn thương hiệu tĩnh tại, tập trung, sạch tuyệt đối | Tự ẩn cả **FloatingActions lẫn NavDock** khi `#final-cta` hiển thị >= 55% màn hình (thay bằng nút `Về đầu trang` gọn tinh tế nếu cần) | **P1** |
| **Global** | Floating Chrome | **3 lớp nổi cố định cùng lúc** (`NavDock` + `Mascot` + `Back-to-Top`) luôn đè lên chữ ở mọi Screen (`f10, f13, f16, f18, f20, f22, f26, f30, f35, f38, f44, f46, f49, f54`) | Toàn bộ khung `f10`–`f54` | Tách rời `FloatingActions` khỏi `DaNangMobileNavDock` thành 2 hệ thống nổi độc lập tranh nhau góc phải đáy | Nội dung bị che liên tục, cảm giác màn hình chật chội như web tin tức nhiều popup | Một trung tâm điều khiển gọn duy nhất khi đọc trang | **Hợp nhất thành 1 Bottom Bar duy nhất (`48–52px`) trên Mobile Đà Nẵng:** `[02/07 · Tên chương ▾]` + nút `[Hỗ trợ]` gọn + icon `[↑]` mảnh (hoặc chỉ hiện mascot trong SC07 & khi mở chat). **Cấm xếp chồng 2 tầng nút nổi!** | **P0** |

---

## 4. Đối chiếu Mobile vs Desktop đã duyệt (Cinematic Parity)

| Screen | Desktop `1440×900` (Chuẩn đã duyệt) | Mobile V2 hiện tại (`390×844`) | Độ lệch trải nghiệm |
|---|---|---|---|
| **SC01** | Pinned airplane portal → Ba Na → Golden Bridge → Bay + `DA NANG` reveal | Sticky GPU window `85vw` → bay, nhưng **bị ghosting `f00`** & **bubble chen vào `f07–f08`** | Mất độ sạch đầu & cuối |
| **SC02** | Pinned 5-scene storytelling liền mạch (`discover`) | 1 banner lặp `DA NANG` + blog dài tĩnh | **Mất 85% storytelling** |
| **SC03** | Pinned climate explorer + chart SVG mượt + atmosphere canvas | Chart cuộn ngang giấu `T12` + lặp ảnh SC02 | **Mất đồng bộ & bất ngờ** |
| **SC04** | Pure panorama + 4 SVG leader lines + pinned 6 elements (`Mountain 4-tier`, `River 4-stop`) | **Không có leader line**, card bị dock cắt, **giấu 5/6 elements** | **Mất 90% trải nghiệm** |
| **SC05** | Pinned spotlight 6 landmarks + thumbnail bar + mask transition | 6 thẻ dọc giống nhau, chữ vàng chìm nền sáng | **Mất chất spotlight** |
| **SC06** | Feast table → 5 dishes + ingredient leader lines + macro reveal | 5 khối menu dọc, **lỗi chữ đen trên nền đen (`f49`)** | **Mất 90% cảm xúc + lỗi P0** |
| **SC07** | Fullscreen centered brand finale (1 mascot duy nhất) | Bị **2 mascot trùng nhau** + dock thừa đè copyright | Lỗi trình bày cuối |

---

## 5. Khung thiết kế lại đề xuất cho `WEB-DN-MOBILE-V3` (Trình `WEB_LEAD` duyệt)

> **Nguyên tắc vàng: 1 KHUNG HÌNH = 1 TRỌNG TÂM · TỐI ĐA 1 THANH ĐIỀU HƯỚNG NỔI · 100% NỘI DUNG HIỂN THỊ KHI CUỘN TỰ NHIÊN.**

1. **Unified Mobile Chrome (Gỡ bỏ xung đột 3 lớp nổi):**
   - Trong `/destinations/da-nang` Mobile: **ẩn `FloatingActions` mascot nổi & Back-to-Top rời**, tích hợp nút **`Hỗ trợ`** nhỏ gọn (icon tròn `36px`) và **`↑`** ngay bên cạnh pill chương **`[02/07 · Tổng quan ▾]`** trong **1 thanh duy nhất** ở đáy màn hình. Ẩn hẳn thanh này ở **SC01** và **SC07** (SC07 chỉ có 1 Mascot Zizi chính thức duy nhất).
2. **Giảm chiều cao trang từ `21,674px` → `~11,500–13,500px` giàu nhịp điệu** (bỏ cuộn thừa và bỏ các block văn bản dài):
   - **SC01:** Khóa chặt `stage2..4 = 0` khi `p < 0.22` (sửa dứt điểm ghosting `f00`), giữ prompt vuốt rõ trong `0–12%`, kết thúc gọn với Hero hold sạch.
   - **SC02:** Bỏ banner lặp `DA NANG` — thay bằng **3-beat Sticky Story** (*4h30 bay* → *3 thế giới Biển/Phố/Núi* → *4 phong cách nghỉ dưỡng* dạng spotlight bấm mở Bottom Sheet) + sửa đúng icon *Travel at a Glance*.
   - **SC03:** Ảnh biển nắng riêng biệt; **biểu đồ 12 cột FIT 100% chiều ngang** (nhìn thấy trọn `T1–T12` + đường nhiệt độ, không bao giờ mất cột active!) + tap icon tháng + 2×3 chọn mùa không lặp ảnh SC02 + Accordion gọn.
   - **SC04 (Đầu tư số 1):** Fullscreen panorama **CÓ anchor dot + đường leader mảnh SVG thật** chỉ đúng vị trí khi focus lần lượt `01→04`, card focus đặt sạch trên thanh đáy; **CUỘN LIÊN TỤC qua đủ 6 yếu tố** (Ocean drag slider, Mountains 4 tầng theo scroll, Rivers SVG path draw theo scroll, Forest/Caves/Waterfalls reveal full-bleed).
   - **SC05:** **Sticky Fullscreen Spotlight** (`1` khung hình = `1` điểm đến, đổi nền/camera pan mượt, thanh chọn `01..06` trực quan, chip scrim sau eyebrow vàng).
   - **SC06:** **Sticky Fullscreen Tasting Journey** (sửa ngay `.is-dark .dnm-dish-name`, nền morph mượt theo từng món, 3 điểm nhấn nguyên liệu quanh ảnh, tap mở Bottom Sheet cách thưởng thức).
   - **SC07:** Màn kết thương hiệu tối giản, 1 mascot Zizi duy nhất, không có dock/nút thừa, CTA sạch tới `/destinations/da-nang/itinerary`.

---

## 6. Bằng chứng & Dọn dẹp
- **Đã giữ ngoài repo:** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\dn_mobile_audit_v21\` (55 khung hình `ko390_frames/`, 7 `vi390_scenes/`, `vp_matrix/`, `desktop_ref/`, WebM scroll recording, `audit_summary.json`).
- **Tự kiểm chứng kỹ thuật:** `brokenCount: 0` (`41/41` ảnh), `clsEntries: 0`, `pageErrors: []`, `vpMatrix` `360/412/430` `ov: 0`. Phản hồi console duy nhất là `401 /api/v1/customer/session` (khách chưa đăng nhập).

---

## 7. Kết quả Triển khai & Xác minh `WEB-DN-MOBILE-V2.1` (Sau khi Product Owner duyệt override)

Toàn bộ lỗi P0/P1 ở Mục 1–4 đã được sửa triệt để trong gói `DaNang/mobile/*` (`13` files) — **giữ nguyên 100% Desktop (`1280–2560px`), Tablet (`768–1024px`), Phú Quốc, Hà Nội, Homepage, Admin, API, DB và media gốc**.

### Thay đổi chính theo từng Screen
- **Unified Bottom Control Bar (`DaNangMobileNavDock.jsx` + `FloatingActions.css`):** Hợp nhất 3 lớp nổi chồng chéo thành **1 thanh duy nhất `48px`** (`[02/07 · Chapter ▾]` + nút Hỗ trợ cam + `↑`). Ẩn `FloatingActions` qua `html[data-dn-mobile-experience="true"]` trên `<= 767px` (tôn trọng `GOV-11`). Tự ẩn cả thanh dock lẫn mascot ở **SC01** và **SC07**.
- **SC01 (`AirplanePortalScene.css/.jsx`):** Khóa kín `.portal-layer-stage2/3/4 { opacity: 0; visibility: hidden; }` ngay từ khung đầu (hết ghosting `f00`), giữ rõ prompt vuốt trong `0–13%`, delay `stage2` tới `p >= 0.24`, giữ `FloatingActions` ẩn tới `p >= 0.99`.
- **SC02 (`DaNangMobileSC02Overview.jsx`):** Bỏ banner lặp `DA NANG`, thay bằng **3-Beat Sticky Cinema (`270svh`)** → **4-Tab Holiday Style Spotlight Deck** → **2×3 Travel at a Glance** với icon ngữ nghĩa đúng 1:1 (`resolveFactIcon`: `Banknote` cho VND, `Languages` cho ngôn ngữ, `CalendarDays` cho thời lượng).
- **SC03 (`DaNangMobileSC03Climate.jsx`):** Mở đầu bằng ảnh riêng (`openingPanorama`), lưới **6×2 tháng**, biểu đồ **12 cột FIT 100% chiều rộng (`minBarHeight: 92px`, thấy trọn cột cam T12!)** + đường nhiệt độ SVG, **6 ảnh mùa không trùng lặp** (`cave-marble-peaks`).
- **SC04 (`DaNangMobileSC04Nature.jsx` + `DaNangMobileDiscovery.css`):** Scene 01 sticky panorama (`220svh`) có **đường leader SVG đứt nét + điểm neo tròn chuẩn `12×12px` phát sáng (`dnm-anchor-dot`, hết méo elip)** chỉ thẳng vào vị trí địa lý; card focus nằm gọn trên thanh dock. Scene 02 hiển thị **đủ cả 6 yếu tố thiên nhiên theo luồng cuộn tự nhiên (`elementSectionCount: 6`)**, thanh pill sticky `>= 44px` đồng bộ highlight & nhảy nhanh.
- **SC05 (`DaNangMobileSC05Attractions.jsx`):** **Sticky Fullscreen Spotlight (`420svh`)** chuyển mượt qua 6 địa danh, scrim/chip tối sau eyebrow vàng, thanh chọn `01–06` (`44px`), Bottom Sheet gallery.
- **SC06 (`DaNangMobileSC06Culinary.jsx`):** **Sticky Fullscreen Tasting Stage (`350svh`)** nền đổi màu mượt theo từng món, **sửa dứt điểm P0 món Hải sản** (`.dnm-tasting-sticky.is-dark .dnm-dish-name { color: #FFFFFF; }`), đĩa món tròn, flavor pills, dot switcher, Bottom Sheet.
- **SC07 (`DaNangMobileSC07BrandEnding.jsx`):** Kết màn thương hiệu tối giản với **1 mascot Zizi duy nhất**, vòng quỹ đạo nét đứt, `SUPER EZ TOUR` 1 dòng trắng/cam, CTA chính, `Về đầu hành trình`, không còn dock/mascot trùng lặp hay hotline chưa xác minh.

### Xác minh Build, Tự động & Trực quan (`dn_v21_after/`)
- **ESLint:** `0` lỗi (`1` cảnh báo cũ có sẵn tại `AirplanePortalScene.jsx:933`).
- **`test:perf`:** **`42/42 PASS`** (`GOV-01..12` xanh).
- **`npm --prefix apps/web test`:** **`41/41 PASS`**.
- **Dual build:** `VITE_MARKETPLACE_ENABLED=false` PASS & `true` PASS (`10.69s`, `index-Dn-HY0ww.js`, `DaNangMobileDiscovery-BQDGy4_S.js` **`12.83 kB` gzip**).
- **Chạy xác minh Chrome headless trên `apps/web/dist`:** `consoleErrors: []`, `pageErrors: []`, `sc01.s2Opacity: "0"`, `sc01.s2Vis: "hidden"`, `sc01.promptOpacity: 1`, `sc01.floatVis: "hidden"`, `sc03Chart: { barCount: 12, barFitsWidth: true, minBarHeight: 92, seasonCount: 6 }`, `sc04: { hasSvgLeader: true, hasAnchorDot: true, anchorDotSize: "12x12", elementSectionCount: 6, tabMinH: 44 }`, `sc05: { dotCount: 6, stickyPos: "sticky" }`, `sc06Seafood: { isDark: true, titleColor: "rgb(255, 255, 255)" }`, `sc07: { dockHidden: true, floatingMascotHidden: true, wordmarkColor: "rgb(255, 255, 255)" }`.
- **14-Viewport Matrix (`320`→`1920`):** **`14/14 ok: true`** (`7` Mobile `isMob: true, ov: 0`; `3` Tablet `isMob: false, pin: true, ov: 0`; `4` Desktop `isMob: false, pin: true, ov: 0`).
- **Hiệu năng CPU 4× SC01:** đo được `53 fps` (`avgMs: 19`, `dropped: 2`) ở lượt 1 và `28 fps` (`avgMs: 35.1`, `dropped: 18`) ở lượt 2 khi chạy song song (headless Chrome).
- **Bằng chứng ảnh sau sửa (ngoài repo):** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\dn_v21_after\`.
- **Lưu ý phạm vi:** Thiết bị điện thoại vật lý iOS/Android thực tế `NOT TESTED` (chờ Product Owner nghiệm thu trên máy thật sau deploy). Chiều cao tài liệu Mobile là `23,483px` do đã mở đủ 6 yếu tố SC04 và giữ trọn trải nghiệm Sticky Cinema ở SC02/SC04/SC05/SC06 (đánh đổi có chủ đích để **không giấu 83% nội dung SC04** và giữ đúng nhịp kể chuyện từng khung hình).
