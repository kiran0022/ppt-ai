"use client";

import { useDeckStore } from "@/store/deckStore";
import { Plus, Trash2 } from "lucide-react";

export default function SlideThumbnails() {
  const { slides, currentSlideIndex, setCurrentSlideIndex, deleteSlide, addSlide } =
    useDeckStore();

  const handleAddSlide = () => {
    const newSlide = {
      id: `slide-${Date.now()}`,
      blocks: [],
    };
    addSlide(newSlide);
    setCurrentSlideIndex(slides.length);
  };

  return (
    <div className="w-64 bg-white rounded-lg shadow p-4 space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-700">Slides</h3>
        <button
          onClick={handleAddSlide}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          title="Add slide"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`relative group cursor-pointer border-2 rounded-lg p-3 transition-all ${
            index === currentSlideIndex
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-gray-300"
          }`}
          onClick={() => setCurrentSlideIndex(index)}
        >
          <div className="text-xs font-medium text-gray-600 mb-2">
            Slide {index + 1}
          </div>
          <div className="aspect-video bg-gray-100 rounded text-xs text-gray-400 flex items-center justify-center">
            {slide.blocks.length} block{slide.blocks.length !== 1 ? "s" : ""}
          </div>
          
          {slides.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm("Delete this slide?")) {
                  deleteSlide(slide.id);
                  if (currentSlideIndex >= slides.length - 1) {
                    setCurrentSlideIndex(Math.max(0, slides.length - 2));
                  }
                }
              }}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete slide"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
