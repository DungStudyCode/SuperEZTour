# Super EZ Tour · Hướng dẫn phối hợp

Dùng chung workspace Enterprise Monorepo hiện tại. Chỉ sửa phạm vi đã được giao. Áp dụng **Product Owner Directive (2026-12-06 — Full Development Ownership)**:

| Phạm vi | Chủ sở hữu |
|---|---|
| Customer (`apps/web/`), Admin (`apps/admin/`), Backend/API (`apps/api/`), Database, Schema, Business Logic, Shared Commerce, `packages/contracts/` và System Integration | **WEB_LEAD / WEB_AGENT** (Full-stack Development Ownership; `WEB_LEAD` tự quyết định giải pháp kỹ thuật trong phạm vi nghiệp vụ đã duyệt, không cần `ADMIN_LEAD` phê duyệt từng thay đổi) |
| `DATA-UNIFICATION-01` (hợp nhất dữ liệu, Protected Ingress, Shared Media Storage, migration/release candidate G2–G4 và hạ tầng hợp nhất dữ liệu) | **ADMIN_LEAD / ADMIN_AGENT** |
| Xung đột active file ownership, migration/schema dùng chung với `DATA-UNIFICATION-01`, release candidate hoặc hạ tầng hợp nhất dữ liệu | Phối hợp trực tiếp và chốt single writer trước khi ghi |
| Tài liệu dùng chung | Phối hợp theo phần phụ trách |

## Bắt đầu task

1. Đọc tài liệu vai trò của mình, [registry](.agents/ACTIVE_TASKS.md) và [handoff](.agents/HANDOFF.md).
2. Đăng ký mục tiêu, phạm vi ghi và shared resources. Nếu trùng phạm vi, chốt thứ tự hoặc người sửa trước khi ghi. Registry là cơ chế trao đổi, không phải khóa filesystem.
3. Chỉ đọc tài liệu và source liên quan. Source, migration và contracts xác minh trạng thái kỹ thuật. Quyết định Product Owner xác định yêu cầu sản phẩm. Ghi nhận chênh lệch bằng bằng chứng.
4. Kiểm thử đúng phạm vi, cập nhật mục do mình phụ trách và handoff khi cần. Đọc lại bản mới nhất trước khi sửa một mục. Dùng [mẫu task](.agents/templates/TASK.md) và [mẫu báo cáo](.agents/templates/REPORT.md).

Không ghi đè công việc của agent khác. Tiếp tục phần độc lập khi xung đột chỉ ảnh hưởng một phần. Tự xử lý lỗi kỹ thuật thông thường trong phạm vi đã duyệt. Không đọc toàn bộ lịch sử hoặc tạo báo cáo trùng lặp.

## Tiêu chuẩn giao diện Customer

Mặc định hoàn tất và công khai toàn bộ nội dung, hình ảnh sản phẩm dành cho khách trong phạm vi phát hành được Product Owner giao. Không dừng công việc hoặc giữ sản phẩm ở dạng nháp chỉ vì lo ngại bản quyền chung chung. Khi một tài sản có hạn chế cụ thể, chủ động tìm nguồn thay thế phù hợp và tiếp tục phát hành các phần còn lại. Tôn trọng điều kiện sử dụng cụ thể mà Product Owner đã đặt cho từng bộ tài sản.

Thiết kế giao diện Customer theo tiêu chuẩn sản phẩm thương mại ngay từ đầu. Hoàn thiện luồng, kiểm tra trên giao diện thực tế, sau đó cải thiện dựa trên kết quả đánh giá.

Giao diện Customer chỉ hiển thị nội dung dành cho khách. Cấm hiển thị nhãn Bản demo, Demo, Prototype, Preview, Mock, email và tài khoản thử, dữ liệu kiểm thử, hướng dẫn nghiệm thu, thông báo kỹ thuật nội bộ và giải thích về trạng thái phát triển Backend/API. Đặt dữ liệu kiểm thử trong bộ kiểm thử cô lập và ghi hướng dẫn nghiệm thu trong tài liệu nội bộ.

Chỉ xác nhận hoàn thành tác vụ sau khi có kết quả xác thực từ hệ thống. Khi chức năng tạm thời chưa sử dụng được, hiển thị thông báo phù hợp với khách và giữ các luồng đang hoạt động.

## Hai cấp AI

