import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Đăng ký hồ sơ cán bộ — FLUX E-Office Văn phòng điện tử",
  description: "Tạo tài khoản định danh số cán bộ cơ quan Văn phòng điện tử",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
