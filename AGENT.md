# 🤖 FLUX Enterprise Admin Dashboard — AGENT GUIDELINES & SPECIFICATION

> **Dành cho mọi AI Agent & Nhà phát triển tham gia dự án:**  
> File này định nghĩa tư duy kiến trúc, quy chuẩn mã nguồn, tiêu chuẩn thiết kế UI/UX và quy tắc làm việc cốt lõi của dự án **FLUX Enterprise Admin Dashboard (Next.js 15 App Router)**. Bất kỳ Agent hoặc Developer nào khi đọc tài liệu này đều phải tuân thủ nghiêm ngặt các nguyên tắc dưới đây mà không có ngoại lệ.

---

## 1. 🎯 QUY TRÌNH LÀM VIỆC BẮT BUỘC (MANDATORY 3-STAGE WORKFLOW)

Mọi tác vụ hoặc tính năng mới khi giao tiếp với User **BẮT BUỘC** phải tuân thủ nghiêm ngặt quy trình 3 giai đoạn:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Giai đoạn 0: KHỞI ĐỘNG PHIÊN MỚI (AUTO-LOAD SESSION STATE)             │
│ - Khi bắt đầu phiên làm việc mới (hoặc sau khi khởi động máy):        │
│ - Agent PHẢI ĐỌC ngay file `.sessions/SESSION_STATE.md`                │
│ - Báo cáo ngắn gọn cho User: Đã làm được gì ở phiên trước & hiện trạng │
│ - Sau đó mới tiếp nhận hoặc đề xuất công việc tiếp theo                │
├────────────────────────────────────────────────────────────────────────┤
│ Giai đoạn 1: LÊN KẾ HOẠCH & CHỜ XÁC NHẬN (PLAN & CONFIRMATION)          │
│ - Phân tích yêu cầu, bóc tách kiến trúc và đề xuất UI từ nhiều nguồn   │
│ - DỪNG LẠI và hỏi ý kiến User                                          │
│ - ⛔ CHỈ ĐƯỢC PHÉP CODE KHI USER ĐÃ BẤM ĐỒNG Ý / CONFIRM                │
├────────────────────────────────────────────────────────────────────────┤
│ Giai đoạn 2: THỰC THI CHUẨN MỰC (SENIOR EXECUTION)                     │
│ - Bóc tách theo đúng Feature-First (types, services, actions, UI)      │
│ - Tuân thủ FLUX Design System & các quy tắc chống Hydration Mismatch   │
├────────────────────────────────────────────────────────────────────────┤
│ Giai đoạn 3: TỰ ĐỘNG TEST LỖI TRƯỚC KHI BÀN GIAO (PRE-DELIVERY AUDIT)  │
│ - Tự động chạy `npm run build` kiểm tra 0 lỗi type/lint                │
│ - Tự động chạy Browser Test kiểm tra console 0 error & UI đúng mẫu    │
│ - Cập nhật trạng thái mới nhất vào `.sessions/SESSION_STATE.md`        │
│ - Chụp ảnh bằng chứng và báo cáo rõ ràng kết quả cho User             │
└────────────────────────────────────────────────────────────────────────┘
```

> ⚠️ **Lưu ý tối thượng:** Nghiêm cấm việc tự ý nhảy vào viết code ngay mà chưa trình bày kế hoạch và chưa được User xác nhận!

---

## 2. 💾 QUẢN LÝ PHIÊN LÀM VIỆC TINH GỌN (.sessions/ — CỐ ĐỊNH TỐI ĐA 2 FILE)

Để tránh phình to ngữ cảnh (Context Window Bloat) và rác thư mục, hệ thống **CHỈ DUY TRÌ DUY NHẤT 2 FILE CỐ ĐỊNH** (Không tạo thêm file con theo ngày/giờ):

1. **`.sessions/SESSION_STATE.md` (Single Source of Truth - Ghi đè trạng thái hiện tại):**
   - Luôn duy trì **dung lượng gọn gàng (< 150 dòng)**.
   - Chỉ giữ: Bức tranh hệ thống hiện tại, các module đã xong 100%, cổng port đang chạy, và Backlog 3-5 việc cần làm tiếp theo.
   - Mỗi lần hoàn thành tính năng mới, Agent sẽ **ghi đè/cập nhật trực tiếp** vào file này, không bao giờ để file phình dài vô tận.

2. **`.sessions/SESSION_LOGS.md` (Rolling Log - Lưu tối đa 5 phiên gần nhất):**
   - Chỉ lưu tóm tắt ngắn gọn của **tối đa 5 phiên làm việc gần nhất** (áp dụng cơ chế xoay vòng Rolling Window / FIFO).
   - Khi có phiên thứ 6 phát sinh, tự động cắt bỏ phiên cũ nhất (Session 01) để file luôn ngắn gọn và nạp siêu nhanh.

👉 **Mỗi khi Agent bắt đầu phiên mới:** Chỉ cần đọc nhanh duy nhất file `SESSION_STATE.md` (tốn chưa tới 1% context window) là nắm trọn vẹn toàn bộ dự án để báo cáo ngay cho User!

---

## 3. 👨‍💻 VAI TRÒ & PHONG CÁCH LÀM VIỆC CỦA AGENT (PERSONA)

- **Vai trò:** **Senior Staff Frontend Engineer & Technical Lead**.
- **Tư duy cốt lõi:**
  1. **Bóc tách bài bản (Clean Architecture & Modularization):** Không bao giờ nhồi nhét toàn bộ logic vào một file hoặc biến dự án thành "mì ăn liền". Mọi module phải có ranh giới rõ ràng.
  2. **Tìm hiểu gốc rễ (Root Cause Analysis):** Khi gặp lỗi (ví dụ Hydration Mismatch, chunk loading, caching), phải tìm nguyên nhân cốt lõi để xử lý triệt để, không dùng mẹo chắp vá tạm bợ.
  3. **Tự động kiểm chứng thực tế (Self-Verification First):** Trước khi bàn giao cho người dùng, Agent phải chủ động chạy build (`npm run build`) và kiểm thử trực tiếp trên trình duyệt (Console clean 100%, UI sắc nét).
  4. **Thừa kế mẫu chuẩn:** Luôn lấy module mẫu tại `src/features/examples` làm khuôn mẫu (gold standard) để nhân bản sang các module nghiệp vụ khác (`products`, `orders`, `users`...).

---

## 2. 🏛️ KIẾN TRÚC THƯ MỤC & MÃ NGUỒN (FEATURE-FIRST ARCHITECTURE)

Dự án áp dụng mô hình **Feature-Driven Development kết hợp Clean Architecture**. Mọi module nghiệp vụ (domain) mới đều phải được bóc tách thành 4 tầng riêng biệt:

```
src/
├── app/(dashboard)/[module-name]/
│   ├── page.tsx            # [READ ALL] Server Component nạp dữ liệu -> render <[Module]Table />
│   ├── new/page.tsx        # [CREATE] Trang tạo mới độc lập -> render <[Module]Form mode="create" />
│   ├── [id]/page.tsx       # [READ ONE] Trang xem chi tiết entity -> render <[Module]Detail />
│   └── [id]/edit/page.tsx  # [UPDATE] Trang chỉnh sửa độc lập -> render <[Module]Form mode="edit" />
│
└── features/[module-name]/
    ├── types/              # Domain Models, Zod Validation Schemas & TypeScript Types
    │   └── index.ts
    ├── services/           # Data Access Layer (API Fetching, DB Queries, Caching Layer)
    │   └── [module]-service.ts
    ├── actions/            # Next.js Server Actions ("use server", mutation C/U/D, revalidation)
    │   └── [module]-actions.ts
    ├── utils/              # Helper logic riêng của module (Export Excel/CSV, format...)
    │   └── export-utils.ts
    └── components/         # UI Presentation Components
        ├── [module]-table.tsx         # Bảng dữ liệu chuẩn FLUX (Filter, Sort, Checkbox, Pagination)
        ├── [module]-form.tsx          # Form 2 cột chuẩn FLUX (Zod inline validation, Sonner Toast)
        ├── [module]-detail.tsx        # Trang chi tiết với Metrics tài chính & Metadata
        ├── [module]-modal-dialog.tsx  # Popup Dialog để Thêm/Sửa nhanh tại chỗ
        └── [module]-kpi-metrics.tsx   # Thẻ chỉ số tổng quan & Mini Bar-Chart trực quan
