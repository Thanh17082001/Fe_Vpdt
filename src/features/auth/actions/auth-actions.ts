"use server";

import { z } from "zod";

import { loginSchema, registerSchema, type AuthActionResult } from "../types";

/**
 * Server Action xử lý Đăng nhập cán bộ
 */
export async function loginAction(
  formData: unknown,
): Promise<AuthActionResult<{ user: { name: string; email: string; role: string } }>> {
  // Giả lập độ trễ mạng thực tế
  await new Promise((resolve) => setTimeout(resolve, 600));

  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return {
      success: false,
      message: "Dữ liệu đăng nhập không hợp lệ",
      errors: fieldErrors,
    };
  }

  const { identifier, password } = parsed.data;

  // Giả lập kiểm tra tài khoản
  // Chấp nhận email test hoặc admin
  const isMatch =
    (identifier === "admin@eoffice.gov.vn" ||
      identifier === "CB-001" ||
      identifier.includes("@")) &&
    password.length >= 6;

  if (!isMatch) {
    return {
      success: false,
      message: "Mã định danh hoặc mật khẩu công vụ không chính xác",
      errors: {
        identifier: ["Thông tin đăng nhập không tìm thấy trong hệ thống đơn vị"],
      },
    };
  }

  return {
    success: true,
    message: "Xác thực danh tính thành công! Đang chuyển hướng vào bàn làm việc...",
    data: {
      user: {
        name: identifier === "CB-001" ? "Trần Văn An" : "Quản trị viên Văn phòng",
        email: identifier.includes("@") ? identifier : "an.tran@eoffice.gov.vn",
        role: "Trưởng phòng Tổng hợp",
      },
    },
  };
}

/**
 * Server Action xử lý Đăng ký / Tạo hồ sơ cán bộ mới
 */
export async function registerAction(
  formData: unknown,
): Promise<AuthActionResult<{ staffCode: string }>> {
  await new Promise((resolve) => setTimeout(resolve, 750));

  const parsed = registerSchema.safeParse(formData);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return {
      success: false,
      message: "Thông tin hồ sơ đăng ký chưa đạt yêu cầu",
      errors: fieldErrors,
    };
  }

  const { staffCode, email } = parsed.data;

  // Kiểm tra trùng lặp email test giả lập
  if (email.toLowerCase() === "existing@eoffice.gov.vn") {
    return {
      success: false,
      message: "Email công vụ này đã được đăng ký trong hệ thống",
      errors: {
        email: ["Hồ sơ cán bộ với email này đã tồn tại"],
      },
    };
  }

  return {
    success: true,
    message: `Đăng ký hồ sơ cán bộ [${staffCode}] thành công! Vui lòng liên hệ Văn thư để kích hoạt chữ ký số.`,
    data: {
      staffCode,
    },
  };
}
