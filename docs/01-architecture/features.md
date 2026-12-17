# Đặc tả tính năng — FLUX E-Office (HRM + Văn phòng điện tử)

> Nguồn: bảng mô tả tính năng của chủ dự án (128 dòng, 24 nhóm). Tài liệu này chuẩn hoá lại theo góc nhìn BA + FE:
> gán **mã module / mã tính năng**, **route**, **mẫu màn hình (pattern)**, **năng lực dùng chung**, **phụ thuộc** và **lộ trình**.
> Quy tắc kỹ thuật (tiếng Anh) nằm ở `CLAUDE.md` và `.claude/rules/`. Khi thêm/sửa tính năng, cập nhật file này trước.

---

## 1. Quy ước

### 1.1 Mã

- **Mã module**: 2–4 chữ in hoa, ví dụ `HR`, `CTR`. **Mã tính năng**: `<MODULE>-<số 2 chữ số>`, ví dụ `HR-03`.
- **Slug code**: tiếng Anh, kebab-case, dùng cho thư mục `src/features/<slug>` và segment route.
- **Ngôn ngữ giao diện**: tiếng Việt. Tên biến, file, route: tiếng Anh.

### 1.2 Mẫu màn hình (pattern)

| Mã     | Tên                   | Khi nào dùng                                       | Cấu trúc                                                                                |
| ------ | --------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **P1** | Full CRUD             | Thực thể nghiệp vụ chính, nhiều trường             | Clone `src/features/examples`: list + `/new` + `/[id]` + `/[id]/edit` + modal sửa nhanh |
| **P2** | Danh mục (catalog)    | Dữ liệu cấu hình ít trường (loại HĐ, ca, ngày lễ…) | Chỉ trang list + modal tạo/sửa, không có trang chi tiết                                 |
| **P3** | Tài nguyên con        | Lịch sử/bản ghi thuộc về 1 thực thể cha            | Một tab trong trang chi tiết của cha, CRUD bằng modal                                   |
| **P4** | Chứng từ có quy trình | Thực thể cần duyệt / in / ký                       | P1 + máy trạng thái + timeline duyệt + in theo mẫu + ký số                              |
| **P5** | Màn hình đặc thù      | Không phải bảng                                    | Lịch, Kanban, Gantt, bảng tin, chat, lưới chấm công, builder                            |
| **P6** | Trang thiết lập       | Cấu hình 1 bản ghi duy nhất                        | Một form, không có list                                                                 |
| **P7** | Báo cáo               | Lọc + bảng/biểu đồ + xuất file                     | Bộ lọc, bảng tổng hợp, biểu đồ, Excel/PDF                                               |
| **BE** | Cần backend/tích hợp  | FE chỉ làm giao diện + mock                        | Ghi rõ hợp đồng API cần có                                                              |

### 1.3 Năng lực dùng chung (CAP) — xây **một lần**, các module tái sử dụng

| Mã             | Năng lực                          | Module dùng                        | Ghi chú                                                    |
| -------------- | --------------------------------- | ---------------------------------- | ---------------------------------------------------------- |
| `CAP-RBAC`     | Phân quyền `module.action`        | Tất cả                             | Ẩn menu/nút + chặn ở server action                         |
| `CAP-APPROVAL` | Luồng phê duyệt nhiều bước        | DEC, REQ, WFL, AUTO, DOC           | Thiết lập luồng ở `WFL`/`AUTO`, các module chỉ "gửi duyệt" |
| `CAP-PRINT`    | In / xuất theo biểu mẫu           | CTR, DEC, REQ, PAY, WFL, INS       | Mẫu quản lý tại `SYS-05`                                   |
| `CAP-SIGN`     | Ký số (nội bộ, Mysign, USB Token) | CTR, DEC, DOC, WFL, SIG            | Hộp thư ký tập trung tại `SIG`                             |
| `CAP-ATTACH`   | File đính kèm                     | HR, TSK, PRJ, CHAT, WFL            | Mọi file đổ về kho `DOC`                                   |
| `CAP-NOTIFY`   | Thông báo + nhắc hạn              | CTR, TSK, WFL, PRJ, CAL, DOC, AUTO | Chuông thông báo ở header                                  |
| `CAP-IMPEX`    | Import/Export Excel               | ATT, AST, TSK, PRJ, INS, PAY       | Import có bước xem trước + báo lỗi từng dòng               |
| `CAP-COMMENT`  | Thảo luận / bình luận             | TSK, PRJ, NEWS, WFL                | Một component thread dùng chung                            |
| `CAP-TIMELINE` | Lịch sử thay đổi                  | HR, CTR, DEC, AST, WFL             | Hiển thị dạng timeline dọc                                 |
| `CAP-REPORT`   | Khung báo cáo                     | Mọi module có báo cáo              | Báo cáo mặc định đăng ký vào `RPT`                         |

---

## 2. Bản đồ module