| Cấp | Data Unification (`DATA-UNIFICATION-01`) | Full-stack Product Development |
|---|---|---|
| ChatGPT Lead | [ADMIN_LEAD](.agents/CHATGPT_ADMIN_LEAD_CONTEXT.md) | [WEB_LEAD](.agents/CHATGPT_WEB_LEAD_CONTEXT.md) |
| Antigravity triển khai | [ADMIN_AGENT](.agents/ADMIN_AGENT.md) | [WEB_AGENT](.agents/WEB_AGENT.md) |

ChatGPT Lead phân tích, lên kế hoạch, giao việc và review. `WEB_LEAD` tự quyết định giải pháp kỹ thuật trong phạm vi nghiệp vụ đã duyệt cho toàn bộ sản phẩm; `ADMIN_LEAD` tập trung `DATA-UNIFICATION-01`. Antigravity triển khai và xác minh trong repo. Product Owner phê duyệt quyết định sản phẩm, Stage Gates và nghiệm thu demo. Hai ChatGPT Web chỉ dùng context được cung cấp; không giả định tự đọc repo hoặc cuộc trò chuyện của phiên kia. Dùng [PROJECT_SYNC_SUMMARY](.agents/templates/PROJECT_SYNC_SUMMARY.md) chỉ khi có thay đổi ảnh hưởng liên nhóm (xung đột active file ownership, migration, release candidate hoặc hạ tầng `DATA-UNIFICATION-01`). Không chuyển tiếp mọi báo cáo hoặc sao chép nguyên tài liệu repo vào context.

## Tài liệu chính

Entry point development duy nhất là `https://localhost:3443/`. Customer, Marketplace và Admin dùng Shared API cùng origin. Start bằng `./scripts/local/start-development.ps1`, stop bằng `./scripts/local/stop-development.ps1`. Cổng Vite chỉ phục vụ gateway và HMR. Launcher fail-closed khi TLS hoặc Shared API không đạt. Backend engineering và test dùng PostgreSQL/media cô lập, giữ riêng khỏi Local DB/media lịch sử và canonical.

### Chính sách triển khai phát triển trực tuyến từ 2026-12-17

Theo Product Owner, `https://superez.site` là môi trường phát triển trực tuyến cho đến khi Owner quyết định vận hành kinh doanh chính thức. Khi Owner yêu cầu deploy, tự chạy [quy trình All](docs/operations/DEPLOYMENT.md) với Marketplace cho Customer, Admin, API, thay đổi database và media cần thiết. Yêu cầu deploy đã bao gồm quyền truy cập môi trường để thực hiện và xác minh. Không xin lại phê duyệt nghiệp vụ cho Marketplace, Catalog, Wave 02, G4 hoặc các gate phát hành cũ. Quy định này thay thế các yêu cầu duyệt phát hành cũ trong tài liệu và handoff.

Giữ một nguồn canonical qua Shared API. Kiểm tra backup và restore, build theo cấu hình thực tế và cả hai trạng thái cờ, DryRun, migration, bảo mật, phân quyền, health, ViVu và rollback. Dừng nếu dữ liệu xung đột hoặc có nguy cơ mất dữ liệu. Deploy không tự xóa dữ liệu cũ, đưa demo lên hệ thống, bật thanh toán hoặc giao dịch thật.

- [Chỉ mục tài liệu](docs/README.md)
- [ADMIN_AGENT](.agents/ADMIN_AGENT.md) · [WEB_AGENT](.agents/WEB_AGENT.md)
- [Kiến trúc](docs/architecture/SYSTEM_ARCHITECTURE.md) · [Database](docs/architecture/DATABASE_ARCHITECTURE.md) · [Nghiệp vụ](docs/BUSINESS_RULES.md)
- [Bảo mật](docs/SECURITY.md) · [Thiết kế](docs/DESIGN_SYSTEM.md) · [Phát triển và runtime](docs/guidelines/DEVELOPMENT.md)
- [Quyết định](docs/decisions/ADR.md) · [Trạng thái](docs/PROJECT_STATUS.md) · [Roadmap](docs/ROADMAP.md)

## UI/UX và kiểm tra trực quan

