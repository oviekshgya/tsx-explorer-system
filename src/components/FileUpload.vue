<template>
  <div class="upload-container">
    <!-- Upload Button -->
    <button 
      @click="triggerFileUpload" 
      class="upload-btn"
      :disabled="isUploading"
    >
      <span class="upload-icon">📁</span>
      <span>{{ isUploading ? 'Uploading...' : 'Upload Files' }}</span>
    </button>

    <!-- Added folder upload button -->
    <button 
      @click="triggerFolderUpload" 
      class="upload-btn folder-btn"
      :disabled="isUploading"
    >
      <span class="upload-icon">📂</span>
      <span>{{ isUploading ? 'Uploading...' : 'Upload Folder' }}</span>
    </button>

    <!-- Hidden file input -->
    <input
      ref="fileInput"
      type="file"
      multiple
      @change="handleFileSelect"
      class="hidden-input"
    />

    <!-- Added hidden folder input -->
    <input
      ref="folderInput"
      type="file"
      webkitdirectory
      @change="handleFolderSelect"
      class="hidden-input"
    />

    <!-- Drag and Drop Zone -->
    <div
      v-if="showDropZone"
      class="drop-zone"
      :class="{ 'drag-over': isDragOver }"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <div class="drop-zone-content">
        <div class="drop-icon">📁</div>
        <p class="drop-text">Drop files or folders here to upload</p>
        <p class="drop-subtext">or click to browse</p>
      </div>
    </div>

    <!-- Upload Progress -->
    <div v-if="isUploading" class="upload-progress">
      <div class="progress-header">
        <span class="progress-title">{{ uploadTitle }}</span>
        <span class="progress-percentage">{{ Math.round(uploadProgress) }}%</span>
      </div>
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: `${uploadProgress}%` }"
        ></div>
      </div>
      <div class="upload-files-list">
        <div 
          v-for="file in uploadQueue" 
          :key="file.name"
          class="upload-file-item"
        >
          <span class="file-icon">📄</span>
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">{{ formatFileSize(file.size) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { folderService } from '../services/FolderService'
import type { FileItem, Folder } from '../types/FileSystem'

interface Props {
  targetFolderId: string | null
  showDropZone?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showDropZone: false
})

interface Emits {
  'upload-complete': [files: FileItem[], folders?: Folder[]]
  'upload-error': [error: string]
}

const emit = defineEmits<Emits>()

const fileInput = ref<HTMLInputElement>()
const folderInput = ref<HTMLInputElement>()
const isUploading = ref(false)
const uploadProgress = ref(0)
const uploadQueue = ref<File[]>([])
const isDragOver = ref(false)
const isUploadingFolder = ref(false)

const uploadTitle = computed(() => {
  if (isUploadingFolder.value) {
    return `Uploading folder with ${uploadQueue.value.length} file(s)`
  }
  return `Uploading ${uploadQueue.value.length} file(s)`
})

const triggerFileUpload = (): void => {
  if (!isUploading.value) {
    fileInput.value?.click()
  }
}

const triggerFolderUpload = (): void => {
  if (!isUploading.value) {
    folderInput.value?.click()
  }
}

const handleFileSelect = (event: Event): void => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    uploadFiles(Array.from(target.files))
  }
}

const handleFolderSelect = (event: Event): void => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    uploadFolder(Array.from(target.files))
  }
}

const handleDragOver = (event: DragEvent): void => {
  event.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = (event: DragEvent): void => {
  event.preventDefault()
  isDragOver.value = false
}

const handleDrop = (event: DragEvent): void => {
  event.preventDefault()
  isDragOver.value = false
  
  if (event.dataTransfer?.files) {
    const files = Array.from(event.dataTransfer.files)
    
    // Check if it's a folder drop (has webkitRelativePath)
    const hasRelativePaths = files.some(file => (file as any).webkitRelativePath)
    
    if (hasRelativePaths) {
      uploadFolder(files)
    } else {
      uploadFiles(files)
    }
  }
}

const uploadFiles = async (files: File[]): Promise<void> => {
  if (!props.targetFolderId || files.length === 0) return

  try {
    isUploading.value = true
    isUploadingFolder.value = false
    uploadProgress.value = 0
    uploadQueue.value = files

    const uploadedFiles = await folderService.uploadFiles(
      files, 
      props.targetFolderId,
      (progress: number) => {
        uploadProgress.value = progress
      }
    )

    emit('upload-complete', uploadedFiles)
  } catch (error) {
    emit('upload-error', error instanceof Error ? error.message : 'Upload failed')
  } finally {
    isUploading.value = false
    uploadProgress.value = 0
    uploadQueue.value = []
    
    // Reset file input
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
}

const uploadFolder = async (files: File[]): Promise<void> => {
  if (!props.targetFolderId || files.length === 0) return

  try {
    isUploading.value = true
    isUploadingFolder.value = true
    uploadProgress.value = 0
    uploadQueue.value = files

    // Prepare folder structure
    const folderFiles = files.map(file => ({
      file,
      relativePath: (file as any).webkitRelativePath || file.name
    }))

    const result = await folderService.uploadFolder(
      folderFiles,
      props.targetFolderId,
      (progress: number) => {
        uploadProgress.value = progress
      }
    )

    emit('upload-complete', result.files, result.folders)
  } catch (error) {
    emit('upload-error', error instanceof Error ? error.message : 'Folder upload failed')
  } finally {
    isUploading.value = false
    isUploadingFolder.value = false
    uploadProgress.value = 0
    uploadQueue.value = []
    
    // Reset folder input
    if (folderInput.value) {
      folderInput.value.value = ''
    }
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<style scoped>
.upload-container {
  position: relative;
  display: flex;
  gap: 8px;
  align-items: center;
}

.upload-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.upload-btn:hover:not(:disabled) {
  background: #059669;
}

.upload-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

/* Added folder button styling */
.folder-btn {
  background: #3b82f6;
}

.folder-btn:hover:not(:disabled) {
  background: #2563eb;
}

.upload-icon {
  font-size: 16px;
}

.hidden-input {
  display: none;
}

.drop-zone {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(59, 130, 246, 0.1);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.drop-zone.drag-over {
  background: rgba(59, 130, 246, 0.2);
}

.drop-zone-content {
  background: white;
  border: 2px dashed #3b82f6;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  max-width: 400px;
}

.drop-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.drop-text {
  font-size: 18px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 8px 0;
}

.drop-subtext {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.upload-progress {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  padding: 16px;
  min-width: 320px;
  z-index: 1000;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-title {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.progress-percentage {
  font-size: 14px;
  color: #6b7280;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-fill {
  height: 100%;
  background: #10b981;
  transition: width 0.3s ease;
}

.upload-files-list {
  max-height: 120px;
  overflow-y: auto;
}

.upload-file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
}

.file-icon {
  font-size: 14px;
}

.file-name {
  flex: 1;
  color: #374151;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  color: #6b7280;
  font-size: 12px;
}

/* Added responsive styles for mobile */
@media (max-width: 480px) {
  .upload-container {
    flex-direction: column;
    width: 100%;
  }
  
  .upload-btn {
    width: 100%;
    justify-content: center;
  }
  
  .upload-progress {
    left: 10px;
    right: 10px;
    bottom: 10px;
    min-width: auto;
  }
}
</style>
