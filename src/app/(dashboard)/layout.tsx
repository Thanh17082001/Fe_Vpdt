import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-background">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="mx-auto max-w-7xl space-y-6 p-8">{children}</main>
      </div>
    </div>
  );
}
