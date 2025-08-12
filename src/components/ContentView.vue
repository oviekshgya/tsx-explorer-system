<template>
  <div class="content-view">
    <div v-if="!selectedFolder" class="empty-state">
      <div class="empty-icon">📁</div>
      <p>Select a folder from the left panel to view its contents</p>
    </div>
    
    <div v-else class="content-grid">
      <!-- Direct Subfolders -->
      <div
        v-for="subfolder in directSubfolders"
        :key="subfolder.id"
        class="content-item folder-item"
        @click="handleFolderClick(subfolder, $event)"
      >
        <div class="item-icon">📁</div>
        <div class="item-name">{{ subfolder.name }}</div>
        <div class="item-type">Folder</div>
        <div class="item-modified">{{ formatDate(subfolder.modifiedAt) }}</div>
      </div>
      
      <!-- Files in selected folder -->
      <div
        v-for="file in filesInSelectedFolder"
        :key="file.id"
        class="content-item file-item"
      >
        <div class="item-icon">{{ getFileIcon(file.extension) }}</div>
        <div class="item-name">{{ file.name }}</div>
        <div class="item-type">{{ file.extension.toUpperCase() }} File</div>
        <div class="item-modified">{{ formatDate(file.modifiedAt) }}</div>
      </div>
      
      <div v-if="directSubfolders.length === 0 && filesInSelectedFolder.length === 0" class="empty-folder">
        <div class="empty-icon">📂</div>
        <p>This folder is empty</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Folder, FileItem } from '../types/FileSystem'

interface Props {
  selectedFolder: Folder | null
  folders: Folder[]
  files: FileItem[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'folder-select': [folder: Folder, event?: MouseEvent]
}>()

const handleFolderClick = (folder: Folder, event: MouseEvent) => {
  // Create event object with detail set to 2 to trigger navigation in App.vue
  const eventWithDetail = {
    ...event,
    detail: 2,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey
  } as MouseEvent
  
  emit('folder-select', folder, eventWithDetail)
}

const directSubfolders = computed(() => {
  if (!props.selectedFolder) return []
  return props.folders.filter(folder => folder.parentId === props.selectedFolder!.id)
})

const filesInSelectedFolder = computed(() => {
  if (!props.selectedFolder) return []
  return props.files.filter(file => file.folderId === props.selectedFolder!.id)
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getFileIcon = (extension: string) => {
  const iconMap: Record<string, string> = {
    'txt': '📄',
    'doc': '📄',
    'docx': '📄',
    'pdf': '📕',
    'jpg': '🖼️',
    'jpeg': '🖼️',
    'png': '🖼️',
    'gif': '🖼️',
    'mp3': '🎵',
    'mp4': '🎬',
    'zip': '📦',
    'js': '📜',
    'ts': '📜',
    'html': '🌐',
    'css': '🎨'
  }
  return iconMap[extension.toLowerCase()] || '📄'
}
</script>

<style scoped>
.content-view {
  height: 100%;
  padding: 0 16px;
}

/* Made empty state responsive */
.empty-state, .empty-folder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  text-align: center;
  padding: 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

/* Made empty state responsive for mobile */
@media (max-width: 768px) {
  .empty-state p, .empty-folder p {
    font-size: 14px;
    line-height: 1.5;
  }
  
  .empty-icon {
    font-size: 3rem;
  }
}

/* Made content grid fully responsive */
.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  padding: 1rem 0;
}

/* Added responsive breakpoints for different screen sizes */
@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 0.875rem;
  }
}

@media (max-width: 768px) {
  .content-view {
    padding: 0 12px;
  }
  
  .content-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.75rem;
    padding: 0.75rem 0;
  }
}

@media (max-width: 480px) {
  .content-view {
    padding: 0 8px;
  }
  
  .content-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 0.5rem;
    padding: 0.5rem 0;
  }
}

/* Made content items responsive */
.content-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  min-height: 120px;
}

.content-item:hover {
  border-color: #2196f3;
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.1);
  transform: translateY(-2px);
}

.folder-item:hover {
  background-color: #f3f8ff;
}

/* Made content items responsive for mobile */
@media (max-width: 768px) {
  .content-item {
    padding: 0.75rem;
    min-height: 100px;
  }
  
  .content-item:hover {
    transform: none; /* Disable hover transform on mobile for better touch experience */
  }
}

@media (max-width: 480px) {
  .content-item {
    padding: 0.5rem;
    min-height: 80px;
    border-radius: 6px;
  }
}

.item-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

/* Made icons responsive */
@media (max-width: 768px) {
  .item-icon {
    font-size: 1.75rem;
    margin-bottom: 0.375rem;
  }
}

@media (max-width: 480px) {
  .item-icon {
    font-size: 1.5rem;
    margin-bottom: 0.25rem;
  }
}

.item-name {
  font-weight: 500;
  text-align: center;
  margin-bottom: 0.25rem;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.3;
}

/* Made item name responsive */
@media (max-width: 768px) {
  .item-name {
    font-size: 13px;
    margin-bottom: 0.2rem;
  }
}

@media (max-width: 480px) {
  .item-name {
    font-size: 12px;
    margin-bottom: 0.15rem;
    line-height: 1.2;
  }
}

.item-type {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.25rem;
  text-align: center;
}

/* Made item type responsive */
@media (max-width: 768px) {
  .item-type {
    font-size: 0.75rem;
    margin-bottom: 0.2rem;
  }
}

@media (max-width: 480px) {
  .item-type {
    font-size: 0.7rem;
    margin-bottom: 0.15rem;
  }
}

.item-modified {
  font-size: 0.75rem;
  color: #999;
  text-align: center;
  line-height: 1.2;
}

/* Made item modified date responsive and hide on very small screens */
@media (max-width: 768px) {
  .item-modified {
    font-size: 0.7rem;
  }
}

@media (max-width: 480px) {
  .item-modified {
    display: none; /* Hide modified date on very small screens to save space */
  }
}

/* Added touch-friendly interactions for mobile */
@media (max-width: 768px) {
  .content-item {
    /* Increase touch target size */
    min-height: 100px;
  }
  
  /* Add active state for better touch feedback */
  .content-item:active {
    background-color: #f0f9ff;
    transform: scale(0.98);
  }
  
  .folder-item:active {
    background-color: #e0f2fe;
  }
}

/* Added landscape orientation support for mobile */
@media (max-width: 768px) and (orientation: landscape) {
  .content-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
  
  .content-item {
    min-height: 90px;
    padding: 0.6rem;
  }
}

/* Added very small screen support */
@media (max-width: 320px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.375rem;
  }
  
  .content-item {
    min-height: 70px;
    padding: 0.375rem;
  }
  
  .item-icon {
    font-size: 1.25rem;
  }
  
  .item-name {
    font-size: 11px;
  }
  
  .item-type {
    font-size: 0.65rem;
  }
}
</style>
