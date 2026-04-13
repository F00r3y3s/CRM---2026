"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";

const THEMES = [
  { name: "zinc", label: "Zinc", color: "#64748b" },
  { name: "slate", label: "Slate", color: "#475569" },
  { name: "stone", label: "Stone", color: "#78716c" },
  { name: "gray", label: "Gray", color: "#6b7280" },
  { name: "neutral", label: "Neutral", color: "#737373" },
  { name: "red", label: "Red", color: "#ef4444" },
  { name: "rose", label: "Rose", color: "#f43f5e" },
  { name: "orange", label: "Orange", color: "#f97316" },
  { name: "green", label: "Green", color: "#22c55e" },
  { name: "blue", label: "Blue", color: "#3b82f6" },
  { name: "yellow", label: "Yellow", color: "#eab308" },
  { name: "violet", label: "Violet", color: "#8b5cf6" },
];

export function ThemePicker() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  // Load the color theme from local storage or default to zinc
  const [colorTheme, setColorTheme] = useState<string>("zinc");

  useEffect(() => {
    setMounted(true);
    const savedColor = localStorage.getItem("theme-color") || "zinc";
    setColorTheme(savedColor);
    document.documentElement.setAttribute("data-theme", savedColor);
  }, []);

  if (!mounted) return null;

  const handleColorChange = (name: string) => {
    setColorTheme(name);
    localStorage.setItem("theme-color", name);
    document.documentElement.setAttribute("data-theme", name);
  };

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-4">
      {THEMES.map((t) => (
        <button
          key={t.name}
          onClick={() => handleColorChange(t.name)}
          className={`flex flex-col items-center gap-2 rounded-md border p-4 hover:bg-muted ${
            colorTheme === t.name ? "border-primary bg-muted" : "border-border"
          }`}
        >
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: t.color }}
          >
            {colorTheme === t.name && <Check className="h-4 w-4 text-white" />}
          </div>
          <span className="text-xs font-medium">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
