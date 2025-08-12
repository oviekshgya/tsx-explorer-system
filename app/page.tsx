"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { FolderTree } from "../components/FolderTree"
import { ContextMenu } from "../components/ContextMenu"
import { CreateItemModal } from "../components/CreateItemModal"
import { DeleteConfirmModal } from "../components/DeleteConfirmModal"
import { FileUpload } from "../components/FileUpload"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Menu, Search, Upload, RefreshCw } from "lucide-react"
import { folderService } from "../services/folderService"
import type { Folder, ItemType } from "../types/filesystem"

export default function WindowsExplorer() {
  const [allFolders, setAllFolders] = useState<Folder[]>([])
  const [rightPanelFolders, setRightPanelFolders] = useState<Folder[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    targetId: string | null
    targetType: ItemType | null
  } | null>(null)
  const [showCreateModal, setShowCreateModal] = useState<{
    type: "folder" | "file"
    parentId: string | null
  } | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<{
    items: Array<{ id: string; name: string; type: ItemType }>
  } | null>(null)
  const [showUpload, setShowUpload] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadAllFolders()
  }, [])

  const loadAllFolders = async () => {
    setIsLoading(true)
    try {
      const folders = await folderService.getAllFolders()
      setAllFolders(folders)
    } catch (error) {
      console.error("Error loading folders:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFolderSelect = async (folder: Folder, event?: MouseEvent) => {
    if (event?.ctrlKey || event?.metaKey) {
      // Multi-select with Ctrl/Cmd
      const newSelected = new Set(selectedItems)
      if (newSelected.has(folder.id)) {
        newSelected.delete(folder.id)
      } else {
        newSelected.add(folder.id)
      }
      setSelectedItems(newSelected)
    } else {
      // Single select and load subfolders
      setSelectedFolderId(folder.id)
      setSelectedItems(new Set([folder.id]))
      setIsMobileSidebarOpen(false)

      // Load direct subfolders for right panel
      try {
        const subfolders = await folderService.getDirectSubfolders(folder.id)
        setRightPanelFolders(subfolders)
      } catch (error) {
        console.error("Error loading subfolders:", error)
        setRightPanelFolders([])
      }
    }
  }

  const handleContextMenu = (event: React.MouseEvent, targetId: string | null, targetType: ItemType | null) => {
    event.preventDefault()
    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      targetId,
      targetType,
    })
  }

  const handleCreateItem = async (name: string, type: "folder" | "file", parentId: string | null) => {
    try {
      const parentFolder = parentId ? allFolders.find((f) => f.id === parentId) : null
      const parentPath = parentFolder?.path || "/"

      if (type === "folder") {
        await folderService.createFolder(name, parentPath)
      } else {
        await folderService.createFile(name, parentPath)
      }

      // Reload data
      await loadAllFolders()
      if (selectedFolderId) {
        const subfolders = await folderService.getDirectSubfolders(selectedFolderId)
        setRightPanelFolders(subfolders)
      }
      setShowCreateModal(null)
    } catch (error) {
      console.error("Error creating item:", error)
    }
  }

  const handleDeleteItems = async () => {
    if (!showDeleteModal) return

    try {
      for (const item of showDeleteModal.items) {
        if (item.type === "folder") {
          await folderService.deleteFolder(item.id)
        } else {
          await folderService.deleteFile(item.id)
        }
      }

      // Reload data
      await loadAllFolders()
      if (selectedFolderId) {
        const subfolders = await folderService.getDirectSubfolders(selectedFolderId)
        setRightPanelFolders(subfolders)
      }
      setSelectedItems(new Set())
      setShowDeleteModal(null)
    } catch (error) {
      console.error("Error deleting items:", error)
    }
  }

  const handleUploadFiles = async (files: FileList) => {
    try {
      const parentFolder = selectedFolderId ? allFolders.find((f) => f.id === selectedFolderId) : null
      const parentPath = parentFolder?.path || "/"

      await folderService.uploadFiles(files, parentPath)
      await loadAllFolders()

      if (selectedFolderId) {
        const subfolders = await folderService.getDirectSubfolders(selectedFolderId)
        setRightPanelFolders(subfolders)
      }
    } catch (error) {
      console.error("Error uploading files:", error)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Delete" && selectedItems.size > 0) {
      const itemsToDelete = Array.from(selectedItems).map((id) => {
        const folder = allFolders.find((f) => f.id === id)
        return {
          id,
          name: folder?.name || "Unknown",
          type: "folder" as ItemType,
        }
      })
      setShowDeleteModal({ items: itemsToDelete })
    }
  }

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [selectedItems, allFolders])

  const filteredRightPanelFolders = rightPanelFolders.filter((folder) =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium">📁 File Explorer</span>
          </div>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search folders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowUpload(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
            <Button variant="outline" size="sm" onClick={loadAllFolders} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Complete Folder Tree */}
        <div
          className={`
          ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 transition-transform duration-300 ease-in-out
          fixed md:relative z-30 md:z-0
          w-64 bg-white border-r border-gray-200 h-full
        `}
        >
          <div className="p-4">
            <h3 className="font-medium text-gray-900 mb-3">Folders</h3>
            <FolderTree
              folders={allFolders}
              selectedFolderId={selectedFolderId}
              onFolderSelect={handleFolderSelect}
              onContextMenu={handleContextMenu}
            />
          </div>
        </div>

        {/* Mobile Overlay */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* Right Panel - Direct Subfolders */}
        <div className="flex-1 overflow-auto bg-white">
          <div className="p-6">
            {selectedFolderId ? (
              <>
                <h3 className="font-medium text-gray-900 mb-4">
                  Subfolders in {allFolders.find((f) => f.id === selectedFolderId)?.name}
                </h3>
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
                    <span className="ml-2 text-gray-500">Loading...</span>
                  </div>
                ) : filteredRightPanelFolders.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredRightPanelFolders.map((folder) => (
                      <div
                        key={folder.id}
                        className={`
                          p-4 rounded-lg border cursor-pointer transition-colors
                          ${
                            selectedItems.has(folder.id)
                              ? "bg-blue-50 border-blue-200"
                              : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                          }
                        `}
                        onClick={(e) => handleFolderSelect(folder, e.nativeEvent)}
                        onContextMenu={(e) => handleContextMenu(e, folder.id, "folder")}
                      >
                        <div className="flex flex-col items-center text-center">
                          <span className="text-3xl mb-2">📁</span>
                          <span className="text-sm text-gray-700 truncate w-full">{folder.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    {searchQuery ? "No folders match your search" : "No subfolders in this folder"}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Select a folder from the left panel to view its subfolders
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onCreateFolder={() => {
            setShowCreateModal({ type: "folder", parentId: contextMenu.targetId })
            setContextMenu(null)
          }}
          onCreateFile={() => {
            setShowCreateModal({ type: "file", parentId: contextMenu.targetId })
            setContextMenu(null)
          }}
          onDelete={() => {
            const itemsToDelete = Array.from(selectedItems).map((id) => {
              const folder = allFolders.find((f) => f.id === id)
              return {
                id,
                name: folder?.name || "Unknown",
                type: "folder" as ItemType,
              }
            })
            setShowDeleteModal({ items: itemsToDelete })
            setContextMenu(null)
          }}
          hasSelection={selectedItems.size > 0}
        />
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateItemModal
          type={showCreateModal.type}
          onConfirm={(name) => handleCreateItem(name, showCreateModal.type, showCreateModal.parentId)}
          onCancel={() => setShowCreateModal(null)}
        />
      )}

      {showDeleteModal && (
        <DeleteConfirmModal
          items={showDeleteModal.items}
          onConfirm={handleDeleteItems}
          onCancel={() => setShowDeleteModal(null)}
        />
      )}

      {showUpload && <FileUpload onUpload={handleUploadFiles} onClose={() => setShowUpload(false)} />}

      {/* Hidden file input for upload */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) {
            handleUploadFiles(e.target.files)
          }
        }}
      />
    </div>
  )
}