| Nhóm         | Mã     | Module                       | Slug / Route gốc            | Phụ thuộc chính         |
| ------------ | ------ | ---------------------------- | --------------------------- | ----------------------- |
| Nền tảng     | `SYS`  | Quản trị hệ thống            | `/admin`                    | —                       |
| Nền tảng     | `AUTH` | Xác thực & bảo mật tài khoản | `/admin/security`, `/login` | SYS                     |
| Nhân sự      | `HR`   | Hồ sơ nhân sự                | `/hr/employees`             | SYS                     |
| Nhân sự      | `CTR`  | Hợp đồng lao động            | `/hr/contracts`             | HR, CAP-PRINT, CAP-SIGN |
| Nhân sự      | `INS`  | Bảo hiểm                     | `/hr/insurance`             | HR, CTR                 |
| Nhân sự      | `DEC`  | Quyết định                   | `/hr/decisions`             | HR, CAP-APPROVAL        |
| Công & lương | `ATT`  | Chấm công                    | `/attendance`               | HR                      |
| Công & lương | `REQ`  | Đơn từ                       | `/requests`                 | HR, ATT, CAP-APPROVAL   |
| Công & lương | `PAY`  | Tính lương                   | `/payroll`                  | HR, ATT, REQ, INS       |
| Vận hành     | `TSK`  | Công việc (+ công việc lặp)  | `/tasks`                    | HR                      |
| Vận hành     | `WFL`  | Quy trình                    | `/workflows`                | TSK, CAP-APPROVAL       |
| Vận hành     | `PRJ`  | Dự án                        | `/projects`                 | TSK, WFL                |
| Vận hành     | `CAL`  | Lịch biểu & đặt phòng/xe     | `/calendar`                 | HR                      |
| Vận hành     | `AST`  | Tài sản                      | `/assets`                   | HR                      |
| Tài liệu     | `DOC`  | Tài liệu                     | `/documents`                | CAP-ATTACH              |
| Tài liệu     | `SIG`  | Ký số                        | `/e-sign`                   | DOC                     |
| Giao tiếp    | `NEWS` | Mạng nội bộ                  | `/intranet`                 | HR                      |
| Giao tiếp    | `CHAT` | Chat                         | `/chat`                     | HR, DOC                 |
| Phân tích    | `RPT`  | Báo cáo                      | `/reports`                  | Mọi module              |
| Phân tích    | `DSH`  | Dashboard                    | `/` và `/dashboards`        | RPT                     |
| Hỗ trợ       | `SUP`  | Hỗ trợ (ticket + kho mẫu)    | `/support`                  | —                       |
| Hỗ trợ       | `AUTO` | Tài nguyên (tự động hoá)     | `/automation`               | WFL, CAP-NOTIFY         |
| Hỗ trợ       | `AI`   | AI Agents                    | `/ai-agents`                | — (chưa có đặc tả)      |
| Tích hợp     | `INT`  | Tích hợp ngoài               | —                           | Backend                 |

> Dự án hiện **chỉ có FE**. Mọi module dùng service mock theo mẫu `examples` cho đến khi có API thật.

---

## 3. Chi tiết tính năng theo module

Cột "Gốc" là dòng mô tả nguyên văn trong bảng gốc. Cột "Mẫu" tham chiếu mục 1.2.

### SYS — Quản trị hệ thống (`/admin`)

| Mã     | Gốc                                         | Mẫu     | Route                    | Ghi chú BA                                                                      |
| ------ | ------------------------------------------- | ------- | ------------------------ | ------------------------------------------------------------------------------- |
| SYS-01 | Thiết lập cơ cấu tổ chức phòng ban          | P5 + P2 | `/admin/org-units`       | Cây phòng ban nhiều cấp (tree + kéo thả), có trưởng đơn vị                      |
| SYS-02 | Thiết lập vị trí, chức danh                 | P2      | `/admin/positions`       | Chức danh gắn cấp bậc, dùng cho giao việc theo vị trí                           |
| SYS-03 | Thiết lập danh mục dữ liệu liên quan        | P2      | `/admin/catalogs/[type]` | Một màn hình generic cho mọi danh mục (dân tộc, tôn giáo, trình độ, ngân hàng…) |
| SYS-04 | Xác thực thiết bị của nhân viên             | P1      | `/admin/devices`         | Danh sách thiết bị, duyệt/thu hồi. **BE**                                       |
| SYS-05 | Thiết lập biểu mẫu phục vụ in/xuất theo mẫu | P1 + P5 | `/admin/print-templates` | Nền của `CAP-PRINT`: trình soạn mẫu có biến trộn `{{employee.fullName}}`        |
| SYS-06 | Tạo các nhóm quyền                          | P1      | `/admin/roles`           | Ma trận quyền module × hành động                                                |
| SYS-07 | Kích hoạt tài khoản và phân quyền           | P1      | `/admin/accounts`        | Gán nhóm quyền, khoá/mở tài khoản                                               |

### AUTH — Xác thực (`/admin/security`)

| Mã      | Gốc                                                                                             | Mẫu | Route                             | Ghi chú BA                                                                |
| ------- | ----------------------------------------------------------------------------------------------- | --- | --------------------------------- | ------------------------------------------------------------------------- |
| AUTH-01 | Chính sách mật khẩu (độ dài, độ phức tạp, tuổi mật khẩu, ngưỡng khoá, lịch sử, thời gian phiên) | P6  | `/admin/security/password-policy` | Thước đo độ mạnh ở `/register` phải đọc từ chính sách này, không hardcode |
| AUTH-02 | Tài khoản được gửi trực tiếp về email người dùng                                                | BE  | —                                 | FE: nút "Gửi lại thông tin tài khoản" ở SYS-07                            |
| AUTH-03 | Nhân viên nghỉ việc → đến ngày nghỉ tự khoá tài khoản                                           | BE  | —                                 | Trigger từ `HR-01` (đổi trạng thái); FE hiển thị ngày khoá dự kiến        |