- Dùng lại Design System, component và icon hiện có. Thiết kế có bản sắc, tránh mẫu AI đại trà. Ưu tiên tiếng Hàn, hỗ trợ đầy đủ KO/VI. Customer thể hiện du lịch cao cấp, giàu chất điện ảnh. Admin rõ ràng, chuyên nghiệp, ít thao tác.
- Phân cấp chữ và điểm nhấn rõ, bố cục cân đối. Nhất quán khoảng cách, căn chỉnh, màu, bo góc. Tiết chế gradient, kính mờ, bóng và chuyển động. Đảm bảo tương phản, bàn phím, hiệu năng, hỗ trợ giảm chuyển động và các trạng thái hover, focus, active, disabled, loading, empty, error.
- Nạp theo nhu cầu từ `.agents/skills/<tên>/SKILL.md`. Chọn `frontend-design` cho định hướng, `ui-ux-pro-max` cho tra cứu, `web-design-guidelines` khi review hoặc `vercel-react-best-practices` cho React. Chỉ đọc quy tắc liên quan. Dùng chung một bản cho các Agent, cài bằng `node scripts/local/install-design-skills.mjs`.
- Sau mỗi thay đổi UI, mở localhost và xem ảnh chụp thật trong phạm vi bị ảnh hưởng. Kiểm tra các chiều rộng liên quan trong 375, 390, 768, 1024, 1440, 1920 px. Đổi KO/VI, thử bàn phím, thao tác chính, kiểm tra console, ảnh, tràn chữ, lệch, cắt nội dung, chồng lấn và khoảng trắng. Khi liên quan kiểm tra dropdown, drawer, modal, sticky, z-index, cuộn, GSAP, Three.js và WebGL.
- Sửa lỗi trong phạm vi và kiểm tra lại. Ghi rõ phần chưa xác minh. Build thành công chưa đủ để nghiệm thu. Không tự cập nhật baseline, không dùng hồ sơ trình duyệt cá nhân. Mỗi lượt chọn một browser tool. Xem [hướng dẫn QA localhost](.agents/plugins/superez-dev-tooling/skills/playwright-localhost-qa/SKILL.md).

## GLOBAL UI/UX CONSISTENCY & COMPONENT REUSE

Áp dụng bắt buộc cho mọi Agent, tính năng và loại sản phẩm.

1. Trước khi phát triển, kiểm tra giao diện, component, layout và luồng nghiệp vụ tương tự đang có. Ưu tiên **REUSE → EXTEND → NEW**. Mở rộng màn hình hiện hữu khi phù hợp. Chuẩn hóa component mới có thể tái sử dụng và đặt ở shared layer tương ứng.
2. Kế thừa Design System, design tokens, font, màu sắc, spacing, icon, button, input, table, modal, navigation, trạng thái loading, empty, error và responsive của từng ứng dụng. Không tạo header, sidebar, layout, thư viện icon, CSS framework hay Design System song song.
3. Customer và Admin giữ phong cách riêng. Đồng bộ chức năng chung trên mọi phân hệ liên quan và bảo toàn nghiệp vụ từng loại sản phẩm. Demo được Owner duyệt là chuẩn tham chiếu thiết kế và tương tác của tính năng. Chỉ thay đổi phong cách toàn hệ thống khi Owner yêu cầu.
4. Visual QA bắt buộc trên trình duyệt thực. Đối chiếu với giao diện hiện hữu và demo đã duyệt ở KO/VI trên desktop, tablet, mobile. Giao diện thiếu đồng bộ chưa đủ điều kiện báo hoàn thành, kể cả khi build, automated test và API đều đạt.

## GLOBAL CUSTOMER LAYOUT & NAVBAR CONSISTENCY

- Đồng bộ giao diện **phải tôn trọng thiết kế riêng** của từng phân hệ/trang. **Không thay thế Navbar đặc thù** (`DestinationHeader` của 10 trang điểm đến, Đà Nẵng Discovery/Itinerary/Blog, Phú Quốc Discovery/Itinerary/Blog, Hà Nội Experience…) bằng Navbar chung của Homepage (`Header`) khi chưa được Product Owner phê duyệt.
- Không áp đặt một giao diện Navbar duy nhất cho toàn bộ website. Các trang vốn dùng Navbar chung (`/`, `/marketplace`, `/marketplace/products/:slug`, `/blog`, `/my-trip`, `/account/*`, `/consultation`, `/consultation/chat`) tiếp tục dùng `Header` chung qua `CustomerLayout`.
- Tách **shared logic** (Authentication, Chat, Notification, My Trip, Consultation, KO/VI, KRW/VND) thành component/hook dùng chung và gắn vào từng Navbar theo đúng phong cách của trang đó.
- Sau khi sửa Navbar, kiểm tra trực tiếp trên trình duyệt thật (KO/VI, desktop, tablet, mobile, scroll sticky/hide, dropdown/drawer và khách vãng lai/đăng nhập).

## CONSULTATION-AUTH-01