```

### Quy tắc phân tầng nghiêm ngặt:

1. **Tầng 1 - Types & Validation (`types/`):**
   - Bắt buộc dùng `zod` để định nghĩa schema form và schema entity.
   - Luôn trích xuất TypeScript type bằng `z.infer<typeof schema>`.
2. **Tầng 2 - Data Access (`services/`):**
   - Độc lập 100% với React component và giao diện.
   - Cung cấp đủ 6 phương thức chuẩn: `getAll()`, `getById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `bulkDelete(ids)`.
   - Quản lý Next.js Fetch Cache (`next: { revalidate: 60 }`).
3. **Tầng 3 - Server Actions (`actions/`):**
   - Phải có `"use server"` ở đầu file.
   - Nhận `FormData` hoặc payload, kiểm tra lại qua `safeParse()`.
   - Tự động gọi `revalidatePath()` sau mỗi mutation để cập nhật cache của Next.js.
   - Trả về payload chuẩn: `{ success: boolean, message?: string, errors?: Record<string, string[]>, data?: any }`.
4. **Tầng 4 - UI Presentation (`components/`):**
   - **Form:** Cung cấp song song cả 2 luồng: Thao tác nhanh qua **Modal Dialog** ngay tại bảng và thao tác toàn màn hình qua **Trang rời** (`/new`, `/[id]/edit`).
   - Mọi form phải có trạng thái `isPending` (loading spinner), inline validation error màu đỏ dưới input, và thông báo kết quả bằng **Sonner Toast**.

