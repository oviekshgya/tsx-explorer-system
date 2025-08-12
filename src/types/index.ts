export interface Folder {
  id: string
  name: string
  path: string
  parentId: string | null
  createdAt: string
  modifiedAt: string
}

export interface File {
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
  files: File[]
}