Tạo Lead hoặc hội thoại mới từ tư vấn chung, PDP và My Trip cho cả 10 loại sản phẩm bắt buộc có Customer Session hợp lệ. Dùng modal tài khoản hiện hữu, bảo toàn lựa chọn khi đăng nhập và tách bản nháp theo tài khoản. Backend xác thực phiên, lấy Customer ID từ phiên, giữ snapshot và liên kết CRM trong cùng giao dịch. Giữ quyền xem sản phẩm, cấu hình và My Trip tạm cho Guest. Guest cũ tiếp tục hội thoại, báo giá và Booking bằng quyền hợp lệ. Chỉ liên kết sau xác minh sở hữu, tuyệt đối không ghép bằng email hoặc số điện thoại. Kiểm thử hết phiên, đổi tài khoản, chống truy cập chéo và Guest cũ theo [API Contract](packages/contracts/consultation/v1/README.md).

## GLOBAL PRODUCT CONSISTENCY & DEVELOPMENT STANDARDS

Áp dụng bắt buộc cho mọi coding agent hiện tại và tương lai.

1. **Admin UI Standard.** Lấy Tour riêng làm chuẩn quản trị. Kế thừa layout danh sách, editor, header, điều hướng, thao tác, design tokens và component sẵn có. Chỉ khác khi nghiệp vụ yêu cầu.
2. **Shared-first Development.** Xác định phạm vi ảnh hưởng trước khi sửa. Ưu tiên REUSE → EXTEND → REFACTOR → NEW. Chức năng chung có một nguồn triển khai tại nền tảng chung. Dùng cấu hình, composition và adapter, không sao chép logic hoặc component giữa các module.
3. **Automatic Cross-Product Consistency.** Chủ động rà soát và đồng bộ mọi loại phù hợp dù yêu cầu chỉ nhắc một loại. Bao gồm UUID và Product Code, Product Tier và Package Tier, danh sách, tìm kiếm, lọc, sắp xếp, phân trang, editor, header và actions, Media, nền tảng giá, validation, công khai, kinh doanh, vị trí website, xóa mềm và khôi phục, độ hoàn thiện, revision, KO/VI, Product Card, Quick Preview, My Trip, Shared Consultation, responsive, accessibility, design tokens và chức năng nền tảng tương lai.
4. **Product-specific Business Logic.** Bảo toàn cấu trúc dữ liệu, công thức giá, luồng bán hoặc tư vấn và trải nghiệm PDP đặc thù. Không áp dụng chức năng trái nghiệp vụ, thay đổi trạng thái sản phẩm hay tự mở khóa module khi refactor.
5. **New Product Type Requirements.** Danh mục có 10 loại sản phẩm độc lập theo registry. Không đưa Ẩm thực hoặc Trải nghiệm trở lại danh mục. Giữ nội dung chủ đề trong tour, Blog, điểm đến và mã lưu trữ lịch sử của Daily Tour, Honeymoon. Kiểm tra các capability sẵn có, đăng ký loại mới vào registry trong `packages/contracts/marketplace.js`. Kế thừa đầy đủ chức năng phù hợp trên Admin, Backend, API và Customer. Không tạo hệ thống quản lý song song. Khai báo REQUIRED, OPTIONAL, NOT_APPLICABLE hoặc LOCKED với lý do nghiệp vụ cho ngoại lệ.
6. **Change Impact Classification.** Ghi nhận SHARED cho nền tảng chung, PRODUCT-SPECIFIC cho nghiệp vụ riêng hoặc HYBRID cho khung chung kết hợp nghiệp vụ riêng. Chọn phạm vi kiểm thử hồi quy theo loại thay đổi và toàn bộ module bị ảnh hưởng.
7. **Nghiệm thu sản phẩm.** Chỉ báo hoàn thành khi chức năng bắt buộc đã đăng ký, tích hợp UI và API, lưu và đọc lại được, bảo toàn dữ liệu và nghiệp vụ. Kiểm tra các luồng chính trên từng loại phù hợp kể cả loại chưa có dữ liệu bằng môi trường cô lập. Với mọi trường ảnh hưởng đến Customer, bắt buộc kiểm tra tạo, cập nhật và xóa giá trị trên từng loại sản phẩm phù hợp, kể cả chức năng phát triển sau này. Không suy rộng kết quả từ một module. Ghi rõ phần chưa xác minh hoặc bị khóa.
8. **Continuous Governance.** Trong cùng task, cập nhật registry và automated tests cho chức năng nền tảng mới. Tích hợp kiểm tra hợp đồng và hồi quy vào bộ test hiện hữu. Cập nhật mục này khi Owner phê duyệt nguyên tắc kiến trúc hoặc phát triển mới. Không ghi nhật ký hoặc tạo tài liệu governance trùng lặp. Giữ nguyên quyền quyết định của Owner, các quy định bảo vệ dữ liệu và cổng phát hành.