### HR — Hồ sơ nhân sự (`/hr/employees`)

| Mã    | Gốc                                                               | Mẫu | Route                              | Ghi chú BA                                                                                   |
| ----- | ----------------------------------------------------------------- | --- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| HR-01 | Thêm, sửa, xóa, chuyển trạng thái nhân sự                         | P1  | `/hr/employees`                    | Trạng thái: thử việc → chính thức → tạm nghỉ → nghỉ việc. "Xoá" nên là lưu trữ (soft delete) |
| HR-02 | Màn hình tổng quan nhân sự                                        | P7  | `/hr`                              | KPI: tổng NS, biến động tháng, cơ cấu theo phòng ban/giới tính/độ tuổi                       |
| HR-03 | Thông tin sơ yếu lý lịch cá nhân                                  | P3  | `/hr/employees/[id]` tab "Lý lịch" | CCCD, quê quán, học vấn, gia đình, người phụ thuộc (dùng cho PAY)                            |
| HR-04 | Lịch sử chuyển đổi vị trí, chức vụ                                | P3  | tab "Công tác"                     | Sinh tự động từ `DEC` điều chuyển / bổ nhiệm                                                 |
| HR-05 | Lịch sử đóng bảo hiểm                                             | P3  | tab "Bảo hiểm"                     | **Chỉ đọc**, dữ liệu gốc thuộc `INS-02`                                                      |
| HR-06 | Lịch sử lương và phụ cấp                                          | P3  | tab "Lương"                        | Sinh từ `DEC` tăng/giảm lương                                                                |
| HR-07 | Lịch sử hợp đồng lao động                                         | P3  | tab "Hợp đồng"                     | **Chỉ đọc**, dữ liệu gốc thuộc `CTR`                                                         |
| HR-08 | Tài liệu đính kèm                                                 | P3  | tab "Tài liệu"                     | Dùng `CAP-ATTACH`                                                                            |
| HR-09 | _(chuyển từ NEWS)_ Cập nhật thông tin tài sản vào hồ sơ nhân viên | P3  | tab "Tài sản"                      | **Chỉ đọc**, dữ liệu gốc thuộc `AST-03`                                                      |

### CTR — Hợp đồng lao động (`/hr/contracts`)

| Mã     | Gốc                                                                 | Mẫu             | Route                           | Ghi chú BA                                                                                   |
| ------ | ------------------------------------------------------------------- | --------------- | ------------------------------- | -------------------------------------------------------------------------------------------- |
| CTR-01 | Thêm, sửa, xóa loại hợp đồng lao động                               | P2              | `/hr/contracts/types`           | Thử việc, xác định thời hạn, không xác định thời hạn, thời vụ…                               |
| CTR-02 | Hợp đồng lao động (thực thể chính, ngầm định trong bảng gốc)        | P4              | `/hr/contracts`                 | Trạng thái: nháp → chờ ký → hiệu lực → hết hạn / chấm dứt                                    |
| CTR-03 | Cảnh báo nhắc nhở hợp đồng sắp hết hạn + Cảnh báo hợp đồng lao động | P7 + CAP-NOTIFY | `/hr/contracts?tab=expiring`    | **Gộp 2 dòng trùng**. Ngưỡng cảnh báo cấu hình được (mặc định 30 ngày). Bao gồm hết thử việc |
| CTR-04 | In/xuất hợp đồng theo biểu mẫu                                      | CAP-PRINT       | —                               |                                                                                              |
| CTR-05 | Tạo hồ sơ ký số điện tử hợp đồng lao động                           | CAP-SIGN        | —                               | Chuyển sang hộp thư ký `SIG`                                                                 |
| CTR-06 | Phụ lục hợp đồng lao động                                           | P3              | tab "Phụ lục" trong chi tiết HĐ | Phụ lục cũng in và ký được                                                                   |

### INS — Bảo hiểm (`/hr/insurance`)

| Mã     | Gốc                                           | Mẫu       | Route                    | Ghi chú BA                                                                          |
| ------ | --------------------------------------------- | --------- | ------------------------ | ----------------------------------------------------------------------------------- |
| INS-01 | Thiết lập điều kiện, tỷ lệ, mức đóng bảo hiểm | P6        | `/hr/insurance/settings` | Tỷ lệ BHXH/BHYT/BHTN và mức trần **phải cấu hình theo kỳ hiệu lực**, không hardcode |
| INS-02 | Lịch sử đóng bảo hiểm                         | P1 (list) | `/hr/insurance/history`  | Nguồn dữ liệu cho `HR-05`                                                           |
| INS-03 | Danh sách báo tăng/giảm dự kiến               | P7        | `/hr/insurance/changes`  | Tự sinh từ HĐ mới / nghỉ việc / thai sản                                            |
| INS-04 | Cấp sổ, cấp thẻ bảo hiểm                      | P1        | `/hr/insurance/cards`    |                                                                                     |
| INS-05 | Điều chỉnh số tiền bảo hiểm hàng tháng        | P5 (lưới) | `/hr/insurance/monthly`  | Lưới sửa trực tiếp theo tháng                                                       |
| INS-06 | Quản lý các chế độ: ốm đau, thai sản, tai nạn | P4        | `/hr/insurance/benefits` | Liên kết `REQ` (đơn nghỉ ốm/thai sản)                                               |
| INS-07 | Xuất báo cáo bảo hiểm                         | P7        | `/hr/insurance/reports`  | Mẫu theo quy định BHXH (D02-TS…) — **cần xác nhận danh sách mẫu**                   |

