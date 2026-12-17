# 🚀 Enterprise Next.js App Router Template

> Mẫu dự án chuẩn Senior Frontend được cấu trúc theo mô hình **Feature-Driven Architecture (FDA)**, tối ưu cho khả năng kế thừa, mở rộng và bảo trì lâu dài.

---

## 📂 Hướng Dẫn Sử Dụng Nhanh

### 1. Khởi chạy dự án

```bash
# 1. Cài đặt dependencies
npm install

# 2. Tạo file môi trường
copy .env.example .env.local

# 3. Chạy môi trường phát triển
npm run dev
```

---

## 🏛️ Quy Tắc Cốt Lõi Khi Thêm Tính Năng Mới

1. **Routing (`src/app/`):**
   - Chỉ chứa các file điều hướng `page.tsx`, `layout.tsx`, `loading.tsx`.
   - `page.tsx` phải giữ thật mỏng, chỉ làm nhiệm vụ nạp data ban đầu ở Server và nhúng component đại diện từ `features/`.

2. **Nghiệp Vụ (`src/features/<tên_tính_năng>/`):**
   - Tạo thư mục con tương ứng (ví dụ: `src/features/inventory/`).
   - Gom toàn bộ `components/`, `actions/`, `hooks/`, `types/` liên quan vào đây.
   - Chỉ export những component công khai ra bên ngoài thông qua `index.ts`.

3. **Điều hướng URL (`src/lib/constants/routes.ts`):**
   - Không được hardcode chuỗi URL trong code (ví dụ `<Link href="/orders">`).
   - Luôn sử dụng qua hằng số: `<Link href={ROUTES.DASHBOARD.ORDERS.INDEX}>`.

4. **Biến môi trường (`src/lib/env.ts`):**
   - Mọi biến môi trường mới đều phải khai báo qua Zod schema trong file này để đảm bảo type-safe và bắt lỗi khi build.