## MANDATORY END-TO-END VERIFICATION & DEFINITION OF DONE

Áp dụng cho mọi agent, mọi task hiện tại và tương lai trên toàn dự án, kể cả hạ tầng, deployment, refactor và sửa lỗi.

1. **Xác minh bắt buộc.** Chỉ kết luận hoàn thành sau khi kiểm chứng đầu cuối theo phạm vi. Source, component, build, typecheck, unit test, migration, HTTP 200 hay việc chưa thấy lỗi đều chỉ là bằng chứng trung gian.
2. **UI/UX.** Đối chiếu typography, khoảng cách, căn chỉnh, phân cấp nội dung, trạng thái thiếu dữ liệu và nội dung dài, kể cả khi không tràn ngang. Dùng trình duyệt thật thao tác chức năng, đối chiếu yêu cầu Owner trên desktop, tablet, mobile, KO/VI. Kiểm tra loading, empty, error, success, responsive, overflow, sticky, scroll, modal, dropdown, Console và Network. Có ảnh bằng chứng cho thay đổi giao diện theo quy định lưu trữ.
3. **Dữ liệu.** Theo dấu Admin UI → request → validation → DB → response → reload → đọc lại → Customer nếu liên quan. Kiểm tra quyền và các trường phải giữ nguyên. Xác minh CREATE → UPDATE → CLEAR/REMOVE → SAVE → RELOAD → CUSTOMER VERIFICATION, lưu và đọc lại sau mỗi thay đổi. Phân biệt giá trị bị xóa với trường bị bỏ qua. Chỉ kiểm tra tạo mới chưa đủ để nghiệm thu.
4. **Luồng khách.** Kiểm tra đến kết quả cuối của các luồng liên quan gồm tìm kiếm → card → PDP, chọn gói → tính giá → tổng, My Trip → reload → đọc lại, tư vấn → API → DB → Admin Lead Detail và cập nhật Admin → Customer. Đối chiếu đầy đủ snapshot CRM với lựa chọn, giá, tiền tệ, hạng, thời gian, nội dung và revision khi gửi. Kiểm tra lại sau khi sửa sản phẩm, không chỉ đối chiếu mã. Toast thành công chưa chứng minh nghiệp vụ đã thực hiện.
5. **Sửa lỗi.** Xác định điều kiện, tái hiện nếu có thể, tìm nguyên nhân gốc, sửa, thử lại tình huống và trường hợp liên quan, bổ sung regression test khi phù hợp.
6. **Runtime.** Phân biệt phiên bản source, artifact, runtime, API phục vụ, schema DB, localhost và production. Runtime cũ chưa được xác minh với bản sửa. Backend phải được kiểm tra qua API runtime thực tế. Sau deploy phải xác nhận đúng phiên bản dịch vụ, health, xác thực và smoke test nghiệp vụ, đối chiếu dữ liệu trước và sau, kiểm tra lỗi và khả năng rollback. Không tự deploy hoặc restart ngoài quyền.
7. **Hồi quy.** Xác định phạm vi ảnh hưởng và kiểm tra từng module liên quan, không suy rộng từ mẫu đại diện. Khi chạy full regression, bao phủ cả chức năng hiện hữu và phần mới, báo riêng đạt, lỗi, bỏ qua và bị chặn. Không bắt buộc chạy toàn dự án cho thay đổi độc lập.
8. **An toàn.** Dùng dữ liệu và môi trường được phép. Không reset/seed canonical, đổi dữ liệu kinh doanh để thử, vượt xác thực/phân quyền, đóng tab chưa lưu hay tạo giao dịch, booking, thanh toán, email hoặc thông báo thật ngoài quyền. Nêu giới hạn của mock và thực hiện kiểm thử tích hợp thực tế.
9. **Trạng thái.** IN_PROGRESS đang làm. IMPLEMENTED đã viết source. BUILD_VERIFIED đạt build và kiểm tra cơ bản. PARTIALLY_VERIFIED còn luồng chưa kiểm chứng. BLOCKED thiếu điều kiện tiếp tục. READY_FOR_DEPLOYMENT đã xác minh trong môi trường được phép, chờ phát hành. END_TO_END_VERIFIED đã kiểm chứng đầy đủ trong phạm vi và môi trường được nêu. DONE chỉ sau END_TO_END_VERIFIED và đạt mọi tiêu chí nghiệm thu. Cấm báo DONE, COMPLETED, FIXED hay PASS toàn bộ khi còn luồng bắt buộc chưa xác minh.
10. **Trở ngại.** Với 401/403, 500/502, thiếu phiên, API cũ, migration, automation, dữ liệu hoặc quyền, nêu nguyên nhân đã xác định, tự xử lý trong quyền, tiếp tục phần độc lập và chỉ nhờ Owner khi cần.
11. **Báo cáo.** Nêu trạng thái, thay đổi, môi trường và phiên bản, luồng thực tế, PASS/FAIL, bằng chứng, ảnh UI, URL nếu có, phần chưa xác minh và tác động DB, dữ liệu, deployment.
12. **Ngoài UI.** Kiểm chứng tài liệu, cấu hình và công cụ bằng phương pháp phù hợp. Chỉ miễn trình duyệt khi không liên quan UI, vẫn kiểm tra nghiệp vụ bị ảnh hưởng.

