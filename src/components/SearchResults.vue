<template>
  <div class="search-overlay" @click="$emit('close')">
    <div class="search-results" @click.stop>
      <div class="search-header">
        <h3>Search Results for "{{ query }}"</h3>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      
      <div class="search-content">
        <div class="results-summary">
          Found {{ results.totalCount }} items
        </div>
        
        <div class="results-section" v-if="results.folders.length > 0">
          <h4>Folders ({{ results.folders.length }})</h4>
          <div class="results-list">
            <div 
              v-for="folder in results.folders" 
              :key="folder.id"
              class="result-item folder-result"
              @click="handleFolderSelect(folder)"
            >
              <span class="result-icon">📁</span>
              <div class="result-info">
                <div class="result-name">{{ folder.name }}</div>
                <div class="result-path">{{ folder.path }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="results-section" v-if="results.files.length > 0">
          <h4>Files ({{ results.files.length }})</h4>
          <div class="results-list">
            <div 
              v-for="file in results.files" 
              :key="file.id"
              class="result-item file-result"
            >
              <span class="result-icon">📄</span>
              <div class="result-info">
                <div class="result-name">{{ file.name }}</div>
                <div class="result-path">{{ getFilePath(file) }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="results.totalCount === 0" class="no-results">
          <div class="no-results-icon">🔍</div>
          <p>No items found matching "{{ query }}"</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { SearchResult, Folder, FileItem } from '../types/FileSystem'

interface Props {
  results: SearchResult
  query: string
}

defineProps<Props>()

interface Emits {
  'close': []
  'folder-select': [folder: Folder]
}

const emit = defineEmits<Emits>()

const handleFolderSelect = (folder: Folder): void => {
  emit('folder-select', folder)
  emit('close')
}

const getFilePath = (file: FileItem): string => {
  // In a real app, you'd get the folder path from the folder ID
  return `/${file.name}`
}
</script>

<style scoped>
.search-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.search-results {
  background: white;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.search-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.25rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(0,0,0,0.1);
  color: #333;
}

.search-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.results-summary {
  margin-bottom: 1.5rem;
  color: #666;
  font-size: 0.9rem;
}

.results-section {
  margin-bottom: 2rem;
}

.results-section h4 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.1rem;
  border-bottom: 1px solid #eee;
  padding-bottom: 0.5rem;
}

.results-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.result-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.result-item:hover {
  background: #f8f9fa;
  border-color: #667eea;
}

.folder-result:hover {
  background: #fff8e1;
  border-color: #ffa726;
}

.result-icon {
  margin-right: 1rem;
  font-size: 1.2rem;
}

.result-info {
  flex: 1;
}

.result-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 0.25rem;
}

.result-path {
  font-size: 0.85rem;
  color: #666;
  font-family: 'Consolas', 'Monaco', monospace;
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #666;
  text-align: center;
}

.no-results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}
</style>