### DEC — Quyết định (`/hr/decisions`)

| Mã     | Gốc                                                                                                                    | Mẫu          | Route           | Ghi chú BA                                            |
| ------ | ---------------------------------------------------------------------------------------------------------------------- | ------------ | --------------- | ----------------------------------------------------- |
| DEC-01 | Thêm, sửa, xóa quyết định (điều chuyển, tăng/giảm lương, khen thưởng/kỷ luật, bổ/miễn nhiệm, chấm dứt HĐLĐ, tiếp nhận) | P4           | `/hr/decisions` | 1 thực thể + trường `type`, form đổi trường theo loại |
| DEC-02 | Xét duyệt quyết định và liên kết với hồ sơ nhân sự                                                                     | CAP-APPROVAL | —               | Khi **đã duyệt** mới ghi sang HR-04 / HR-06 / HR-01   |
| DEC-03 | In/xuất quyết định theo biểu mẫu                                                                                       | CAP-PRINT    | —               |                                                       |
| DEC-04 | Ký số các biểu mẫu quyết định                                                                                          | CAP-SIGN     | —               |                                                       |

### ATT — Chấm công (`/attendance`)

| Mã     | Gốc                                                                         | Mẫu       | Route                                          | Ghi chú BA                                                                 |
| ------ | --------------------------------------------------------------------------- | --------- | ---------------------------------------------- | -------------------------------------------------------------------------- |
| ATT-01 | Tạo mới, xoá, sửa ca làm việc                                               | P2        | `/attendance/shifts`                           | Giờ vào/ra, nghỉ giữa ca, ca qua đêm                                       |
| ATT-02 | Thiết lập ngày lễ, ngày nghỉ, đối tượng, tự động chấm công                  | P2 + P6   | `/attendance/holidays`, `/attendance/settings` | "Đối tượng tự động chấm công": nhóm NV không cần chấm (ví dụ ban giám đốc) |
| ATT-03 | Thiết lập công thức chấm công (đi trễ, về sớm, công chuẩn…)                 | P6        | `/attendance/rules`                            | Builder công thức — dùng chung engine với `PAY-02`                         |
| ATT-04 | Khai báo chấm công GPS/Wifi                                                 | P2 + BE   | `/attendance/locations`                        | Khai báo toạ độ + bán kính / SSID. Chấm công thực tế ở mobile              |
| ATT-05 | Quản lý ngày công, giờ làm việc của nhân viên                               | P5 (lưới) | `/attendance/timesheets`                       | Lưới NV × ngày, sửa công có lý do                                          |
| ATT-06 | Import/export bảng công                                                     | CAP-IMPEX | —                                              |                                                                            |
| ATT-07 | Bảng công cá nhân của từng nhân viên                                        | P5        | `/attendance/me`                               | Dạng lịch tháng                                                            |
| ATT-08 | Báo cáo tổng hợp chấm công (giờ làm, đi muộn về sớm…)                       | P7        | `/attendance/reports`                          |                                                                            |
| ATT-09 | Tổng hợp công tăng ca, làm thêm, làm đêm, ngày lễ, công chuẩn, công thực tế | P7        | `/attendance/summary`                          | Đầu vào cho `PAY-04`                                                       |

### REQ — Đơn từ (`/requests`)

| Mã     | Gốc                                                     | Mẫu          | Route                 | Ghi chú BA                                                       |
| ------ | ------------------------------------------------------- | ------------ | --------------------- | ---------------------------------------------------------------- |
| REQ-01 | Thiết lập lý do từng loại đơn từ, giới hạn số ngày      | P2           | `/requests/types`     | Loại: nghỉ phép, nghỉ ốm, OT, công tác, quên chấm công, đi muộn… |
| REQ-02 | Thêm, sửa, xóa đơn từ                                   | P4           | `/requests`           | Chỉ sửa/xoá khi còn ở trạng thái nháp/chờ duyệt                  |
| REQ-03 | Quy trình phê duyệt đơn từ                              | CAP-APPROVAL | `/requests/approvals` | Hộp "Chờ tôi duyệt"                                              |
| REQ-04 | In/xuất đơn từ theo biểu mẫu                            | CAP-PRINT    | —                     |                                                                  |
| REQ-05 | Liên kết dữ liệu đơn từ sang bảng chấm công, bảng lương | BE           | —                     | Đơn **đã duyệt** mới ghi sang ATT-05 / PAY                       |
| REQ-06 | Báo cáo đơn từ                                          | P7           | `/requests/reports`   |                                                                  |

### PAY — Tính lương (`/payroll`)

