"use client";

import { useRef, useState, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useDeckStore, SlideBlock, Theme } from "@/store/deckStore";
import { Trash2 } from "lucide-react";

interface EditableBlockProps {
  block: SlideBlock;
  slideId: string;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  theme: Theme;
}

export default function EditableBlock({
  block,
  slideId,
  isSelected,
  onSelect,
  onDelete,
  theme,
}: EditableBlockProps) {
  const { updateBlock } = useDeckStore();
  const blockRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, w: 0, h: 0 });

  const editor = useEditor({
    extensions: [StarterKit],
    content: block.type === "text" ? block.content : "",
    editable: block.type === "text",
    onUpdate: ({ editor }) => {
      if (block.type === "text") {
        updateBlock(slideId, block.id, { content: editor.getHTML() });
      }
    },
  });

  useEffect(() => {
    if (editor && block.type === "text" && editor.getHTML() !== block.content) {
      editor.commands.setContent(block.content);
    }
  }, [block.content, editor, block.type]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === blockRef.current || (e.target as HTMLElement).closest(".ProseMirror")) {
      e.stopPropagation();
      onSelect();
      setIsDragging(true);
      setDragStart({
        x: e.clientX - block.x,
        y: e.clientY - block.y,
      });
    }
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      w: block.width,
      h: block.height,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && blockRef.current) {
        const parent = blockRef.current.parentElement;
        if (!parent) return;

        const parentRect = parent.getBoundingClientRect();
        let newX = e.clientX - dragStart.x;
        let newY = e.clientY - dragStart.y;

        // Snap to grid (8px)
        const snapThreshold = 8;
        newX = Math.round(newX / snapThreshold) * snapThreshold;
        newY = Math.round(newY / snapThreshold) * snapThreshold;

        // Bounds checking
        newX = Math.max(0, Math.min(newX, parentRect.width - block.width));
        newY = Math.max(0, Math.min(newY, parentRect.height - block.height));

        updateBlock(slideId, block.id, { x: newX, y: newY });
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;

        const newWidth = Math.max(100, resizeStart.w + deltaX);
        const newHeight = Math.max(50, resizeStart.h + deltaY);

        updateBlock(slideId, block.id, { width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, resizeStart, block, slideId, updateBlock]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSelected && (e.key === "Delete" || e.key === "Backspace")) {
        if (!(e.target as HTMLElement).closest(".ProseMirror")) {
          e.preventDefault();
          onDelete();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSelected, onDelete]);

  return (
    <div
      ref={blockRef}
      className={`absolute cursor-move ${isSelected ? "ring-2 ring-blue-500" : ""}`}
      style={{
        left: `${block.x}px`,
        top: `${block.y}px`,
        width: `${block.width}px`,
        height: `${block.height}px`,
        zIndex: block.zIndex,
      }}
      onMouseDown={handleMouseDown}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {block.type === "text" ? (
        <div 
          className="w-full h-full overflow-auto p-2 tiptap-editor" 
          style={{ 
            color: theme.textColor,
            '--editor-text-color': theme.textColor 
          } as React.CSSProperties & { '--editor-text-color': string }}
        >
          <EditorContent editor={editor} />
        </div>
      ) : (
        <img
          src={block.content}
          alt="Slide content"
          className="w-full h-full object-contain"
          draggable={false}
        />
      )}

      {isSelected && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="absolute -top-8 right-0 p-1 bg-red-500 text-white rounded hover:bg-red-600"
            title="Delete block"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div
            className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize"
            onMouseDown={handleResizeMouseDown}
          />
        </>
      )}
    </div>
  );
}
