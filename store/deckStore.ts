import { create } from "zustand";

export interface SlideBlock {
  id: string;
  type: "text" | "image";
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

export interface Slide {
  id: string;
  blocks: SlideBlock[];
}

export interface Theme {
  id: string;
  name: string;
  background: string;
  textColor: string;
  accentColor: string;
  fontFamily: string;
}

export const themes: Theme[] = [
  {
    id: "modern",
    name: "Modern Blue",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    textColor: "#ffffff",
    accentColor: "#fbbf24",
    fontFamily: "Arial, sans-serif",
  },
  {
    id: "minimal",
    name: "Minimal White",
    background: "#ffffff",
    textColor: "#1f2937",
    accentColor: "#3b82f6",
    fontFamily: "Helvetica, sans-serif",
  },
  {
    id: "dark",
    name: "Dark Professional",
    background: "linear-gradient(135deg, #1f2937 0%, #111827 100%)",
    textColor: "#f3f4f6",
    accentColor: "#10b981",
    fontFamily: "Georgia, serif",
  },
];

interface DeckState {
  slides: Slide[];
  currentSlideIndex: number;
  currentTheme: Theme;
  isGenerating: boolean;
  setSlides: (slides: Slide[]) => void;
  addSlide: (slide: Slide) => void;
  updateSlide: (slideId: string, blocks: SlideBlock[]) => void;
  deleteSlide: (slideId: string) => void;
  setCurrentSlideIndex: (index: number) => void;
  setTheme: (theme: Theme) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  addBlock: (slideId: string, block: SlideBlock) => void;
  updateBlock: (slideId: string, blockId: string, updates: Partial<SlideBlock>) => void;
  deleteBlock: (slideId: string, blockId: string) => void;
}

export const useDeckStore = create<DeckState>((set) => ({
  slides: [],
  currentSlideIndex: 0,
  currentTheme: themes[0],
  isGenerating: false,

  setSlides: (slides) => set({ slides }),

  addSlide: (slide) =>
    set((state) => ({
      slides: [...state.slides, slide],
    })),

  updateSlide: (slideId, blocks) =>
    set((state) => ({
      slides: state.slides.map((slide) =>
        slide.id === slideId ? { ...slide, blocks } : slide
      ),
    })),

  deleteSlide: (slideId) =>
    set((state) => ({
      slides: state.slides.filter((slide) => slide.id !== slideId),
    })),

  setCurrentSlideIndex: (index) => set({ currentSlideIndex: index }),

  setTheme: (theme) => set({ currentTheme: theme }),

  setIsGenerating: (isGenerating) => set({ isGenerating }),

  addBlock: (slideId, block) =>
    set((state) => ({
      slides: state.slides.map((slide) =>
        slide.id === slideId
          ? { ...slide, blocks: [...slide.blocks, block] }
          : slide
      ),
    })),

  updateBlock: (slideId, blockId, updates) =>
    set((state) => ({
      slides: state.slides.map((slide) =>
        slide.id === slideId
          ? {
              ...slide,
              blocks: slide.blocks.map((block) =>
                block.id === blockId ? { ...block, ...updates } : block
              ),
            }
          : slide
      ),
    })),

  deleteBlock: (slideId, blockId) =>
    set((state) => ({
      slides: state.slides.map((slide) =>
        slide.id === slideId
          ? {
              ...slide,
              blocks: slide.blocks.filter((block) => block.id !== blockId),
            }
          : slide
      ),
    })),
}));