| Mã     | Gốc                                               | Mẫu          | Route                              | Ghi chú BA                                                                |
| ------ | ------------------------------------------------- | ------------ | ---------------------------------- | ------------------------------------------------------------------------- |
| PAY-01 | Tạo mới, sửa, xoá bảng lương theo mẫu             | P1           | `/payroll/templates`               | Mẫu = danh sách cột                                                       |
| PAY-02 | Định nghĩa công thức trong bảng lương             | P5 (builder) | `/payroll/templates/[id]/formulas` | Công thức tham chiếu cột khác + biến hệ thống. Cần validate vòng lặp      |
| PAY-03 | Xây dựng bảng lương theo bảng lương thực tế       | P5 (lưới)    | `/payroll/periods/[id]`            | Bảng lương kỳ: chốt → duyệt → khoá                                        |
| PAY-04 | Liên kết dữ liệu hồ sơ, bảng công sang bảng lương | BE           | —                                  | Lương & phụ cấp (HR-06), người phụ thuộc (HR-03), công (ATT-09), BH (INS) |
| PAY-05 | In/xuất theo biểu mẫu lương                       | CAP-PRINT    | —                                  | Bao gồm phiếu lương cá nhân                                               |
| PAY-06 | Báo cáo lương theo yêu cầu                        | P7           | `/payroll/reports`                 |                                                                           |
| PAY-07 | Quyết toán thuế TNCN                              | P7 + BE      | `/payroll/pit`                     | Mức giảm trừ gia cảnh / biểu thuế **cấu hình theo kỳ**, không hardcode    |
| PAY-08 | Tự động xuất bảng lương tháng 13                  | P1           | `/payroll/periods?type=13th`       | Kỳ lương đặc biệt, công thức riêng                                        |

### TSK — Công việc & Công việc lặp (`/tasks`)

| Mã     | Gốc                                                           | Mẫu                      | Route              | Ghi chú BA                                             |
| ------ | ------------------------------------------------------------- | ------------------------ | ------------------ | ------------------------------------------------------ |
| TSK-01 | Thêm, sửa, xóa công việc                                      | P1 + P5                  | `/tasks`           | Xem dạng List / Kanban                                 |
| TSK-02 | Giao việc cá nhân, phòng ban, vị trí                          | —                        | —                  | Trường người nhận đa kiểu (user / org-unit / position) |
| TSK-03 | Thông báo, cập nhật tiến độ, báo cáo công việc, nhắc deadline | CAP-NOTIFY               | —                  | % tiến độ + báo cáo ngày                               |
| TSK-04 | Trao đổi, tương tác, lưu trữ tài liệu                         | CAP-COMMENT + CAP-ATTACH | —                  |                                                        |
| TSK-05 | Báo cáo thống kê công việc                                    | P7                       | `/tasks/reports`   |                                                        |
| TSK-06 | Import/export công việc                                       | CAP-IMPEX                | —                  |                                                        |
| TSK-07 | Thiết lập điều kiện công việc lặp                             | P6 (trong form)          | —                  | Quy tắc lặp kiểu RRULE (ngày/tuần/tháng, kết thúc)     |
| TSK-08 | Thêm, sửa, xóa công việc lặp                                  | P1                       | `/tasks/recurring` | Mỗi kỳ sinh 1 công việc con                            |

### WFL — Quy trình (`/workflows`)

| Mã     | Gốc                                                                              | Mẫu          | Route                                | Ghi chú BA                                                                |
| ------ | -------------------------------------------------------------------------------- | ------------ | ------------------------------------ | ------------------------------------------------------------------------- |
| WFL-01 | Thiết lập quy trình mẫu                                                          | P5 (builder) | `/workflows/templates`               | Nền của `CAP-APPROVAL`                                                    |
| WFL-02 | Form builder trong quy trình, in/xuất theo biểu mẫu, điều kiện, node tự động hoá | P5 (builder) | `/workflows/templates/[id]/designer` | Canvas node + form builder. **Module phức tạp nhất**, cần spike công nghệ |
| WFL-03 | Thêm, sửa, xóa quy trình (phiên chạy)                                            | P4           | `/workflows`                         | Một lần chạy quy trình = 1 bản ghi                                        |
| WFL-04 | Thông báo, cập nhật, báo cáo, nhắc deadline từng bước                            | CAP-NOTIFY   | —                                    | SLA theo bước                                                             |
| WFL-05 | Tích hợp ký số trong quy trình                                                   | CAP-SIGN     | —                                    | Node "Ký"                                                                 |

### PRJ — Dự án (`/projects`)

| Mã     | Gốc                                                      | Mẫu                      | Route                                     | Ghi chú BA                                         |
| ------ | -------------------------------------------------------- | ------------------------ | ----------------------------------------- | -------------------------------------------------- |
| PRJ-01 | Thêm, sửa, xóa dự án                                     | P1                       | `/projects`                               |                                                    |
| PRJ-02 | Tạo lập công việc theo quy trình                         | —                        | —                                         | Áp mẫu quy trình (WFL) → sinh hạng mục + công việc |
| PRJ-03 | Thông báo, cập nhật tiến độ, nhắc deadline từng hạng mục | CAP-NOTIFY               | —                                         |                                                    |
| PRJ-04 | Gantt Chart, Kanban, List                                | P5                       | `/projects/[id]?view=gantt\|kanban\|list` | Gantt cần thư viện — **cần chọn**                  |
| PRJ-05 | Trao đổi, tương tác, lưu trữ tài liệu dự án              | CAP-COMMENT + CAP-ATTACH | —                                         |                                                    |
| PRJ-06 | Import/export dự án                                      | CAP-IMPEX                | —                                         |                                                    |
| PRJ-07 | Dự trù vật tư, chi phí cho dự án                         | P3                       | tab "Dự trù"                              | Liên kết `AST` nếu vật tư là tài sản               |

