"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { InstitutionSwitcher } from "./institution-switcher";
import { Badge } from "@/components/ui/badge";
import { useMessageStore } from "@/stores/message-store";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: NavItem[];
  showInstitutionSwitcher?: boolean;
}

export function MobileSidebar({
  open,
  onOpenChange,
  navItems,
  showInstitutionSwitcher = false,
}: MobileSidebarProps) {
  const pathname = usePathname();
  const unreadCount = useMessageStore((s) => s.unreadCount);

  // Auto-close on navigation
  useEffect(() => {
    onOpenChange(false);
  }, [pathname]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle className="text-left text-lg font-bold text-primary">
            BroShaLege
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-2 p-4">
          {showInstitutionSwitcher && (
            <div className="mb-2">
              <InstitutionSwitcher />
            </div>
          )}
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const showBadge = item.href === "/messages" && unreadCount > 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="flex-1">{item.label}</span>
                  {showBadge && (
                    <Badge className="h-5 min-w-5 justify-center rounded-full px-1.5 text-xs">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </SheetContent>
    </Sheet>
  );
}
