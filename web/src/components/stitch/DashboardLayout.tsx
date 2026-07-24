"use client";
import type { ScreenKey } from "@/components/AppShell";
import SideNav from "./SideNav";
import ProfileChip from "./ProfileChip";

export default function DashboardLayout({
  active,
  name,
  nav,
  children,
}: {
  active: ScreenKey;
  name?: string;
  nav: (k: ScreenKey) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-on-background overflow-x-hidden">
      <SideNav active={active} onNav={nav} />
      <main className="md:ml-64 w-full min-h-screen flex flex-col relative">
        <header className="fixed top-0 right-0 left-0 md:left-64 z-40 flex justify-between items-center px-4 md:px-8 h-16 bg-surface/80 backdrop-blur-md border-b border-border-light">
          <div className="flex items-center gap-2 md:hidden">
            <span className="material-symbols-outlined text-primary text-[24px]">psychology</span>
            <span className="font-headline-md text-headline-md text-primary">언코</span>
          </div>
          <div className="flex items-center gap-2 md:gap-4 ml-auto">
            <ProfileChip name={name} />
          </div>
        </header>
        <div className="flex-1 pt-20 px-4 md:px-8 pb-8 max-w-6xl mx-auto w-full">{children}</div>
      </main>
    </div>
  );
}
