import { z } from "zod";
import type { ActionResult } from "@/types/action";

export const departments = [
  "Văn phòng Tổng hợp",
  "Phòng Tài chính - Kế toán",
  "Ban Giám đốc & Điều hành",
  "Phòng Quản lý Kỹ thuật & CNTT",
  "Phòng Kế hoạch - Dự án",
  "Phòng Hành chính - Nhân sự",
  "Ban Pháp chế & Thanh tra",
] as const;

export const roles = [
  "Chuyên viên nghiệp vụ",
  "Phó Trưởng phòng",
  "Trưởng phòng",
  "Phó Giám đốc",
  "Giám đốc / Thủ trưởng đơn vị",
  "Quản trị viên hệ thống (Admin)",
] as const;

// Zod Schema cho Đăng nhập
export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, "Vui lòng nhập Email công vụ hoặc Mã cán bộ")
    .refine(
      (val) => val.includes("@") || val.trim().length >= 3,
      "Định dạng không hợp lệ (nhập email hoặc mã cán bộ)",
    ),
  password: z.string().min(6, "Mật khẩu bảo mật phải có ít nhất 6 ký tự"),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Zod Schema cho Đăng ký / Tạo hồ sơ cán bộ mới
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "Họ và tên cán bộ phải có ít nhất 2 ký tự")
      .max(100, "Họ và tên không vượt quá 100 ký tự"),
    email: z.email("Email công vụ không đúng định dạng (vd: canbo@eoffice.gov.vn)"),
    staffCode: z
      .string()
      .min(3, "Mã cán bộ tối thiểu 3 ký tự (vd: CB-0129)")
      .max(20, "Mã cán bộ tối đa 20 ký tự"),
    department: z.enum(departments, {
      error: "Vui lòng chọn phòng ban trực thuộc",
    }),
    role: z.enum(roles, {
      error: "Vui lòng chọn chức vụ / vai trò",
    }),
    password: z
      .string()
      .min(8, "Mật khẩu tối thiểu 8 ký tự")
      .regex(/[A-Z]/, "Cần chứa ít nhất 1 chữ hoa")
      .regex(/[0-9]/, "Cần chứa ít nhất 1 chữ số"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận lại mật khẩu"),
    agreeTerms: z.boolean().refine((val) => val === true, {
      message: "Bạn cần cam kết tuân thủ quy chế an toàn thông tin công văn",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không trùng khớp",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export type AuthActionResult<T = undefined> = ActionResult<T>;
