/**
 * کامپوننت لیست قابل کشیدن و رها کردن (Drag & Drop)
 * برای مرتب‌سازی آیتم‌ها با ماوس
 * — بدون نیاز به پکیج خارجی
 * — RTL friendly
 */
import { useState, useRef, useCallback, ReactNode } from "react";
import { GripVertical } from "lucide-react";

export interface DragDropItem {
  id: string;
  [key: string]: any;
}

interface DragDropListProps<T extends DragDropItem> {
  items: T[];
  onReorder: (items: T[]) => void;
  renderItem: (item: T, index: number, dragHandle: ReactNode) => ReactNode;
  className?: string;
}

export function DragDropList<T extends DragDropItem>({ items, onReorder, renderItem, className }: DragDropListProps<T>) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const dragItem = useRef<T | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    dragItem.current = items[index];
    setDragIdx(index);
    e.dataTransfer.effectAllowed = "move";
    // تصویر بی‌رنگ برای نشانگر
    const ghost = document.createElement("div");
    ghost.style.opacity = "0";
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 0, 0);
    setTimeout(() => ghost.remove(), 0);
  }, [items]);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setOverIdx(index);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === index) {
      setDragIdx(null);
      setOverIdx(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(index, 0, moved);
    onReorder(next);
    setDragIdx(null);
    setOverIdx(null);
  }, [items, dragIdx, onReorder]);

  const handleDragEnd = useCallback(() => {
    setDragIdx(null);
    setOverIdx(null);
  }, []);

  const dragHandle = (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, -1)}
      className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted/60 transition-colors shrink-0"
      title="بکشید و رها کنید"
    >
      <GripVertical className="h-4 w-4 text-muted-foreground/40" />
    </div>
  );

  return (
    <div className={`space-y-1 ${className || ""}`}>
      {items.map((item, index) => (
        <div
          key={item.id}
          draggable
          onDragStart={(e) => handleDragStart(e, index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDrop={(e) => handleDrop(e, index)}
          onDragEnd={handleDragEnd}
          className={`transition-all duration-150 ${
            dragIdx === index
              ? "opacity-40 scale-[0.98]"
              : overIdx === index
                ? "border-t-2 border-primary/50"
                : ""
          }`}
        >
          {renderItem(item, index, (
            <div
              draggable
              onDragStart={(e) => {
                e.stopPropagation();
                handleDragStart(e, index);
              }}
              className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted/60 transition-colors shrink-0"
              title="بکشید و رها کنید"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground/40" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
