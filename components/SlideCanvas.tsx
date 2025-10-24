"use client";

import { useDeckStore } from "@/store/deckStore";
import SlideEditor from "./SlideEditor";
import SlideThumbnails from "./SlideThumbnails";

export default function SlideCanvas() {
  const { slides, currentSlideIndex, currentTheme } = useDeckStore();
  const currentSlide = slides[currentSlideIndex];

  if (!slides.length) {
    return (
      <div className="flex items-center justify-center h-96 bg-white rounded-lg shadow">
        <p className="text-gray-500">No slides yet. Generate a presentation to get started.</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      <SlideThumbnails />
      <div className="flex-1">
        {currentSlide && <SlideEditor slide={currentSlide} theme={currentTheme} />}
      </div>
    </div>
  );
}
