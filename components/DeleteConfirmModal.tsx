"use client"

import { Button } from "../components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog"
import type { ItemType } from "../types/filesystem"

interface DeleteConfirmModalProps {
  items: Array<{ id: string; name: string; type: ItemType }>
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteConfirmModal({ items, onConfirm, onCancel }: DeleteConfirmModalProps) {
  const itemCount = items.length
  const itemText = itemCount === 1 ? "item" : "items"

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Delete {itemCount} {itemText}?
          </DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-gray-600 mb-4">
            Are you sure you want to delete the following {itemText}? This action cannot be undone.
          </p>

          <div className="max-h-32 overflow-y-auto bg-gray-50 rounded p-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-2 py-1">
                <span className="text-sm">
                  {item.type === "folder" ? "📁" : "📄"} {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
