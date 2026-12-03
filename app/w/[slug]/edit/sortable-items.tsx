"use client"

import type React from "react"
import { useId } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"
import type { WishlistItem } from "@/types"
import { cn } from "@/lib/utils"

// Drag an item by its handle to reorder. Works with a mouse, a finger (press and hold briefly,
// so scrolling still works) and the keyboard (focus the handle, Space, arrow keys, Space).
export default function SortableItems({
  items,
  disabled,
  onReorder,
  renderItem,
}: {
  items: WishlistItem[]
  disabled: boolean
  onReorder: (next: WishlistItem[]) => void
  renderItem: (item: WishlistItem) => React.ReactNode
}) {
  // dnd-kit numbers its screen-reader ids with a global counter, which differs between the server
  // render and the browser (a hydration mismatch). useId is the same on both.
  const dndId = useId()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = items.findIndex((i) => i.id === active.id)
    const to = items.findIndex((i) => i.id === over.id)
    if (from < 0 || to < 0) return
    onReorder(arrayMove(items, from, to))
  }

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: "To reorder, press Space, use the arrow keys to move the item, then press Space again to drop it.",
        },
      }}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy} disabled={disabled}>
        <ul className="space-y-3">
          {items.map((item) => (
            <SortableRow key={item.id} item={item} showHandle={!disabled && items.length > 1}>
              {renderItem(item)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function SortableRow({
  item,
  showHandle,
  children,
}: {
  item: WishlistItem
  showHandle: boolean
  children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("relative flex items-stretch gap-1.5", isDragging && "z-10 opacity-90 shadow-lg rounded-xl")}
    >
      {showHandle && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${item.title}`}
          className={cn(
            "flex w-6 flex-shrink-0 touch-none items-center justify-center rounded-md text-gray-400 hover:bg-black/5 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}
      <div className="flex-1 min-w-0">{children}</div>
    </li>
  )
}