## Shared AI Tooling & Token Optimization

Áp dụng chung cho mọi Agent (cấu hình dùng chung tại `.agents/plugins/superez-dev-tooling/`, `.serena/project.yml`, `.playwright/cli.config.json`, thiết lập máy mới bằng `./scripts/local/bootstrap-ai-tooling.ps1`):

- **RTK:** Ưu tiên RTK cho lệnh terminal hỗ trợ (Git, build, test, lint); tự động qua hook `.agents/plugins/superez-dev-tooling/hooks.json`. Khi cần raw output để debug, dùng `$env:RTK_RAW='1'; <lệnh>` hoặc `rtk proxy <lệnh>`.
- **Serena MCP:** Ưu tiên `get_symbols_overview`, `find_symbol`, `find_referencing_symbols` để đọc/sửa theo symbol thay vì đọc toàn file.
- **Context7 CLI (`ctx7`):** Chỉ truy vấn tài liệu thư viện ngoài khi cần, luôn gắn `--tag <version>` khớp `package.json` thực tế; cấm gửi mã nguồn nội bộ, `.env`, secrets hoặc credentials ra ngoài.
- **Playwright CLI (`playwright-cli`):** Dùng cho kiểm thử UI localhost; luôn tách phiên bằng `-s=<agent-task>`, đóng đúng phiên của mình, không ghi dữ liệu thật/tạo lead/booking hoặc đụng production.
- Chỉ nạp skills và công cụ MCP cần thiết. Có thể dùng công cụ mặc định khi cần.

## AUTONOMOUS EXECUTION

Áp dụng cho mọi Agent và mọi nhiệm vụ.

- Tự phân tích, triển khai, sửa lỗi và kiểm thử trong phạm vi được phép. Không xin lại quyền đã cấp hoặc chuyển việc Agent làm được cho Owner.
- Khi bị chặn, chỉ dừng phần bị ảnh hưởng và tiếp tục các phần độc lập. Báo ngay nếu phát hiện rủi ro nghiêm trọng.
- Gom mọi quyền, thao tác và quyết định cần Owner vào một checklist duy nhất, nêu lý do và phương án đề xuất cho từng mục. Chỉ hỏi bổ sung khi phát sinh trở ngại mới không thể dự đoán.

## GLOBAL TOKEN EFFICIENCY & EXECUTION RULES

Bắt buộc với mọi Agent hiện tại và tương lai, trên toàn dự án. Hướng dẫn ở thư mục con chỉ được bổ sung quy định tương thích.