### CAL — Lịch biểu (`/calendar`)

| Mã     | Gốc                               | Mẫu               | Route                | Ghi chú BA                                                                |
| ------ | --------------------------------- | ----------------- | -------------------- | ------------------------------------------------------------------------- |
| CAL-01 | Thiết lập lịch họp, phòng họp     | P2                | `/calendar/rooms`    | Phòng: sức chứa, thiết bị                                                 |
| CAL-02 | Thêm, sửa, xóa sự kiện trong lịch | P5                | `/calendar`          | Xem ngày / tuần / tháng                                                   |
| CAL-03 | Thông báo, xác nhận tham dự       | CAP-NOTIFY        | —                    | RSVP: tham dự / từ chối / chưa rõ                                         |
| CAL-04 | Book phòng họp, book xe           | P5 + CAP-APPROVAL | `/calendar/bookings` | Chặn trùng lịch; xe cần danh mục xe + tài xế (**chưa có trong bảng gốc**) |

### AST — Tài sản (`/assets`)

| Mã     | Gốc                                           | Mẫu       | Route                          | Ghi chú BA                                                  |
| ------ | --------------------------------------------- | --------- | ------------------------------ | ----------------------------------------------------------- |
| AST-01 | Thêm, sửa, xóa tài sản                        | P1        | `/assets`                      |                                                             |
| AST-02 | Import/export danh sách tài sản               | CAP-IMPEX | —                              |                                                             |
| AST-03 | Cấp phát, thu hồi, thanh lý, sửa chữa tài sản | P4        | `/assets/[id]` tab "Biến động" | Trạng thái: trong kho → đang cấp phát → sửa chữa → thanh lý |
| AST-04 | Quản lý mã QR cho từng tài sản                | P5        | —                              | Sinh + in tem QR; quét QR mở `/assets/[id]`                 |

### DOC — Tài liệu (`/documents`)

| Mã     | Gốc                                                       | Mẫu        | Route                   | Ghi chú BA                                                                  |
| ------ | --------------------------------------------------------- | ---------- | ----------------------- | --------------------------------------------------------------------------- |
| DOC-01 | Tổng hợp file đính kèm từ tất cả các phân hệ              | P5         | `/documents/all`        | Lọc theo module nguồn                                                       |
| DOC-02 | Quản lý hiệu lực, xuất bản, phiên bản, chia sẻ tài liệu   | P4         | `/documents/[id]`       | Phiên bản + quyền xem/sửa                                                   |
| DOC-03 | Đăng tải tài liệu lên mạng xã hội nội bộ                  | —          | —                       | Tạo bài viết `NEWS` từ tài liệu (**"Social" = mạng nội bộ — cần xác nhận**) |
| DOC-04 | Tạo hồ sơ ký số cho tài liệu                              | CAP-SIGN   | —                       |                                                                             |
| DOC-05 | Cảnh báo hết hạn tài liệu                                 | CAP-NOTIFY | —                       |                                                                             |
| DOC-06 | Quản lý tài liệu cá nhân, tài liệu công ty                | P5         | `/documents`            | Dạng file manager: thư mục, lưới/danh sách                                  |
| DOC-07 | _(chuyển từ CHAT)_ Upload/download, xoá, chia sẻ tài liệu | P5         | —                       |                                                                             |
| DOC-08 | _(chuyển từ CHAT)_ Phân loại tài liệu                     | P2         | `/documents/categories` |                                                                             |
| DOC-09 | _(chuyển từ CHAT)_ Thống kê dung lượng lưu trữ            | P7         | `/documents/storage`    |                                                                             |

### SIG — Ký số (`/e-sign`)

| Mã     | Gốc                                       | Mẫu        | Route          | Ghi chú BA                      |
| ------ | ----------------------------------------- | ---------- | -------------- | ------------------------------- |
| SIG-01 | Ký số công cộng qua App Mysign            | BE         | —              | Ký từ xa, xác nhận trên app     |
| SIG-02 | Ký nội bộ trên Web/app                    | P5         | `/e-sign/[id]` | Xem PDF + đặt vị trí chữ ký     |
| SIG-03 | Upload/download file ký số                | CAP-ATTACH | —              |                                 |
| SIG-04 | Danh sách file chờ ký, đã ký, hoàn thành… | P1 (list)  | `/e-sign`      | Tab trạng thái + badge số lượng |
| SIG-05 | Ký số trên quy trình và hợp đồng lao động | CAP-SIGN   | —              | Nguồn: WFL, CTR                 |
| SIG-06 | Ký số hợp đồng điện tử                    | BE         | —              | Tích hợp nhà cung cấp HĐĐT      |

### NEWS — Mạng nội bộ (`/intranet`)

