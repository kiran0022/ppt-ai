"use client";

import { useDeckStore, themes } from "@/store/deckStore";
import { Palette } from "lucide-react";
import { useState } from "react";

export default function ThemeSwitcher() {
  const { currentTheme, setTheme } = useDeckStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
      >
        <Palette className="w-4 h-4" />
        <span className="text-sm font-medium">{currentTheme.name}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl p-4 space-y-2 z-50">
          <h3 className="font-semibold text-gray-700 mb-3">Choose Theme</h3>
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => {
                setTheme(theme);
                setIsOpen(false);
              }}
              className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                currentTheme.id === theme.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded"
                  style={{ background: theme.background }}
                />
                <div>
                  <div className="font-medium text-gray-900">{theme.name}</div>
                  <div className="text-xs text-gray-500">{theme.fontFamily.split(",")[0]}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
