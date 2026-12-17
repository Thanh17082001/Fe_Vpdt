# 📌 TRẠNG THÁI DỰ ÁN & TIẾN ĐỘ HIỆN TẠI (LATEST PROJECT STATE)

> **Cập nhật lần cuối:** 17/12/2026 (GMT+7)  
> **Cổng Server:** `npm run dev` → **`http://localhost:3008`** (mã nguồn: `D:\DU-AN\nextjs-enterprise-template`)  
> **Stack:** Next 15.5.31, React 19, Tailwind 3.4, zod 4, ESLint 9, Vitest. `npm audit` = 0.  
> **Trạng thái:** ✅ `npm run check` xanh (prettier, eslint 0 warning, tsc strict, 6 test, build 8 route). Chưa kiểm tra console trình duyệt thủ công sau đợt refactor.

---

## 1. 🏁 NHỮNG GÌ ĐÃ HOÀN THÀNH 100% (COMPLETED WORK)

### A. Hệ thống Design System & Theme chuẩn FLUX:

- **Slide-over Theme Customizer Drawer**: 6 presets màu OKLCH (`emerald`, `blue`, `violet`, `rose`, `orange`, `slate`), toggle Light / Dark mode hoàn hảo.
- **Hero Banner**: Đồng bộ theo dải màu preset trong cả Light và Dark mode.
- **Typography & Font chữ**: Font **`Inter`** cho văn bản/tiêu đề và font **`JetBrains Mono`** (`.font-mono`) cho mã số, ID, tiền tệ.
- **Scrollbar**: Thanh cuộn siêu mỏng 5px bo tròn chuẩn FLUX.
- **Chống lỗi Hydration Mismatch**: Bộ utility `formatNumber()` và `formatCurrency()` trong `@/lib/utils`.

### B. Module CRUD Mẫu Hoàn Chỉnh (`src/features/examples`):

- **Bảng dữ liệu Data Table (`/examples/list`)**: Đầy đủ 8 tiêu chuẩn vàng (Filter tabs, search realtime, sort, bulk delete, toggle columns, export Excel/CSV/PDF, pagination).
- **CRUD kép**: Modal Dialog thêm/sửa nhanh tại chỗ + Trang full-page (`/examples/new`, `/[id]`, `/[id]/edit`).
- **KPI Metrics & Mini-Chart**: Thống kê và trực quan hóa doanh thu.

### C. MỚI: Phân hệ Xác thực Đăng nhập & Đăng ký Văn phòng Điện tử (`src/features/auth`):

- **Layout Split-screen cao cấp (`src/app/(auth)/layout.tsx`)**:
  - Cột trái: `AuthBranding` giới thiệu Văn phòng điện tử FLUX E-Office, cam kết SLA 99.99%, hoa văn vi mạch, bảo mật SSL 256-bit, icon nghiệp vụ (Công văn & Ký số, Lịch tuần & Phòng họp số, Điều hành đa phòng ban).
  - Cột phải: Form tương tác trung tâm kèm nút chuyển Dark/Light Mode độc lập `AuthThemeToggle`.
- **Giao diện Đăng nhập (`/login`)**:
  - Đăng nhập qua Email công vụ hoặc Mã định danh cán bộ (`CB-001`).
  - Thanh công cụ Linear-style: **1-Click Quick Demo** điền sẵn tài khoản Quản trị viên (Admin) hoặc Cán bộ nghiệp vụ.
  - Zod validation, ẩn/hiện mật khẩu, ghi nhớ đăng nhập, phản hồi qua Sonner Toast và chuyển hướng mượt vào Dashboard.
- **Giao diện Đăng ký hồ sơ cán bộ (`/register`)**:
  - Phân hệ phòng ban: 7 phòng ban chuẩn nhà nước/doanh nghiệp.
  - Chức vụ & vai trò: 6 cấp bậc thẩm quyền.
  - Mã cán bộ tự động viết hoa theo font `JetBrains Mono`.
  - Thước đo an toàn mật khẩu thời gian thực (`PasswordStrengthBar`).
  - Cam kết quy chế an toàn thông tin công văn.
- **Server Actions & Validation**:
  - `loginAction`, `registerAction` với Zod schema xác thực chặt chẽ tại `src/features/auth/types/index.ts` và `src/features/auth/actions/auth-actions.ts`.

---

## 2. 📋 BƯỚC TIẾP THEO (NEXT BACKLOG)

0. [ ] **Nền UI dùng chung**: tách Button/Input/Dialog/Select vào `components/ui` (Radix + cva); refactor `example-table.tsx` (~800 dòng) sang TanStack Table hoặc gỡ dependency không dùng.
1. [ ] **Triển khai Module Sản phẩm / Kho văn phòng số (`/products`)**: Quản lý trang thiết bị, văn phòng phẩm, vật tư văn phòng.
2. [ ] **Triển khai Module Xử lý Công văn / Đơn hàng (`/orders`)**: Luồng phê duyệt tờ trình, công văn đến / đi theo quy trình điện tử.
