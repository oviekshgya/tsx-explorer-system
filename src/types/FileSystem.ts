export interface Folder {
  id: string
  name: string
  path: string
  parentId: string | null
  createdAt: string
  modifiedAt: string
}

export interface FileItem {
  id: string
  name: string
  extension: string
  size: number
  folderId: string
  createdAt: string
  modifiedAt: string
}

export interface FolderStructureResponse {
  folders: Folder[]
  files: FileItem[]
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export enum ViewMode {
  GRID = "grid",
  LIST = "list",
}

export type ItemType = "folder" | "file"

export interface SelectableItem {
  id: string
  name: string
  type: ItemType
}

export interface SearchResult {
  folders: Folder[]
  files: FileItem[]
  totalCount: number
  query: string
}

// ✅ NEW: Context menu data interface
export interface ContextMenuData {
  show: boolean
  x: number
  y: number
  targetFolder: Folder | null
  targetFile: FileItem | null // Added targetFile
}

// ✅ NEW: Create item data interface
export interface CreateItemData {
  type: "folder" | "file"
  name: string
  extension?: string
  parentId: string | null
}

export const isFolder = (item: Folder | FileItem): item is Folder => {
  return "parentId" in item
}

export const isFile = (item: Folder | FileItem): item is FileItem => {
  return "extension" in item && "size" in item
}
