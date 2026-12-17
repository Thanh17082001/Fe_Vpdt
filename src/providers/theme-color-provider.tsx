"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

export type ColorPreset = "violet" | "blue" | "emerald" | "rose" | "orange" | "slate";

interface ThemeColorContextType {
  preset: ColorPreset;
  setPreset: (preset: ColorPreset) => void;
  isCustomizerOpen: boolean;
  setIsCustomizerOpen: (open: boolean) => void;
}

const ThemeColorContext = createContext<ThemeColorContextType | undefined>(undefined);

export function ThemeColorProvider({ children }: { children: React.ReactNode }) {
  const [preset, setPresetState] = useState<ColorPreset>("emerald");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("flux-color-preset") as ColorPreset;
      if (saved) {
        setPresetState(saved);
        document.documentElement.setAttribute("data-color-preset", saved);
      } else {
        document.documentElement.setAttribute("data-color-preset", "emerald");
      }
    } catch {
      // ignore
    }
  }, []);

  const setPreset = (newPreset: ColorPreset) => {
    setPresetState(newPreset);
    try {
      localStorage.setItem("flux-color-preset", newPreset);
    } catch {
      // ignore
    }
    document.documentElement.setAttribute("data-color-preset", newPreset);
  };

  return (
    <ThemeColorContext.Provider
      value={{ preset, setPreset, isCustomizerOpen, setIsCustomizerOpen }}
    >
      {children}
    </ThemeColorContext.Provider>
  );
}

export function useThemeColor() {
  const context = useContext(ThemeColorContext);
  if (!context) {
    throw new Error("useThemeColor must be used within ThemeColorProvider");
  }
  return context;
}
