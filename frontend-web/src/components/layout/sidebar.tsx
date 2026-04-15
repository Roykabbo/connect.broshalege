"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Newspaper, User, Users, MessageSquare, Settings, CalendarDays, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { InstitutionSwitcher } from "./institution-switcher";
import { useUnreadCount } from "@/hooks/use-conversations";
import { useMessageStore } from "@/stores/message-store";
import { Badge } from "@/components/ui/badge";

export const studentNavItems = [
  { href: "/feed", label: "Feed", icon: Newspaper },
  { href: "/group", label: "My Group", icon: GraduationCap },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/people", label: "People", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  useUnreadCount(); // keep store in sync
  const unreadCount = useMessageStore((s) => s.unreadCount);

  return (
    <aside className="hidden w-60 shrink-0 border-r bg-background lg:block">
      <div className="p-4">
        <div className="mb-3">
          <InstitutionSwitcher />
        </div>
        <nav className="flex flex-col gap-1">
          {studentNavItems.map((item) => {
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
    </aside>
  );
}