| Mã      | Gốc                                      | Mẫu         | Route               | Ghi chú BA          |
| ------- | ---------------------------------------- | ----------- | ------------------- | ------------------- |
| NEWS-01 | Đăng tải bảng tin công ty, cá nhân       | P5 (feed)   | `/intranet`         |                     |
| NEWS-02 | Tương tác, bình chọn, thảo luận bài viết | CAP-COMMENT | —                   | Reaction + poll     |
| NEWS-03 | Tạo các nhóm thảo luận riêng             | P1          | `/intranet/groups`  |                     |
| NEWS-04 | Ghim các đầu mục thông báo               | —           | —                   | Bài ghim ở đầu feed |
| NEWS-05 | Báo cáo đo lường tương tác bài viết      | P7          | `/intranet/reports` |                     |

### CHAT — Chat (`/chat`)

| Mã      | Gốc                                                 | Mẫu        | Route                    | Ghi chú BA                        |
| ------- | --------------------------------------------------- | ---------- | ------------------------ | --------------------------------- |
| CHAT-01 | Chat nội bộ                                         | P5 + BE    | `/chat`                  | Cần realtime (WebSocket) — **BE** |
| CHAT-02 | Chat nhóm                                           | P5         | `/chat/[conversationId]` |                                   |
| CHAT-03 | Tạo đối tượng trong hội thoại (công việc / đơn từ…) | —          | —                        | Tạo `TSK`/`REQ` từ tin nhắn       |
| CHAT-04 | Đính kèm file, video, hình ảnh                      | CAP-ATTACH | —                        |                                   |
| CHAT-05 | Chuyển giọng nói thành văn bản                      | BE         | —                        | Cần dịch vụ STT tiếng Việt        |

### RPT — Báo cáo (`/reports`) · DSH — Dashboard (`/`, `/dashboards`)

| Mã     | Gốc                               | Mẫu          | Route                 | Ghi chú BA                         |
| ------ | --------------------------------- | ------------ | --------------------- | ---------------------------------- |
| RPT-01 | Thêm, sửa, xoá, chia sẻ báo cáo   | P1           | `/reports`            |                                    |
| RPT-02 | Báo cáo mặc định ở từng module    | CAP-REPORT   | —                     | Module tự đăng ký báo cáo của mình |
| RPT-03 | Thư viện mẫu báo cáo              | P5           | `/reports/library`    |                                    |
| RPT-04 | Báo cáo tuỳ chỉnh                 | P5 (builder) | `/reports/builder`    | Chọn nguồn, cột, lọc, nhóm         |
| DSH-01 | Thêm, sửa, xoá, chia sẻ dashboard | P1           | `/dashboards`         |                                    |
| DSH-02 | Thư viện mẫu dashboard            | P5           | `/dashboards/library` |                                    |
| DSH-03 | Dashboard hệ thống                | P5           | `/`                   | Trang chủ theo vai trò             |
| DSH-04 | Dashboard cá nhân                 | P5           | `/dashboards/me`      | Widget kéo thả                     |

### SUP — Hỗ trợ · AUTO — Tài nguyên · AI — AI Agents

| Mã      | Gốc                                                            | Mẫu | Route                        | Ghi chú BA                                                              |
| ------- | -------------------------------------------------------------- | --- | ---------------------------- | ----------------------------------------------------------------------- |
| SUP-01  | Ticket hỗ trợ (nâng cấp, cài đặt, lỗi, giải đáp)               | P4  | `/support/tickets`           | **Cần xác nhận**: ticket gửi nhà cung cấp phần mềm hay helpdesk nội bộ? |
| SUP-02  | Kho dữ liệu mẫu: biểu mẫu, email, báo cáo, quy trình, đánh giá | P5  | `/support/templates`         | "Đánh giá" (KPI/đánh giá nhân sự) **không có module tương ứng**         |
| AUTO-01 | Thiết lập quy trình duyệt                                      | P5  | `/automation/approval-flows` | **Trùng WFL-01** — đề xuất gộp vào WFL                                  |
| AUTO-02 | Thiết lập cảnh báo thông minh                                  | P1  | `/automation/alerts`         | Quy tắc: điều kiện → người nhận → kênh                                  |
| AUTO-03 | Thiết lập chăm sóc tự động                                     | P1  | `/automation/engagement`     | **Cần làm rõ** (sinh nhật, kỷ niệm ngày vào làm…?)                      |
| AI-01   | AI Agents                                                      | —   | `/ai-agents`                 | **Chưa có đặc tả** — không làm cho tới khi có                           |

### INT — Tích hợp (ngoài phạm vi FE thuần)

| Mã     | Gốc                            | Ghi chú                                       |
| ------ | ------------------------------ | --------------------------------------------- |
| INT-01 | Ứng dụng di động & đồng bộ     | Dự án riêng. FE web phải responsive tới 375px |
| INT-02 | Tích hợp ký số Mysign          | Backend + SIG-01                              |
| INT-03 | Tích hợp ký số USB Token       | Cần plugin/agent ký số chạy trên máy client   |
| INT-04 | Tích hợp dữ liệu máy chấm công | Backend kéo log từ máy → ATT-05               |
| INT-05 | Tích hợp hợp đồng điện tử      | Backend + SIG-06                              |
| INT-06 | Tích hợp đồng bộ dữ liệu BHXH  | Backend + INS                                 |

---

## 4. Phát hiện khi phân tích bảng gốc

