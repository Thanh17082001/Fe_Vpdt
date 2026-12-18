import { redirect } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/constants/routes";
import { SessionProvider } from "@/providers/session-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (session.mustChangePassword) redirect(ROUTES.AUTH.CHANGE_PASSWORD);

  return (
    <SessionProvider session={session}>
      <div className="relative min-h-screen bg-background">
        <Sidebar />
        <div className="lg:pl-64">
          <Header />
          <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}
