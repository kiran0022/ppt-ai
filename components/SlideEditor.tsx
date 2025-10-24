"use client";

import { useEffect, useRef, useState } from "react";
import { useDeckStore, Slide, Theme, SlideBlock } from "@/store/deckStore";
import { Plus, Image as ImageIcon, Type, Trash2 } from "lucide-react";
import EditableBlock from "./EditableBlock";

interface SlideEditorProps {
  slide: Slide;
  theme: Theme;
}

export default function SlideEditor({ slide, theme }: SlideEditorProps) {
  const { updateBlock, addBlock, deleteBlock } = useDeckStore();
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleAddTextBlock = () => {
    const newBlock: SlideBlock = {
      id: `block-${Date.now()}`,
      type: "text",
      content: "",
      x: 50,
      y: 50,
      width: 400,
      height: 100,
      zIndex: slide.blocks.length,
    };
    addBlock(slide.id, newBlock);
  };

  const handleAddImageBlock = () => {
    const url = prompt("Enter image URL:");
    if (url) {
      const newBlock: SlideBlock = {
        id: `block-${Date.now()}`,
        type: "image",
        content: url,
        x: 50,
        y: 50,
        width: 300,
        height: 200,
        zIndex: slide.blocks.length,
      };
      addBlock(slide.id, newBlock);
    }
  };

  const handleDeleteBlock = (blockId: string) => {
    deleteBlock(slide.id, blockId);
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={handleAddTextBlock}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Type className="w-4 h-4" />
          Add Text
        </button>
        <button
          onClick={handleAddImageBlock}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <ImageIcon className="w-4 h-4" />
          Add Image
        </button>
      </div>

      <div
        ref={canvasRef}
        className="relative w-full aspect-video rounded-lg shadow-lg overflow-hidden"
        style={{
          background: theme.background,
          color: theme.textColor,
          fontFamily: theme.fontFamily,
        }}
        onClick={() => setSelectedBlockId(null)}
      >
        {slide.blocks.map((block) => (
          <EditableBlock
            key={block.id}
            block={block}
            slideId={slide.id}
            isSelected={selectedBlockId === block.id}
            onSelect={() => setSelectedBlockId(block.id)}
            onDelete={() => handleDeleteBlock(block.id)}
            theme={theme}
          />
        ))}

        {slide.blocks.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center opacity-50">
              <Plus className="w-12 h-12 mx-auto mb-2" />
              <p>Click "Add Text" or "Add Image" to start</p>
            </div>
          </div>
        )}
      </div>

      {selectedBlockId && (
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">
            Selected block: {selectedBlockId}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Drag to move • Resize handles to scale • Press Delete to remove
          </p>
        </div>
      )}
    </div>
  );
}
