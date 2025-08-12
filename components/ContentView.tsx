"use client"

import type React from "react"

import { useState } from "react"
import { FolderIcon, File, ImageIcon, FileText } from "lucide-react"
import { Button } from "../components/ui/button"
import type { Folder, FileItem, ItemType } from "../types/filesystem"

interface ContentViewProps {
  folders: Folder[]
  files: FileItem[]
  selectedItems: Set<string>
  selectedItemTypes: Map<string, ItemType>
  onFolderSelect: (folder: Folder, event?: MouseEvent) => void
  onFileSelect: (file: FileItem, event?: MouseEvent) => void
  onContextMenu: (event: React.MouseEvent, targetId: string | null, targetType: ItemType | null) => void
  isLoading: boolean
  searchQuery: string
}

export function ContentView({
  folders,
  files,
  selectedItems,
  selectedItemTypes,
  onFolderSelect,
  onFileSelect,
  onContextMenu,
  isLoading,
  searchQuery,
}: ContentViewProps) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="h-8 w-8 text-green-600" />
    if (type.includes("pdf")) return <FileText className="h-8 w-8 text-red-600" />
    if (type.includes("document") || type.includes("text")) return <FileText className="h-8 w-8 text-blue-600" />
    return <File className="h-8 w-8 text-gray-600" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  // Filter items based on search query
  const filteredFolders = folders.filter((folder) => folder.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const filteredFiles = files.filter((file) => file.name.toLowerCase().includes(searchQuery.toLowerCase()))

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading...</span>
      </div>
    )
  }

  if (viewMode === "grid") {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{filteredFolders.length + filteredFiles.length} items</h2>
          <div className="flex gap-2">
            <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}>
              Grid
            </Button>
            <Button variant={viewMode === "list" ? "default" : "outline"} size="sm" onClick={() => setViewMode("list")}>
              List
            </Button>
          </div>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4"
          onContextMenu={(e) => onContextMenu(e, null, null)}
        >
          {/* Folders */}
          {filteredFolders.map((folder) => (
            <div
              key={folder.id}
              className={`
                p-3 rounded-lg border-2 cursor-pointer transition-all
                hover:shadow-md hover:border-blue-300
                ${selectedItems.has(folder.id) ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"}
              `}
              onClick={(e) => onFolderSelect(folder, e.nativeEvent)}
              onContextMenu={(e) => onContextMenu(e, folder.id, "folder")}
            >
              <div className="flex flex-col items-center text-center">
                <FolderIcon className="h-12 w-12 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900 truncate w-full">{folder.name}</span>
                <span className="text-xs text-gray-500 mt-1">{formatDate(folder.modifiedAt)}</span>
              </div>
            </div>
          ))}

          {/* Files */}
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className={`
                p-3 rounded-lg border-2 cursor-pointer transition-all
                hover:shadow-md hover:border-blue-300
                ${selectedItems.has(file.id) ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"}
              `}
              onClick={(e) => onFileSelect(file, e.nativeEvent)}
              onContextMenu={(e) => onContextMenu(e, file.id, "file")}
            >
              <div className="flex flex-col items-center text-center">
                {getFileIcon(file.type)}
                <span className="text-sm font-medium text-gray-900 truncate w-full mt-2">{file.name}</span>
                <span className="text-xs text-gray-500 mt-1">{formatFileSize(file.size)}</span>
              </div>
            </div>
          ))}
        </div>

        {filteredFolders.length === 0 && filteredFiles.length === 0 && (
          <div className="text-center py-12">
            <FolderIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{searchQuery ? "No items match your search" : "This folder is empty"}</p>
          </div>
        )}
      </div>
    )
  }

  // List view
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">{filteredFolders.length + filteredFiles.length} items</h2>
        <div className="flex gap-2">
          <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}>
            Grid
          </Button>
          <Button variant={viewMode === "list" ? "default" : "outline"} size="sm" onClick={() => setViewMode("list")}>
            List
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <div className="grid grid-cols-12 gap-4 p-3 border-b bg-gray-50 text-sm font-medium text-gray-700">
          <div className="col-span-6">Name</div>
          <div className="col-span-2">Size</div>
          <div className="col-span-2">Type</div>
          <div className="col-span-2">Modified</div>
        </div>

        <div onContextMenu={(e) => onContextMenu(e, null, null)}>
          {/* Folders */}
          {filteredFolders.map((folder) => (
            <div
              key={folder.id}
              className={`
                grid grid-cols-12 gap-4 p-3 border-b cursor-pointer hover:bg-gray-50
                ${selectedItems.has(folder.id) ? "bg-blue-50" : ""}
              `}
              onClick={(e) => onFolderSelect(folder, e.nativeEvent)}
              onContextMenu={(e) => onContextMenu(e, folder.id, "folder")}
            >
              <div className="col-span-6 flex items-center">
                <FolderIcon className="h-5 w-5 text-blue-600 mr-3" />
                <span className="font-medium">{folder.name}</span>
              </div>
              <div className="col-span-2 text-sm text-gray-500">—</div>
              <div className="col-span-2 text-sm text-gray-500">Folder</div>
              <div className="col-span-2 text-sm text-gray-500">{formatDate(folder.modifiedAt)}</div>
            </div>
          ))}

          {/* Files */}
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className={`
                grid grid-cols-12 gap-4 p-3 border-b cursor-pointer hover:bg-gray-50
                ${selectedItems.has(file.id) ? "bg-blue-50" : ""}
              `}
              onClick={(e) => onFileSelect(file, e.nativeEvent)}
              onContextMenu={(e) => onContextMenu(e, file.id, "file")}
            >
              <div className="col-span-6 flex items-center">
                {getFileIcon(file.type)}
                <span className="ml-3">{file.name}</span>
              </div>
              <div className="col-span-2 text-sm text-gray-500">{formatFileSize(file.size)}</div>
              <div className="col-span-2 text-sm text-gray-500">{file.type.split("/")[1]?.toUpperCase() || "File"}</div>
              <div className="col-span-2 text-sm text-gray-500">{formatDate(file.modifiedAt)}</div>
            </div>
          ))}
        </div>

        {filteredFolders.length === 0 && filteredFiles.length === 0 && (
          <div className="text-center py-12">
            <FolderIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{searchQuery ? "No items match your search" : "This folder is empty"}</p>
          </div>
        )}
      </div>
    </div>
  )
}
