<template>
  <div class="explorer-container">
    <div class="explorer-header">
      <h1>Windows Explorer</h1>
      <div class="search-container">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search folders and files..."
          class="search-input"
          @input="handleSearch"
        />
      </div>
    </div>
    
    <div class="explorer-content">
      <!-- Left Panel - Folder Tree -->
      <div class="left-panel">
        <div class="panel-header">
          <h3>Folder Structure</h3>
        </div>
        <div class="tree-container">
          <FolderTree
            :folders="filteredFolders"
            :selected-folder="selectedFolder"
            @folder-select="handleFolderSelect"
            @folder-toggle="handleFolderToggle"
          />
        </div>
      </div>

      <!-- Right Panel - Content View -->
      <div class="right-panel">
        <div class="panel-header">
          <h3>{{ selectedFolder ? selectedFolder.name : 'Select a folder' }}</h3>
          <div class="breadcrumb" v-if="selectedFolder">
            <span v-for="(crumb, index) in breadcrumbs" :key="index">
              <span v-if="index > 0"> / </span>
              {{ crumb }}
            </span>
          </div>
        </div>
        <div class="content-container">
          <ContentView
            :selected-folder="selectedFolder"
            :folders="folders"
            :files="files"
            @folder-select="handleFolderSelect"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import FolderTree from './components/FolderTree.vue'
import ContentView from './components/ContentView.vue'
import { folderService } from './services/folderService'
import type { Folder, File } from './types'

const folders = ref<Folder[]>([])
const files = ref<File[]>([])
const selectedFolder = ref<Folder | null>(null)
const searchQuery = ref('')
const expandedFolders = ref<Set<string>>(new Set())

const filteredFolders = computed(() => {
  if (!searchQuery.value) return folders.value
  
  return folders.value.filter(folder =>
    folder.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    folder.path.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

const breadcrumbs = computed(() => {
  if (!selectedFolder.value) return []
  return selectedFolder.value.path.split('/').filter(Boolean)
})

const handleFolderSelect = (folder: Folder) => {
  selectedFolder.value = folder
}

const handleFolderToggle = (folderId: string) => {
  if (expandedFolders.value.has(folderId)) {
    expandedFolders.value.delete(folderId)
  } else {
    expandedFolders.value.add(folderId)
  }
}

const handleSearch = () => {
  // Search functionality is handled by computed property
}

onMounted(async () => {
  try {
    const data = await folderService.getFolderStructure()
    folders.value = data.folders
    files.value = data.files
  } catch (error) {
    console.error('Failed to load folder structure:', error)
  }
})
</script>

<style scoped>
.explorer-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.explorer-header {
  background: #f0f0f0;
  padding: 1rem;
  border-bottom: 1px solid #ddd;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.explorer-header h1 {
  margin: 0;
  color: #333;
  font-size: 1.5rem;
}

.search-container {
  flex: 0 0 300px;
}

.search-input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.9rem;
}

.explorer-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel {
  width: 300px;
  border-right: 1px solid #ddd;
  display: flex;
  flex-direction: column;
  background: #fafafa;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
}

.panel-header {
  padding: 1rem;
  border-bottom: 1px solid #eee;
  background: #f8f8f8;
}

.panel-header h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.1rem;
}

.breadcrumb {
  font-size: 0.85rem;
  color: #666;
  font-family: monospace;
}

.tree-container {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.content-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}
</style>