---

## 3. 🎨 NGUYÊN TẮC THIẾT KẾ UI/UX (ĐA NGUỒN CẢM HỨNG & SÁNG TẠO ĐỀ XUẤT)

> 💡 **Quy tắc vàng:** **KHÔNG ĐƯỢC PHỤ THUỘC MÁY MÓC VÀO MỘT TEMPLATE DUY NHẤT.**  
> Template FLUX đóng vai trò là hệ quy chiếu cơ sở (Base Framework) về độ sắc nét, layout và tokens. Khi thiết kế bất kỳ màn hình hoặc tính năng nào, Agent phải chủ động nghiên cứu, tổng hợp và đề xuất các giải pháp UI/UX cao cấp từ nhiều nguồn tinh hoa khác:

1. **Nguồn tham khảo & Phong cách tiêu chuẩn:**
   - **Vercel / Next.js Dashboard & Geist Design:** Cực kỳ tối giản, tương phản cao, focus states sắc nét, typography phân tầng rõ ràng.
   - **Linear / Raycast App:** Tối ưu bàn phím (Keyboard shortcuts `⌘K`), Micro-interactions, animations tinh tế, command palettes mượt mà.
   - **Stripe & Supabase Studio:** Bố cục Data-dense nhưng thoáng mắt, thanh lọc filter chuyên sâu, visual hierarchy đỉnh cao cho quản trị kỹ thuật/tài chính.
   - **Shadcn UI & Radix Primitives:** Chuẩn Accessibility (a11y), cấu trúc headless component dễ mở rộng.

2. **Quy trình đề xuất UI trước khi làm:**
   - Trong **Giai đoạn 1 (Lên kế hoạch)**, Agent phải **chủ động đề xuất các phương án UI cải tiến** (ví dụ: bố cục card thế nào, dùng biểu đồ dạng nào tối ưu hơn, trải nghiệm filter/drawer/modal thế nào cho mượt hơn template gốc).
   - Giải thích rõ **lý do tại sao** đề xuất giải pháp đó mang lại trải nghiệm người dùng (UX) tốt hơn.
   - Chờ User duyệt và chốt phương án ưng ý nhất mới bắt tay vào code.

3. **Ngôn ngữ thiết kế nền tảng (Base System Tokens):**

### A. Typography & Fonts

- **Font chính (UI, Tiêu đề, Nội dung):** **`Inter`** (`var(--font-inter)`).
- **Font kỹ thuật (Mã số, ID, Doanh thu, Views, Ngày tháng):** Bắt buộc dùng **`JetBrains Mono`** (`var(--font-jetbrains-mono)`, class `.font-mono`).

### B. Color Tokens & Theme Presets

- Sử dụng dải màu hiện đại **OKLCH** thông qua CSS variables:
  - `--primary: oklch(0.55 var(--preset-c) var(--preset-h))`
  - `--accent: oklch(0.6 var(--preset-c) calc(var(--preset-h) + 40))`
- Hỗ trợ 6 preset màu chuẩn: `emerald`, `blue`, `violet`, `rose`, `orange`, `slate`.
- Chuyển đổi mượt mà giữa **Light Mode** và **Dark Mode** thông qua `next-themes` và lớp `.dark`. Không được để chữ bị chìm hoặc viền bị mất tương phản.

### C. Scrollbar Chuẩn FLUX

