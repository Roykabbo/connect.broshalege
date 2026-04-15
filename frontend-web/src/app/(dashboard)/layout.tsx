"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Header } from "@/components/layout/header";
import { Sidebar, studentNavItems } from "@/components/layout/sidebar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { BottomTabBar, STUDENT_TABS } from "@/components/layout/bottom-tab-bar";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      const { user } = useAuthStore.getState();
      if (user?.account_type === "INSTITUTION") {
        router.replace("/institution/dashboard");
      } else {
        setChecked(true);
      }
    }, 0);
    return () => clearTimeout(id);
  }, [router]);

  if (!checked) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header onMenuClick={() => setMobileOpen(true)} />
      <div className="flex min-w-0 flex-1 overflow-hidden">
        <Sidebar />
        <MobileSidebar
          open={mobileOpen}
          onOpenChange={setMobileOpen}
          navItems={studentNavItems}
          showInstitutionSwitcher
        />
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 pb-28 lg:p-6 lg:pb-6">{children}</main>
      </div>
      <BottomTabBar tabs={STUDENT_TABS} />
    </div>
  );
}
