<template>
  <div class="tree-view">
    <div v-if="rootFolders.length === 0" class="empty-tree">
      <p>No folders available</p>
    </div>
    
    <FolderNode
      v-for="folder in rootFolders"
      :key="folder.id"
      :folder="folder"
      :all-folders="folders"
      :expanded-folders="expandedFolders"
      :selected-folder-id="selectedFolderId"
      :selected-items="selectedItems"
      :selected-item-types="selectedItemTypes"
      :drag-state="dragState"
      :renaming-item-id="renamingItemId"
      :renaming-item-type="renamingItemType"
      :level="0"
      @folder-select="$emit('folder-select', $event)"
      @folder-toggle="$emit('folder-toggle', $event)"
      @context-menu="$emit('context-menu', $event)"
      @drag-start="$emit('drag-start', $event.item, $event.type)"
      @drag-end="$emit('drag-end')"
      @drag-over="$emit('drag-over', $event)"
      @drop="$emit('drop', $event)"
      @rename-start="$emit('rename-start', $event.id, $event.type)"
      @rename-end="$emit('rename-end', $event.id, $event.type, $event.newName)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import FolderNode from './FolderNode.vue'
import type { Folder, FileItem, ContextMenuData, ItemType } from '../types/FileSystem'

interface DragState {
  isDragging: boolean
  dragItem: Folder | FileItem | null
  dragType: 'folder' | 'file' | null
  dropTarget: Folder | null
}

interface Props {
  folders: Folder[]
  expandedFolders: Set<string>
  selectedFolderId: string | null
  selectedItems: Set<string>
  selectedItemTypes: Map<string, 'folder' | 'file'>
  dragState: DragState
  renamingItemId: string | null
  renamingItemType: ItemType | null
}

const props = defineProps<Props>()

interface Emits {
  'folder-select': [folder: Folder, event?: MouseEvent]
  'folder-toggle': [folderId: string]
  'context-menu': [data: ContextMenuData]
  'create-folder': [parentId: string | null]
  'create-file': [parentId: string | null]
  'drag-start': [item: Folder | FileItem, type: 'folder' | 'file']
  'drag-end': []
  'drag-over': [folder: Folder]
  'drop': [folder: Folder]
  'rename-start': [id: string, type: ItemType]
  'rename-end': [id: string, type: ItemType, newName: string | null]
}

const emit = defineEmits<Emits>()

const rootFolders = computed((): Folder[] => {
  return props.folders
    .filter((folder: Folder) => !folder.parentId)
    .sort((a: Folder, b: Folder) => a.name.localeCompare(b.name))
})
</script>

<style scoped>
.tree-view {
  padding: 4px 8px;
}

.empty-tree {
  padding: 40px 16px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}
</style>
