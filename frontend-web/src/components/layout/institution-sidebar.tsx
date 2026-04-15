"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  FileText,
  Network,
  Settings,
  Users2,
  CalendarDays,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const institutionNavItems = [
  { href: "/institution/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/institution/members", label: "Members", icon: Users },
  { href: "/institution/requests", label: "Requests", icon: UserCheck },
  { href: "/institution/groups", label: "Groups", icon: Users2 },
  { href: "/institution/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/institution/posts", label: "Posts", icon: FileText },
  { href: "/institution/structure", label: "Structure", icon: Network },
  { href: "/institution/settings", label: "Settings", icon: Settings },
];

export function InstitutionSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 border-r bg-background lg:block">
      <nav className="flex flex-col gap-1 p-4">
        {institutionNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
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
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
