"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Newspaper,
  GraduationCap,
  MessageSquare,
  CalendarDays,
  User,
  LayoutDashboard,
  Users,
  UserCheck,
  Users2,
  FileText,
} from "lucide-react";
import { useMessageStore } from "@/stores/message-store";
import { useUnreadNotificationCount } from "@/hooks/use-notifications";

// ─── Tab configs ─────────────────────────────────────────────────────────────

export const STUDENT_TABS = [
  { href: "/feed",      label: "Feed",      icon: Newspaper },
  { href: "/group",     label: "Group",     icon: GraduationCap },
  { href: "/messages",  label: "Messages",  icon: MessageSquare, badge: "messages" as const },
  { href: "/calendar",  label: "Calendar",  icon: CalendarDays },
  { href: "/profile",   label: "Profile",   icon: User },
];

export const INSTITUTION_TABS = [
  { href: "/institution/dashboard", label: "Home",     icon: LayoutDashboard },
  { href: "/institution/members",   label: "Members",  icon: Users },
  { href: "/institution/requests",  label: "Requests", icon: UserCheck },
  { href: "/institution/groups",    label: "Groups",   icon: Users2 },
  { href: "/institution/posts",     label: "Posts",    icon: FileText },
];

// ─── Component ───────────────────────────────────────────────────────────────

type BadgeKey = "messages" | "notifications";

interface Tab {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: BadgeKey;
}

interface BottomTabBarProps {
  tabs: Tab[];
}

export function BottomTabBar({ tabs }: BottomTabBarProps) {
  const pathname = usePathname();
  const unreadMessages = useMessageStore((s) => s.unreadCount);
  const { data: unreadNotifs } = useUnreadNotificationCount();

  function getBadgeCount(badge?: BadgeKey): number {
    if (badge === "messages") return unreadMessages;
    if (badge === "notifications") return unreadNotifs ?? 0;
    return 0;
  }

  return (
    <nav
      className="fixed z-50 lg:hidden"
      style={{
        bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
        left: "50%",
        transform: "translateX(-50%)",
        width: "calc(100% - 24px)",
        maxWidth: "480px",
      }}
    >
      {/* ── Liquid glass shell ── */}
      <div
        className="relative flex items-center justify-around overflow-hidden rounded-[28px] px-1 py-1.5"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.10) 100%)",
          backdropFilter: "blur(28px) saturate(200%) brightness(1.08)",
          WebkitBackdropFilter: "blur(28px) saturate(200%) brightness(1.08)",
          border: "1px solid rgba(255,255,255,0.35)",
          boxShadow:
            "0 8px 40px rgba(0,0,0,0.13)," +
            "0 2px 10px rgba(0,0,0,0.08)," +
            "inset 0 1.5px 0 rgba(255,255,255,0.7)," +
            "inset 0 -1px 0 rgba(0,0,0,0.05)",
        }}
      >
        {/* Top shimmer highlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-10 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,1) 30%, rgba(255,255,255,1) 70%, transparent)",
          }}
        />

        {/* Bottom inner shadow for depth */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 rounded-b-[28px]"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.04), transparent)",
          }}
        />

        {/* ── Tabs ── */}
        {tabs.map((tab) => {
          const isActive = pathname.startsWith(tab.href);
          const badgeCount = getBadgeCount(tab.badge);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative flex flex-1 flex-col items-center gap-0.5 py-1 active:opacity-70"
              style={{ transition: "opacity 0.15s" }}
            >
              {/* Icon container + active pill */}
              <span
                className="relative flex h-10 w-12 items-center justify-center rounded-[18px] transition-all duration-300"
                style={
                  isActive
                    ? {
                        background:
                          "linear-gradient(135deg, rgba(204,119,34,0.22) 0%, rgba(204,119,34,0.12) 100%)",
                        backdropFilter: "blur(8px)",
                        WebkitBackdropFilter: "blur(8px)",
                        boxShadow:
                          "0 3px 14px rgba(204,119,34,0.25)," +
                          "inset 0 1px 0 rgba(255,255,255,0.55)," +
                          "inset 0 -0.5px 0 rgba(0,0,0,0.06)",
                      }
                    : undefined
                }
              >
                <tab.icon
                  style={{
                    width: 22,
                    height: 22,
                    color: isActive ? "#cc7722" : "rgb(120,113,108)",
                    filter: isActive
                      ? "drop-shadow(0 0 5px rgba(204,119,34,0.45))"
                      : undefined,
                    strokeWidth: isActive ? 2.25 : 1.75,
                    transition: "color 0.2s, filter 0.2s",
                  }}
                />

                {/* Badge */}
                {badgeCount > 0 && (
                  <span
                    className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none text-white"
                    style={{
                      background: "#ef4444",
                      boxShadow: "0 1px 4px rgba(239,68,68,0.5)",
                    }}
                  >
                    {badgeCount > 99 ? "99+" : badgeCount}
                  </span>
                )}
              </span>

              {/* Label */}
              <span
                className="text-[10px] font-medium leading-none transition-colors duration-200"
                style={{ color: isActive ? "#cc7722" : "rgb(120,113,108)" }}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