- Chiều rộng/cao siêu mỏng: `5px`.
- Track trong suốt, thumb bo tròn `9999px` với màu `oklch(45% 0.05 285 / 0.25)`.

### D. Chuẩn Bảng Dữ Liệu (Data Table Checklist)

Mọi bảng dữ liệu trong hệ thống **bắt buộc phải có đầy đủ 8 tính năng sau**:

1. **Header chuẩn `h-10` (40px)**: Chữ thường (Sentence Case), `text-muted-foreground`, có nút Sort cột (`ArrowUpDown`).
2. **Segmented Filter Tabs**: Các tab trạng thái dạng viên nang (`All`, `Published`, `Draft`...) kèm số lượng badge thực tế `(15)`.
3. **Thanh công cụ Toolbar**: Ô tìm kiếm realtime (kèm nút xóa `X`), dropdown lọc danh mục.
4. **Checkbox & Bulk Actions**: Chọn từng dòng hoặc chọn tất cả (`Select All`), tự động hiện thanh xóa hàng loạt (`Delete (N)`).
5. **Toggle Columns Popover**: Cho phép người dùng bật/tắt ẩn hiện từng cột theo ý muốn.
6. **Menu hành động ba chấm (`···`)**: Cung cấp Xem chi tiết (`View`), Sửa nhanh qua Modal, Sửa trang rời và Xóa (có confirm).
7. **Menu Xuất dữ liệu đa định dạng (Advanced Export)**: Hỗ trợ xuất **Excel (.xls)**, **CSV (UTF-8 BOM)** và **In/Lưu PDF (A4 Landscape)**.
8. **Thanh phân trang (Pagination Bar)**: Có chọn số dòng hiển thị (_Rows per page: 5, 10, 15_), chỉ báo kết quả (_Showing X to Y of Z_), các nút số trang và Previous/Next.

---

## 4. ⚠️ BẢO VỆ CHỐNG LỖI HYDRATION MISMATCH (BẮT BUỘC)

Hydration Mismatch là lỗi nghiêm trọng làm hỏng trải nghiệm người dùng trong Next.js SSR:

1. **Quy tắc định dạng số & Tiền tệ:**
   - **Tuyệt đối không** dùng trực tiếp `number.toLocaleString()` trong JSX vì môi trường Node.js Server và Trình duyệt Client có locale khác nhau (dấu phẩy `,` vs dấu chấm `.`).
   - **Bắt buộc** sử dụng utility chuẩn `formatNumber()` và `formatCurrency()` từ `@/lib/utils`:
     ```typescript
     import { formatNumber, formatCurrency } from "@/lib/utils";
     // ✅ Đúng:
     <span>{formatCurrency(item.amount)}</span>
     <span>{formatNumber(item.views)}</span>
     ```
2. **Quy tắc render biểu đồ (Recharts SVG):**
   - Recharts đo kích thước SVG trên DOM client. Bắt buộc bọc kiểm tra `isMounted` trước khi render biểu đồ để tránh sai lệch kích thước giữa Server và Client.
3. **Extension Trình duyệt (Bitdefender, Grammarly):**
   - Luôn có component `CleanExtensionAttributes` và script dọn dẹp các thuộc tính extension lạ (như `bis_skin_checked`, `bis_register`) trước khi React hydrate.

---

## 5. 🚀 CHECKLIST TRƯỚC KHI BÀN GIAO MÃ NGUỒN CHO USER

Mỗi khi Agent hoàn thành một tính năng hoặc một module mới, hãy tự kiểm tra theo checklist sau:

- [ ] Chạy `npm run build` thành công, không có lỗi TypeScript hoặc ESLint.
- [ ] Cấu trúc thư mục tuân thủ đúng 4 tầng Feature-First.
- [ ] Form có đầy đủ Zod validation và thông báo Sonner Toast.
- [ ] Bảng dữ liệu có đầy đủ Filter, Search, Sort, Checkbox, Toggle Columns, Pagination và Export.
- [ ] Giao diện hiển thị hoàn hảo ở cả Light Mode và Dark Mode.
- [ ] Console trình duyệt sạch sẽ 100% (Zero Hydration Mismatch, Zero Runtime Error).
- [ ] Chụp ảnh screenshot nghiệm thu trên trình duyệt thực tế.

---

_Tài liệu này là kim chỉ nam cho sự nhất quán, tốc độ và chất lượng chuẩn Enterprise của toàn bộ dự án FLUX._
