# 📜 NHẬT KÝ CÁC PHIÊN LÀM VIỆC (SESSION LOGS)

_(Giới hạn tối đa 5 phiên gần nhất - Rolling Window FIFO)_

---

### [Session 01] - 21/11/2026: Khởi tạo Design System & Sửa Lỗi Giao Diện FLUX

- Chuyển đổi Theme Customizer sang 100vh Slide-over Drawer với 6 preset màu.
- Sửa thanh cuộn 5px chuẩn FLUX; kết nối Dark/Light mode qua `next-themes`.
- Cài đặt Google Fonts `Inter` và `JetBrains Mono` đồng bộ toàn dự án.

---

### [Session 02] - 21/11/2026: Xây Dựng Khung CRUD Mẫu Toàn Diện

- Khảo sát signature data table từ `flux.dashboardpack.com/orders` và `/products`.
- Xây dựng module `src/features/examples` bóc tách 4 tầng: `types`, `services`, `actions`, `components`.
- Triển khai Data Table chuẩn FLUX và các trang `/examples/list`, `/examples/new`, `/examples/[id]`, `/examples/[id]/edit`.

---

### [Session 03] - 23/11/2026: Nâng Cấp Modal CRUD, KPI Metrics & Sửa Lỗi Hydration

- Tạo component `ExampleModalDialog`: Thêm mới và Chỉnh sửa trực tiếp trên bảng.
- Bổ sung bộ 4 thẻ KPI Metrics và Mini Bar-Chart doanh thu theo danh mục.
- Tạo bộ công cụ xuất dữ liệu đa định dạng: Excel (`.xls`), CSV (`UTF-8 BOM`), In / Lưu PDF (`A4 Landscape`).
- Khắc phục triệt để lỗi Hydration Mismatch bằng bộ utility `formatNumber()` & `formatCurrency()`.

---

### [Session 04] - 25/11/2026: Thiết Lập Bộ Quy Chuẩn AGENT.md & Hệ Thống Lưu Phiên

- Soạn thảo và hoàn thiện file `AGENT.md`: Bắt buộc quy trình 3 giai đoạn (Lên kế hoạch & hỏi duyệt -> Thực thi -> Test lỗi trước khi bàn giao).
- Quy định sáng tạo UI/UX đa nguồn (tham khảo Linear, Vercel, Stripe), không phụ thuộc vào 1 template.
- Thiết lập hệ thống quản lý phiên tinh gọn cố định tối đa 2 file tại `.sessions/`.
- Chốt trạng thái dự án sẵn sàng cho phiên mới.

---

### [Session 05] - 17/12/2026: Chuẩn hoá cấu hình & tooling cấp senior

- Bảo mật: Next 15.1.7 → 15.5.31, zod 3 → 4 (migrate `error:`, `z.email`, `z.flattenError`), override postcss → `npm audit` = 0.
- Tooling: ESLint 9 flat config, Prettier + tailwind plugin, Vitest + Testing Library (6 test), CI GitHub Actions, `.editorconfig`, `.nvmrc`, `.gitignore`, `.vscode`, script `npm run check`.
- Config: `next.config.ts` (security headers, strict mode), tsconfig strict thêm `noUncheckedIndexedAccess`, env tách `clientEnv`/`serverEnv`, `.env.example`.
- Sửa lỗi ngầm: `bg-primary/*`, `accent/*`, `ring/*` không sinh CSS (OKLCH) → `color-mix`; plugin `tailwindcss-animate` chưa đăng ký; class v4 (`bg-linear-*`, `shadow-xs`, `blur-xs`) trong dự án v3.
- Code: bỏ toàn bộ `any`, URL hardcode → `ROUTES`, `ActionResult<T>` dùng chung, hook `useIsMounted`, RevenueChart gate mount, `<img>` → `next/image`, gỡ import thừa.
