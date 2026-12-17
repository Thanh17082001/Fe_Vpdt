import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Đăng nhập — FLUX E-Office Văn phòng điện tử",
  description: "Cổng đăng nhập hệ thống Quản lý và Điều hành Văn phòng điện tử",
};

export default function LoginPage() {
  return <LoginForm />;
}