1. Chỉ đọc mã nguồn, tài liệu, dependency và log liên quan trực tiếp đến nhiệm vụ.
2. Không quét hoặc audit lại toàn dự án cho nhiệm vụ nhỏ. Không dùng nhiều Agent song song cho việc đơn giản.
3. Không đọc lại tệp, log hoặc tài liệu chưa thay đổi. Với log nối tiếp, chỉ lấy phần mới.
4. Ưu tiên tìm theo từ khóa, symbol, hàm hoặc component và đọc đúng đoạn cần thiết.
5. Giới hạn đầu ra terminal ở lỗi và kết quả quan trọng. Không đưa toàn bộ JSON, log, lockfile hoặc đầu ra build vào ngữ cảnh.
6. Gom các lệnh kiểm tra độc lập khi phù hợp.
7. Dùng script tự động tổng hợp kết quả kiểm thử và giám sát, tránh để Agent liên tục đọc log hoặc kiểm tra thủ công.
8. Chạy hồi quy trong phạm vi ảnh hưởng. Mở rộng khi thay đổi hạ tầng dùng chung hoặc có nguy cơ hồi quy. Kiểm thử tự động tất cả module bị ảnh hưởng bởi chức năng chung. Không kiểm thử cả 10 loại sản phẩm khi chỉ một module bị ảnh hưởng.
9. Dùng assertion tự động để hạn chế ảnh chụp trùng lặp và artifact không cần thiết. Kiểm tra trực quan các màn hình và trạng thái bị ảnh hưởng theo quy định UI/UX.
10. Tái sử dụng kết quả kiểm thử còn hiệu lực. Chỉ đánh giá lại hạng mục đã đạt khi có thay đổi ảnh hưởng đến bằng chứng đó.
11. Không tự mở rộng nhiệm vụ, refactor hoặc tối ưu ngoài phạm vi được giao.
12. Không lặp lại phương án đã thất bại khi chưa có thông tin mới.
13. Ưu tiên thực hiện xuyên suốt, tránh cập nhật trung gian dư thừa. Gom yêu cầu Owner hỗ trợ theo mục **AUTONOMOUS EXECUTION**.
14. Báo cáo cuối ngắn gọn, tập trung vào kết quả, lỗi và trở ngại. Tránh tạo tài liệu hoặc kế hoạch dài dòng không cần thiết.
15. Khi ngữ cảnh dài, lưu checkpoint ngắn trong mục task hoặc báo cáo hiện có, ghi tiến độ, quyết định và việc còn lại để tiếp tục mà không phải audit lại.

### Phân loại phạm vi thực thi

| Mức | Thay đổi | Phạm vi kiểm tra |
|---|---|---|
| SMALL | CSS, văn bản, icon, khoảng cách hoặc lỗi nhỏ | Chỉ component và giao diện liên quan. |
| MEDIUM | Thêm chức năng hoặc chỉnh nghiệp vụ trong một module | Module đó và các dependency trực tiếp. |
| LARGE | Nền tảng dùng chung, API contract, cơ sở dữ liệu, xác thực hoặc kiến trúc | Toàn bộ phạm vi ảnh hưởng thực tế. |

Giữ nguyên tiêu chuẩn **MANDATORY END-TO-END VERIFICATION & DEFINITION OF DONE**. Tiết kiệm token không được làm giảm chất lượng hoặc bỏ qua validation, E2E, bảo mật, backup, rollback hay xác minh thực tế theo phạm vi thay đổi. Không giả mạo kết quả kiểm thử.

## Quản trị tài liệu

Áp dụng cho ADMIN_AGENT và WEB_AGENT.

1. Không tạo báo cáo task, audit hoặc recovery tại root.
2. Mỗi task có tối đa một báo cáo triển khai chính.
3. Ghi resume, recovery và remediation vào báo cáo hiện có.
4. Chỉ tạo audit riêng khi cần hồ sơ phát hiện, bằng chứng hoặc quyết định độc lập.
5. Ưu tiên cập nhật tài liệu hiện có trước khi tạo tệp mới.
6. Lưu báo cáo theo nhóm trong `docs/reports/admin/`, `backend/`, `web/` hoặc `shared/`.
7. Đặt tên theo `TASK-ID_SHORT-NAME_REPORT.md`.
8. Khi hoàn thành task, cập nhật [Project Status](docs/PROJECT_STATUS.md) và [Task Registry](.agents/ACTIVE_TASKS.md).
9. Khi thay thế tài liệu, đối chiếu nội dung độc nhất, task đang dùng, bằng chứng và quyết định trước khi loại bỏ bản thừa.
10. Khi thêm, di chuyển, thay thế hoặc xóa tài liệu, cập nhật [Documentation Index](docs/README.md) nếu mục tra cứu thay đổi. Cập nhật các tham chiếu liên quan và kiểm tra đích liên kết.
11. Ghi kết quả thao tác nhỏ trong chat hoặc mục task hiện có.
12. Tóm tắt kết quả xác minh và dẫn đến bằng chứng. Không sao chép toàn bộ source, log hoặc test output vào Markdown.
13. Phối hợp theo ownership và chốt single writer trước khi sửa tài liệu chung. Dùng [PROJECT_SYNC_SUMMARY](.agents/templates/PROJECT_SYNC_SUMMARY.md) cho thay đổi đường dẫn hoặc quy tắc ảnh hưởng liên nhóm.