1. **Dòng trùng**: "Lịch sử đóng bảo hiểm" (HR và Bảo hiểm) → dữ liệu gốc ở `INS-02`, `HR-05` chỉ hiển thị. "Cảnh báo nhắc nhở HĐ sắp hết hạn" và "Cảnh báo HĐLĐ" → gộp thành `CTR-03`.
2. **Xếp sai nhóm**: "Cập nhật thông tin tài sản vào hồ sơ NV" nằm ở Mạng nội bộ → chuyển `HR-09`/`AST-03`. 3 dòng quản lý tài liệu nằm ở Chat → chuyển `DOC-07..09`.
3. **Thiếu thực thể chính**: bảng có "loại hợp đồng", "phụ lục", "cảnh báo" nhưng không có dòng "CRUD hợp đồng" → thêm `CTR-02`. Đặt xe cần danh mục xe/tài xế.
4. **Trùng chức năng phê duyệt**: phê duyệt xuất hiện ở DEC, REQ, WFL, AUTO-01 → chỉ xây **một** engine (`CAP-APPROVAL`, thiết lập ở WFL).
5. **"In/xuất theo biểu mẫu" lặp ở 6 module** và **ký số ở 5 module** → xây `CAP-PRINT` (SYS-05) và `CAP-SIGN` (SIG) trước, các module chỉ gọi.
6. **Phụ thuộc dữ liệu một chiều**: HR là nguồn; DEC/CTR/INS/AST/ATT/REQ ghi vào lịch sử HR **chỉ khi đã duyệt / có hiệu lực**. Các tab lịch sử trong HR là chỉ đọc.
7. **Thông số pháp lý thay đổi theo thời gian** (tỷ lệ bảo hiểm, mức lương đóng BH tối đa, giảm trừ gia cảnh, biểu thuế TNCN, lương tối thiểu vùng) → lưu cấu hình **theo kỳ hiệu lực**, không hardcode trong FE.
8. **Hạng mục cần backend thật**: realtime chat, voice-to-text, GPS/Wifi, máy chấm công, ký số, đồng bộ BHXH, khoá tài khoản tự động, gửi email. FE chỉ làm giao diện + mock + hợp đồng API.

## 5. Câu hỏi cần chủ dự án chốt

| #   | Câu hỏi                                                                   | Ảnh hưởng                  |
| --- | ------------------------------------------------------------------------- | -------------------------- |
| Q1  | Ticket hỗ trợ (SUP-01) dành cho nhà cung cấp hay helpdesk nội bộ?         | Luồng và người xử lý       |
| Q2  | "Chăm sóc tự động" (AUTO-03) cụ thể là gì?                                | Có làm hay không           |
| Q3  | AUTO-01 có gộp vào Quy trình (WFL) không?                                 | Tránh 2 nơi cấu hình duyệt |
| Q4  | "Đăng tải lên mạng truyền thông Social" là mạng nội bộ hay Facebook/Zalo? | Tích hợp ngoài             |
| Q5  | Phạm vi AI Agents?                                                        | Chưa thể ước lượng         |
| Q6  | "Đánh giá" trong kho mẫu → có module đánh giá KPI không?                  | Có thể thiếu module        |
| Q7  | Danh sách mẫu báo cáo BHXH bắt buộc (INS-07)?                             | Định dạng xuất             |
| Q8  | Có API backend chưa, hay FE tự mock toàn bộ?                              | Cách viết `services/`      |
| Q9  | Một công ty hay nhiều công ty (multi-tenant / nhiều pháp nhân)?           | Toàn bộ mô hình dữ liệu    |

## 6. Lộ trình đề xuất

| Giai đoạn                      | Nội dung                                                                                                                                                                                                                 | Lý do                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| **0 — Nền tảng FE**            | Bộ UI dùng chung (`components/ui`: Button, Input, Select, Dialog, Tabs, Sheet, DataTable trên TanStack), menu điều hướng theo `ROUTES` + RBAC, `formatVND`/`formatDate`, `CAP-ATTACH`, `CAP-TIMELINE`, `CAP-NOTIFY` (UI) | Mọi module phía sau dựng trên nền này; tránh copy bảng 800 dòng |
| **1 — Quản trị + Nhân sự lõi** | SYS-01..07, AUTH-01, HR-01..09                                                                                                                                                                                           | HR là nguồn dữ liệu của mọi module                              |
| **2 — Chứng từ nhân sự**       | `CAP-APPROVAL`, `CAP-PRINT`, CTR, DEC, INS                                                                                                                                                                               | Cần engine duyệt + in mẫu                                       |
| **3 — Công & lương**           | ATT, REQ, PAY                                                                                                                                                                                                            | Phụ thuộc HR + INS + engine công thức                           |
| **4 — Vận hành**               | TSK, WFL, PRJ, CAL, AST                                                                                                                                                                                                  |                                                                 |
| **5 — Tài liệu & ký số**       | DOC, SIG, `CAP-SIGN`                                                                                                                                                                                                     | Có thể kéo lên sớm hơn nếu CTR/DEC cần ký ngay                  |
| **6 — Giao tiếp & phân tích**  | NEWS, CHAT, RPT, DSH, SUP, AUTO                                                                                                                                                                                          | Phụ thuộc dữ liệu của các module trước                          |
| **Chờ đặc tả**                 | AI, INT-*                                                                                                                                                                                                                |                                                                 |
