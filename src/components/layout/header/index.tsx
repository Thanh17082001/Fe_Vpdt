"use client";

import * as React from "react";
import { Search, Bell, Plus, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { ThemeCustomizer } from "./theme-customizer";

export function Header() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme === "dark" || resolvedTheme === "dark" : true;

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-border bg-background/80 px-8 backdrop-blur-xl transition-colors duration-200">
      {/* Search Bar */}
      <div className="flex w-96 items-center gap-2.5 rounded-xl border border-border bg-card/60 px-3.5 py-1.5 text-xs text-muted-foreground shadow-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <span className="flex-1">Search metrics, logs, features...</span>
        <kbd className="rounded-md border border-border bg-accent/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:opacity-90">
          <Plus className="h-3.5 w-3.5" />
          <span>New Order</span>
        </button>

        {/* Theme Color Customizer (Drawer đổi bảng màu) */}
        <ThemeCustomizer />

        {/* Nút Toggle Dark / Light Mode */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/60 text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
          title={isDark ? "Chuyển sang chế độ Sáng (Light)" : "Chuyển sang chế độ Tối (Dark)"}
          aria-label="Toggle theme mode"
        >
          {mounted ? (
            isDark ? (
              <Sun className="h-4 w-4 text-amber-400 transition-transform hover:rotate-45" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500 transition-transform hover:-rotate-12" />
            )
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/60 text-muted-foreground transition-all hover:bg-accent hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-gradient-to-tr from-primary to-accent text-xs font-bold text-white">
          AS
        </div>
      </div>
    </header>
  );
}
