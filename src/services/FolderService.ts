import { mockFolders, mockFiles } from "./mockData" // Assuming mockFolders and mockFiles are declared elsewhere
import type { Folder, FileItem } from "../types/FileSystem"

class FolderService {
  async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  getAllChildFolders(folderId: string): string[] {
    // Implementation to get all child folders
    return []
  }

  async createFolder(name: string, parentId: string | null): Promise<Folder> {
    try {
      await this.delay(300)

      const parentFolder = parentId ? mockFolders.find((f) => f.id === parentId) : null
      const parentPath = parentFolder ? parentFolder.path : ""

      const newFolder: Folder = {
        id: `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: name,
        path: parentPath ? `${parentPath}/${name}` : `/${name}`,
        parentId: parentId,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      }

      mockFolders.push(newFolder)
      return newFolder
    } catch (error: unknown) {
      console.error("Error creating folder:", error)
      throw new Error("Failed to create folder")
    }
  }

  async createFile(name: string, extension: string, folderId: string | null): Promise<FileItem> {
    try {
      await this.delay(300)

      const fileName = extension ? `${name}.${extension}` : name

      const newFile: FileItem = {
        id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: fileName,
        extension: extension || "txt",
        size: 0,
        folderId: folderId,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      }

      mockFiles.push(newFile)
      return newFile
    } catch (error: unknown) {
      console.error("Error creating file:", error)
      throw new Error("Failed to create file")
    }
  }

  // Added uploadFiles method for file upload functionality
  async uploadFiles(
    files: File[],
    targetFolderId: string | null,
    onProgress?: (progress: number) => void,
  ): Promise<FileItem[]> {
    try {
      const uploadedFiles: FileItem[] = []
      const totalFiles = files.length

      for (let i = 0; i < files.length; i++) {
        const file = files[i]

        // Simulate upload progress
        if (onProgress) {
          onProgress((i / totalFiles) * 100)
        }

        // Simulate upload time based on file size
        const uploadTime = Math.min(Math.max(file.size / 100000, 500), 3000)
        await this.delay(uploadTime)

        // Extract file extension
        const nameParts = file.name.split(".")
        const extension = nameParts.length > 1 ? nameParts.pop() || "txt" : "txt"
        const nameWithoutExt = nameParts.join(".")

        // Create file item
        const newFile: FileItem = {
          id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          extension: extension,
          size: file.size,
          folderId: targetFolderId,
          createdAt: new Date().toISOString(),
          modifiedAt: new Date().toISOString(),
        }

        mockFiles.push(newFile)
        uploadedFiles.push(newFile)

        // Update progress
        if (onProgress) {
          onProgress(((i + 1) / totalFiles) * 100)
        }
      }

      return uploadedFiles
    } catch (error: unknown) {
      console.error("Error uploading files:", error)
      throw new Error("Failed to upload files")
    }
  }

  // Added uploadFolder method for folder upload functionality
  async uploadFolder(
    folderFiles: { file: File; relativePath: string }[],
    targetFolderId: string | null,
    onProgress?: (progress: number) => void,
  ): Promise<{ folders: Folder[]; files: FileItem[] }> {
    try {
      const createdFolders: Folder[] = []
      const uploadedFiles: FileItem[] = []
      const folderMap = new Map<string, string>() // relativePath -> folderId

      // Sort files by path depth to create folders first
      const sortedFiles = folderFiles.sort((a, b) => {
        const depthA = a.relativePath.split("/").length
        const depthB = b.relativePath.split("/").length
        return depthA - depthB
      })

      const totalItems = sortedFiles.length

      for (let i = 0; i < sortedFiles.length; i++) {
        const { file, relativePath } = sortedFiles[i]
        const pathParts = relativePath.split("/")
        const fileName = pathParts.pop() || file.name
        const folderPath = pathParts.join("/")

        // Create folders if they don't exist
        let currentFolderId = targetFolderId
        if (folderPath) {
          const folderParts = folderPath.split("/")
          let currentPath = ""

          for (const folderName of folderParts) {
            currentPath = currentPath ? `${currentPath}/${folderName}` : folderName

            if (!folderMap.has(currentPath)) {
              const newFolder = await this.createFolder(folderName, currentFolderId)
              folderMap.set(currentPath, newFolder.id)
              createdFolders.push(newFolder)
            }

            currentFolderId = folderMap.get(currentPath) || null
          }
        }

        // Upload file
        const uploadTime = Math.min(Math.max(file.size / 100000, 200), 2000)
        await this.delay(uploadTime)

        const nameParts = fileName.split(".")
        const extension = nameParts.length > 1 ? nameParts.pop() || "txt" : "txt"

        const newFile: FileItem = {
          id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: fileName,
          extension: extension,
          size: file.size,
          folderId: currentFolderId,
          createdAt: new Date().toISOString(),
          modifiedAt: new Date().toISOString(),
        }

        mockFiles.push(newFile)
        uploadedFiles.push(newFile)

        // Update progress
        if (onProgress) {
          onProgress(((i + 1) / totalItems) * 100)
        }
      }

      return { folders: createdFolders, files: uploadedFiles }
    } catch (error: unknown) {
      console.error("Error uploading folder:", error)
      throw new Error("Failed to upload folder")
    }
  }

  // ✅ NEW: Delete folder method
  async deleteFolder(folderId: string): Promise<void> {
    try {
      await this.delay(300)

      // Remove folder and all its children
      const toDelete = this.getAllChildFolders(folderId)
      toDelete.push(folderId)

      // Remove folders
      toDelete.forEach((id) => {
        const index = mockFolders.findIndex((f) => f.id === id)
        if (index !== -1) {
          mockFolders.splice(index, 1)
        }
      })

      // Remove files in these folders
      toDelete.forEach((id) => {
        const fileIndices = mockFiles
          .map((f, i) => (f.folderId === id ? i : -1))
          .filter((i) => i !== -1)
          .reverse()

        fileIndices.forEach((i) => mockFiles.splice(i, 1))
      })
    } catch (error: unknown) {
      console.error("Error deleting folder:", error)
      throw new Error("Failed to delete folder")
    }
  }

  // Added delete file method
  async deleteFile(fileId: string): Promise<void> {
    try {
      await this.delay(200)

      const fileIndex = mockFiles.findIndex((f) => f.id === fileId)
      if (fileIndex === -1) throw new Error("File not found")

      mockFiles.splice(fileIndex, 1)
    } catch (error: unknown) {
      console.error("Error deleting file:", error)
      throw new Error("Failed to delete file")
    }
  }

  // Added batch delete method for multi-select
  async deleteItems(items: Array<{ id: string; type: "folder" | "file" }>): Promise<void> {
    try {
      await this.delay(500)

      // Delete files first, then folders (to avoid dependency issues)
      const files = items.filter((item) => item.type === "file")
      const folders = items.filter((item) => item.type === "folder")

      // Delete files
      for (const file of files) {
        await this.deleteFile(file.id)
      }

      // Delete folders
      for (const folder of folders) {
        await this.deleteFolder(folder.id)
      }
    } catch (error: unknown) {
      console.error("Error deleting items:", error)
      throw new Error("Failed to delete items")
    }
  }
}

export const folderService = new FolderService()
