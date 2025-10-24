"use client";

import { useState } from "react";
import PromptInput from "@/components/PromptInput";
import SlideCanvas from "@/components/SlideCanvas";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import ExportButton from "@/components/ExportButton";
import { useDeckStore } from "@/store/deckStore";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { slides, isGenerating } = useDeckStore();
  const [showCanvas, setShowCanvas] = useState(false);

  const handleGenerated = () => {
    setShowCanvas(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI PowerPoint Generator
          </h1>
          <p className="text-gray-600">
            Create stunning presentations with AI in seconds
          </p>
        </header>

        {!showCanvas ? (
          <div className="max-w-3xl mx-auto">
            <PromptInput onGenerated={handleGenerated} />
            {isGenerating && (
              <div className="mt-8 flex items-center justify-center gap-3 text-blue-600">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-lg">Generating your presentation...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <button
                onClick={() => setShowCanvas(false)}
                className="px-4 py-2 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
              >
                ← New Presentation
              </button>
              <div className="flex gap-3">
                <ThemeSwitcher />
                <ExportButton />
              </div>
            </div>
            <SlideCanvas />
          </div>
        )}
      </div>
    </main>
  );
}
