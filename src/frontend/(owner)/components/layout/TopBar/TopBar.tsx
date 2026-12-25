"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../SidebarProvider/SidebarProvider";
import ThemeToggle from "@/app/ThemeToggle";
import QuickSearch from "./QuickSearch";
import NotificationBell from "./NotificationBell";
import DateBadge from "./DateBadge";
import ProfileMenu from "@/frontend/shared/profile/ProfileMenu";
import { LanguageSwitcher } from "@/frontend/shared/i18n/LanguageSwitcher";
import { getRolePagePath } from "@/frontend/shared/navigation/getRolePagePath";

interface TopBarProps {
  title: string;
}

export default function TopBar({ title }: TopBarProps) {
  const { toggleDesktop, desktopOpen } = useSidebar();
  const rolePath = getRolePagePath(usePathname());
  const showBackToOwner = rolePath !== "/owner";

  return (
    <header className={clsx(
      "fixed top-0 right-0 z-40 bg-primary-container/80 backdrop-blur-md border-b border-outline/40 flex items-center h-12 px-4 lg:h-16 lg:px-0 transition-all duration-300",
      desktopOpen ? "left-0 lg:left-64" : "left-0"
    )}>
      <button onClick={toggleDesktop} className="hidden lg:flex items-center justify-center w-12 h-12 lg:h-16 shrink-0 text-on-surface-variant hover:text-on-surface transition-colors relative z-[60] cursor-pointer">
        <span className="material-symbols-outlined text-[22px]">{desktopOpen ? "menu_open" : "menu"}</span>
      </button>
      {showBackToOwner && (
        <Link
          href="/owner"
          aria-label="Kembali ke Overview Owner"
          className="mr-2 inline-flex h-9 shrink-0 items-center gap-1 rounded-full border border-outline/40 px-2.5 text-xs font-bold text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="hidden sm:inline">Kembali ke Overview</span>
        </Link>
      )}
      <h2 className="text-sm lg:text-lg font-bold text-on-surface font-headline truncate pr-4">{title}</h2>
      <div className="ml-auto flex items-center gap-2 lg:gap-4 pr-0 lg:pr-6">
        <QuickSearch />
        <NotificationBell />
        <LanguageSwitcher className="h-8 w-8" />
        <DateBadge />
        {/* ── Theme toggle ── */}
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
