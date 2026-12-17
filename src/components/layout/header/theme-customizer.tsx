"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  X,
  Check,
  Palette,
  Sun,
  Moon,
  Laptop,
  RotateCcw,
  LayoutTemplate,
  AlignLeft,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useThemeColor, type ColorPreset } from "@/providers/theme-color-provider";

const PRESETS: { id: ColorPreset; label: string; bg: string }[] = [
  { id: "emerald", label: "Emerald", bg: "#10b981" },
  { id: "blue", label: "Blue", bg: "#3b82f6" },
  { id: "violet", label: "Violet", bg: "#8b5cf6" },
  { id: "rose", label: "Rose", bg: "#f43f5e" },
  { id: "orange", label: "Orange", bg: "#f97316" },
  { id: "slate", label: "Slate", bg: "#64748b" },
];

export function ThemeCustomizer() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const { preset, setPreset } = useThemeColor();

  const [density, setDensity] = React.useState<"compact" | "comfortable" | "spacious">(
    "comfortable",
  );
  const [layout, setLayout] = React.useState<"sidebar" | "topnav">("sidebar");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Đóng khi ấn phím Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const currentTheme = mounted ? theme || "dark" : "dark";

  const drawerContent = (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide-over Drawer 400px chuẩn FLUX Dashboard */}
      <div
        className={`fixed inset-y-0 right-0 z-[101] flex h-full w-full flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ease-in-out sm:w-[400px] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header Drawer */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground">Customize</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Personalize your dashboard experience.
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung cuộn thông thoáng */}
        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {/* Section: Theme (Light, Dark, System) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Theme Mode
              </label>
              <span className="text-xs font-semibold capitalize text-primary">{currentTheme}</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: "light", label: "Light", icon: Sun },
                { id: "dark", label: "Dark", icon: Moon },
                { id: "system", label: "System", icon: Laptop },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentTheme === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTheme(item.id)}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-xs font-semibold transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 text-primary shadow-sm"
                        : "border-border bg-card/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Primary Color (6 presets lớn chuẩn FLUX) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Primary Color
              </label>
              <span className="text-xs font-semibold capitalize text-primary">{preset}</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {PRESETS.map((item) => {
                const isActive = preset === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setPreset(item.id)}
                    className={`flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border transition-all ${
                      isActive
                        ? "border-2 border-primary bg-primary/10 shadow-md ring-2 ring-primary/20"
                        : "border-border bg-card/60 hover:border-muted-foreground/40 hover:bg-accent/50"
                    }`}
                  >
                    <div
                      className="flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm ring-2 ring-offset-2 ring-offset-background"
                      style={{
                        backgroundColor: item.bg,
                        borderColor: item.bg,
                      }}
                    >
                      {isActive && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isActive ? "font-bold text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Density */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Density
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "compact", label: "Compact" },
                  { id: "comfortable", label: "Comfortable" },
                  { id: "spacious", label: "Spacious" },
                ] as const
              ).map((item) => {
                const isActive = density === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setDensity(item.id)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 font-semibold text-primary shadow-sm"
                        : "border-border bg-card/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Layout Structure */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Layout Structure
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: "sidebar", label: "Sidebar Nav", icon: AlignLeft },
                  { id: "topnav", label: "Top Nav", icon: LayoutTemplate },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive = layout === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setLayout(item.id)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 font-semibold text-primary shadow-sm"
                        : "border-border bg-card/60 text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer với nút Reset to Defaults full-width */}
        <div className="border-t border-border bg-card/30 p-6">
          <button
            onClick={() => {
              setPreset("emerald");
              setTheme("dark");
              setDensity("comfortable");
              setLayout("sidebar");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-accent/40 py-2.5 text-xs font-semibold text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Defaults</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card/60 text-muted-foreground transition-all duration-150 hover:bg-accent hover:text-foreground"
        title="Customize Theme"
        aria-label="Theme Customizer"
      >
        <Palette className="h-4 w-4 text-primary" />
        <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
      </button>

      {/* Render bằng React Portal trực tiếp vào document.body */}
      {mounted && createPortal(drawerContent, document.body)}
    </>
  );
}
