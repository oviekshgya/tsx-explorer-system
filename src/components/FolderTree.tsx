"use client"

import type React from "react"
import { useState } from "react"
import type { Folder, ItemType } from "../types/filesystem"

interface FolderTreeProps {
  folders: Folder[]
  selectedFolderId: string | null
  onFolderSelect: (folder: Folder, event?: MouseEvent) => void
  onContextMenu: (event: React.MouseEvent, targetId: string | null, targetType: ItemType | null) => void
}

export function FolderTree({ folders, selectedFolderId, onFolderSelect, onContextMenu }: FolderTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(folders.filter((f) => ["Documents", "Downloads", "Pictures"].includes(f.name)).map((f) => f.id)),
  )

  const rootFolders = folders.filter((f) => f.parentId === null)

  const toggleExpanded = (folderId: string, event: React.MouseEvent) => {
    event.stopPropagation()
    setExpandedFolders((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(folderId)) {
        newSet.delete(folderId)
      } else {
        newSet.add(folderId)
      }
      return newSet
    })
  }

  const renderFolder = (folder: Folder, level = 0) => {
    const hasChildren = folders.some((f) => f.parentId === folder.id)
    const isSelected = selectedFolderId === folder.id
    const isExpanded = expandedFolders.has(folder.id)

    return (
      <div key={folder.id} className="select-none">
        <div
          className={`
            flex items-center h-6 px-1 cursor-pointer text-sm
            ${isSelected ? "bg-blue-100 text-blue-900" : "hover:bg-gray-50"}
          `}
          style={{ paddingLeft: `${level * 16 + 4}px` }}
          onClick={(e) => onFolderSelect(folder, e.nativeEvent)}
          onContextMenu={(e) => onContextMenu(e, folder.id, "folder")}
        >
          {hasChildren ? (
            <button
              onClick={(e) => toggleExpanded(folder.id, e)}
              className="flex items-center justify-center w-4 h-4 mr-1 text-gray-600 hover:text-gray-800"
            >
              <span className="text-xs font-bold">{isExpanded ? "▼" : "►"}</span>
            </button>
          ) : (
            <div className="w-5" />
          )}

          <span className="mr-2">📁</span>
          <span className="truncate text-gray-800">{folder.name}</span>
        </div>

        {hasChildren && isExpanded && (
          <div>
            {folders.filter((f) => f.parentId === folder.id).map((childFolder) => renderFolder(childFolder, level + 1))}
          </div>
        )}
      </div>
    )
  }

  return <div className="py-2">{rootFolders.map((folder) => renderFolder(folder))}</div>
}
