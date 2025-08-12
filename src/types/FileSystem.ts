export interface Folder {
  id: string
  name: string
  path: string
  parentId: string | null
  createdAt: Date
  modifiedAt: Date
  children?: Folder[]
}

export interface FileItem {
  id: string
  name: string
  path: string
  parentId: string | null
  size: number
  type: string
  createdAt: Date
  modifiedAt: Date
}

export type ItemType = "folder" | "file"

export interface UploadProgress {
  fileName: string
  progress: number
  status: "uploading" | "completed" | "error"
}
