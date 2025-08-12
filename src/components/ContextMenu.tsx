"use client"

import { useEffect, useRef } from "react"
import { FolderPlus, FilePlus, Trash2 } from "lucide-react"

interface ContextMenuProps {
  x: number
  y: number
  onClose: () => void
  onCreateFolder: () => void
  onCreateFile: () => void
  onDelete: () => void
  hasSelection: boolean
}

export function ContextMenu({ x, y, onClose, onCreateFolder, onCreateFile, onDelete, hasSelection }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [onClose])

  return (
    <div
      ref={menuRef}
      className="fixed bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50 min-w-48"
      style={{ left: x, top: y }}
    >
      <button className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3" onClick={onCreateFolder}>
        <FolderPlus className="h-4 w-4" />
        New Folder
      </button>

      <button className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3" onClick={onCreateFile}>
        <FilePlus className="h-4 w-4" />
        New File
      </button>

      {hasSelection && (
        <>
          <hr className="my-2" />
          <button
            className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-red-600"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </>
      )}
    </div>
  )
}