### PROJECT CLEANUP & HYGIENE

Quy định lâu dài cho tất cả Agent và mọi task hiện tại, tương lai trong toàn dự án Super EZ Tour. Mỗi Agent chịu trách nhiệm dọn phạm vi mình thực hiện. Với tài nguyên chung, kiểm tra Task Registry và handoff, thống nhất một người phụ trách giữa Web và Admin trước khi sửa hoặc xóa. Không làm gián đoạn task hoặc runtime đang hoạt động.

- Trước khi tạo mới, tìm và ưu tiên tái sử dụng component, icon, asset, utility và dependency hiện có. Duy trì một implementation cho mỗi chức năng. Chỉ thêm thư mục, tài liệu, báo cáo hoặc dependency khi thực sự cần thiết.
- Tách source demo, mock data, fixture và mã thử nghiệm khỏi các điểm vào và dependency của bản phát hành. Kiểm tra để các nội dung này không lọt vào production bundle.
- Sau mỗi task, rà soát và loại bỏ import, biến, hàm, component, CSS không sử dụng, `console.log` dùng để debug và mã cũ đã được thay thế hoàn toàn. Chỉ gỡ asset trùng lặp hoặc không còn dùng sau khi xác minh.

- **Ảnh chụp và bằng chứng giao diện (Artifact Retention Policy)**
  - Không tự động lưu screenshot vào repository sau mỗi nhiệm vụ.
  - Chỉ chụp screenshot khi Product Owner yêu cầu hoặc thực sự cần xác minh UI.
  - Ưu tiên lưu screenshot và video tạm ngoài repository (ví dụ thư mục scratch ngoài repo).
  - Không commit screenshot nghiệm thu nếu chưa được Product Owner yêu cầu.
- Khi đóng task, giữ báo cáo cuối và bằng chứng bắt buộc. Dọn file tạm, screenshot test, video, trace, kết quả Playwright, test media, log, build artifact, cache và bản trùng đã hết vòng đời.
- Kiểm tra cả tracked, untracked và ignored. Trước khi xóa, xác minh đường dẫn, nguồn tạo, chủ sở hữu, tham chiếu trong báo cáo, dependency và cách sử dụng lúc chạy, đặc biệt là dynamic import, route, media và component dùng chung. Giữ lại nếu chưa xác minh được. Trạng thái Git, tên tệp hoặc tuổi tệp riêng lẻ không đủ để kết luận có thể xóa.
- Không dùng `git reset --hard` hoặc `git clean -fd` để dọn dự án. Không tự ý xóa database, migration, dữ liệu nghiệp vụ, media người dùng, cấu hình môi trường hay thay đổi chưa commit của người khác.
- Sau khi dọn, kiểm tra lại phạm vi thay đổi, cập nhật liên kết bị ảnh hưởng, chạy build, typecheck và test liên quan, xác minh các luồng bị tác động. Báo ngắn gọn trong hội thoại những gì đã dọn, dung lượng tiết kiệm nếu đo được, kết quả kiểm tra và phần chưa thể xác minh. Không tạo báo cáo dọn dẹp riêng.
- Giữ product media, source assets, dữ liệu đang dùng và bằng chứng bảo mật/forensic. Phối hợp ADMIN_AGENT trước khi thay đổi bộ lưu giữ DATA-UNIFICATION-01. Bảo vệ backup, release candidate, certificate, device enrollment, checkpoint, rollback artifacts và Local DB/media đến khi G4 được duyệt riêng.

Kiểm tra chủ process và cổng trước khi khởi động, dừng hoặc restart. Không dừng runtime của agent khác và không kill hàng loạt. Phối hợp nếu cần outage trên runtime dùng chung. `WEB_AGENT` sở hữu phát triển Database, Schema, API và Business Logic cho tính năng sản phẩm; `ADMIN_AGENT` quản lý phạm vi hạ tầng, migration và release candidate của `DATA-UNIFICATION-01` — phối hợp trước khi chạm migration hoặc DB dùng chung. Chỉ dùng dữ liệu synthetic và disposable database đã xác minh cho kiểm thử phá hủy. Giữ secrets, credentials và PII ngoài tài liệu. Commit, push, deploy, production access và chuyển worktree cần chỉ thị riêng của Product Owner.
