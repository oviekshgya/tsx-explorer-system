<template>
  <div class="folder-node">
    <div
      class="folder-header"
      :class="{ 
        'selected': selectedFolder?.id === folder.id,
        'has-children': hasChildren
      }"
      @click="handleFolderClick"
    >
      <span
        class="expand-icon"
        :class="{ 'expanded': isExpanded }"
        @click.stop="handleToggle"
        v-if="hasChildren"
      >
        ▶
      </span>
      <span class="folder-icon">📁</span>
      <span class="folder-name">{{ folder.name }}</span>
    </div>
    
    <div
      v-if="isExpanded && hasChildren"
      class="folder-children"
    >
      <FolderNode
        v-for="child in childFolders"
        :key="child.id"
        :folder="child"
        :all-folders="allFolders"
        :selected-folder="selectedFolder"
        :expanded-folders="expandedFolders"
        @folder-select="$emit('folder-select', $event)"
        @folder-toggle="$emit('folder-toggle', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Folder } from '../types'

interface Props {
  folder: Folder
  allFolders: Folder[]
  selectedFolder: Folder | null
  expandedFolders: Set<string>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'folder-select': [folder: Folder]
  'folder-toggle': [folderId: string]
}>()

const childFolders = computed(() => {
  return props.allFolders.filter(f => f.parentId === props.folder.id)
})

const hasChildren = computed(() => {
  return childFolders.value.length > 0
})

const isExpanded = computed(() => {
  return props.expandedFolders.has(props.folder.id)
})

const handleFolderClick = () => {
  emit('folder-select', props.folder)
}

const handleToggle = () => {
  emit('folder-toggle', props.folder.id)
}
</script>

<style scoped>
.folder-node {
  margin-left: 0;
}

.folder-header {
  display: flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.folder-header:hover {
  background-color: #e3f2fd;
}

.folder-header.selected {
  background-color: #2196f3;
  color: white;
}

.expand-icon {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0.25rem;
  font-size: 0.7rem;
  transition: transform 0.2s;
  cursor: pointer;
}

.expand-icon.expanded {
  transform: rotate(90deg);
}

.folder-icon {
  margin-right: 0.5rem;
  font-size: 0.9rem;
}

.folder-name {
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.folder-children {
  margin-left: 1rem;
  border-left: 1px solid #e0e0e0;
  padding-left: 0.5rem;
}
</style>
