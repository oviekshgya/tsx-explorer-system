<template>
  <div class="folder-node">
    <div
      class="folder-item"
      :class="{ 
        'selected': isSelected,
        'has-children': hasChildren,
        'drag-over': isDragOver,
        'dragging': isDragging,
        'drop-disabled': isDropDisabled
      }"
      :style="{ paddingLeft: `${level * 20 + 8}px` }"
      :draggable="true"
      tabindex="0"
      @click="handleFolderClick"
      @contextmenu.prevent="handleRightClick"
      @dragstart="handleDragStart"
      @dragend="handleDragEnd"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
      @keydown="handleKeyDown"
    >
      <!-- Expand/Collapse arrow -->
      <button
        v-if="hasChildren"
        class="expand-btn"
        :class="{ 'expanded': isExpanded }"
        @click.stop="handleToggleExpand"
      >
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path d="M4.5 2L8.5 6L4.5 10" stroke="currentColor" stroke-width="1.5" fill="none"/>
        </svg>
      </button>
      <!-- Spacer for items without children -->
      <div v-else class="expand-spacer"></div>
      
      <!-- Folder icon -->
      <div class="folder-icon" :class="{ 'open': isExpanded && hasChildren }">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path v-if="isExpanded && hasChildren" 
                d="M19,20H4C2.89,20 2,19.1 2,18V6C2,4.89 2.89,4 4,4H10L12,6H19A2,2 0 0,1 21,8H21L4,8V18L6.14,10H23.21L20.93,18.5C20.7,19.37 19.92,20 19,20Z"/>
          <path v-else 
                d="M10 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2h-8l-2-2z"/>
        </svg>
      </div>
      
      <!-- Folder name or input for renaming -->
      <input
        v-if="isRenamingThisFolder"
        ref="renameInput"
        v-model="editingName"
        type="text"
        class="rename-input"
        @keydown.enter="saveRename"
        @keydown.esc="cancelRename"
        @blur="saveRename"
        @click.stop
      />
      <span v-else class="folder-name">{{ folder.name }}</span>
      
      <!-- Drag indicator -->
      <div v-if="isDragOver && !isDropDisabled" class="drop-indicator">
        📁 Drop here
      </div>
    </div>
    
    <!-- Children with smooth animation -->
    <div v-if="isExpanded && hasChildren" class="folder-children">
      <FolderNode
        v-for="child in childFolders"
        :key="child.id"
        :folder="child"
        :all-folders="allFolders"
        :expanded-folders="expandedFolders"
        :selected-folder-id="selectedFolderId"
        :selected-items="selectedItems"
        :selected-item-types="selectedItemTypes"
        :drag-state="dragState"
        :renaming-item-id="renamingItemId"
        :renaming-item-type="renamingItemType"
        :level="level + 1"
        @folder-select="$emit('folder-select', $event)"
        @folder-toggle="$emit('folder-toggle', $event)"
        @context-menu="$emit('context-menu', $event)"
        @drag-start="$emit('drag-start', $event)"
        @drag-end="$emit('drag-end')"
        @drag-over="$emit('drag-over', $event)"
        @drop="$emit('drop', $event)"
        @rename-start="$emit('rename-start', $event.id, $event.type)"
        @rename-end="$emit('rename-end', $event.id, $event.type, $event.newName)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick, watch } from 'vue'
import type { Folder, FileItem, ContextMenuData, ItemType } from '../types/FileSystem'

interface DragState {
  isDragging: boolean
  dragItem: Folder | FileItem | null
  dragType: 'folder' | 'file' | null
  dropTarget: Folder | null
}

interface Props {
  folder: Folder
  allFolders: Folder[]
  expandedFolders: Set<string>
  selectedFolderId: string | null
  selectedItems: Set<string>
  selectedItemTypes: Map<string, 'folder' | 'file'>
  dragState: DragState
  renamingItemId: string | null
  renamingItemType: ItemType | null
  level: number
}

const props = defineProps<Props>()

interface Emits {
  'folder-select': [folder: Folder, event?: MouseEvent]
  'folder-toggle': [folderId: string]
  'context-menu': [data: ContextMenuData]
  'drag-start': [data: { item: Folder, type: 'folder' }]
  'drag-end': []
  'drag-over': [folder: Folder]
  'drop': [folder: Folder]
  'rename-start': [id: string, type: ItemType]
  'rename-end': [id: string, type: ItemType, newName: string | null]
}

const emit = defineEmits<Emits>()

const renameInput = ref<HTMLInputElement | null>(null)
const editingName = ref<string>(props.folder.name)

const childFolders = computed((): Folder[] => {
  return props.allFolders
    .filter((f: Folder) => f.parentId === props.folder.id)
    .sort((a: Folder, b: Folder) => a.name.localeCompare(b.name))
})

const hasChildren = computed((): boolean => childFolders.value.length > 0)

const isExpanded = computed((): boolean => props.expandedFolders.has(props.folder.id))

const isDragging = computed((): boolean => {
  return props.dragState.isDragging && 
         props.dragState.dragItem?.id === props.folder.id &&
         props.dragState.dragType === 'folder'
})

const isDragOver = computed((): boolean => {
  return props.dragState.dropTarget?.id === props.folder.id
})

const isRenamingThisFolder = computed((): boolean => {
  return props.renamingItemId === props.folder.id && props.renamingItemType === 'folder'
})

const isDropDisabled = computed((): boolean => {
  if (!props.dragState.isDragging || !props.dragState.dragItem) return false
  
  // Can't drop on itself
  if (props.dragState.dragItem.id === props.folder.id) return true
  
  // Can't drop folder into its own child
  if (props.dragState.dragType === 'folder') {
    return isChildFolder(props.folder.id, props.dragState.dragItem.id)
  }
  
  return false
})

const isChildFolder = (childId: string, parentId: string): boolean => {
  const child = props.allFolders.find(f => f.id === childId)
  if (!child || !child.parentId) return false
  
  if (child.parentId === parentId) return true
  return isChildFolder(child.parentId, parentId)
}

const isSelected = computed((): boolean => {
  return props.selectedItems.has(props.folder.id) && 
         props.selectedItemTypes.get(props.folder.id) === 'folder'
})

const handleFolderClick = (event: MouseEvent): void => {
  if (!isRenamingThisFolder.value) {
    emit('folder-select', props.folder, event)
  }
}

const handleToggleExpand = (): void => {
  emit('folder-toggle', props.folder.id)
}

const handleRightClick = (event: MouseEvent): void => {
  emit('context-menu', {
    show: true,
    x: event.clientX,
    y: event.clientY,
    targetFolder: props.folder,
    targetFile: null
  })
}

const handleDragStart = (event: DragEvent): void => {
  if (isRenamingThisFolder.value) {
    event.preventDefault()
    return
  }
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', props.folder.id)
  }
  
  emit('drag-start', { item: props.folder, type: 'folder' })
}

const handleDragEnd = (): void => {
  emit('drag-end')
}

const handleDragOver = (event: DragEvent): void => {
  if (isDropDisabled.value) {
    event.dataTransfer!.dropEffect = 'none'
    return
  }
  
  event.dataTransfer!.dropEffect = 'move'
  emit('drag-over', props.folder)
}

const handleDragLeave = (): void => {
  // Only clear if we're leaving this specific folder
  if (props.dragState.dropTarget?.id === props.folder.id) {
    emit('drag-over', null as any) // Clear drop target
  }
}

const handleDrop = (event: DragEvent): void => {
  if (isDropDisabled.value) return
  
  emit('drop', props.folder)
}

const handleKeyDown = (event: KeyboardEvent): void => {
  if (props.selectedFolderId === props.folder.id) {
    if (event.key === 'F2' && !isRenamingThisFolder.value) {
      event.preventDefault()
      startInlineRename()
    }
  }
}

const startInlineRename = (): void => {
  editingName.value = props.folder.name
  emit('rename-start', props.folder.id, 'folder')
  nextTick(() => {
    renameInput.value?.focus()
    renameInput.value?.select()
  })
}

const saveRename = (): void => {
  emit('rename-end', props.folder.id, 'folder', editingName.value)
}

const cancelRename = (): void => {
  emit('rename-end', props.folder.id, 'folder', null)
}

watch(isRenamingThisFolder, (newValue) => {
  if (newValue) {
    nextTick(() => {
      renameInput.value?.focus()
      renameInput.value?.select()
    })
  }
})
</script>

<style scoped>
.folder-node {
  user-select: none;
}

.folder-item {
  display: flex;
  align-items: center;
  height: 32px;
  padding-right: 8px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
  margin: 1px 0;
  position: relative;
}

.folder-item:hover {
  background-color: #f3f4f6;
}

.folder-item.selected {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.folder-item.dragging {
  opacity: 0.5;
  transform: scale(0.95);
}

.folder-item.drag-over:not(.drop-disabled) {
  background-color: #dcfce7;
  border: 2px dashed #16a34a;
}

.folder-item.drop-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.expand-btn {
  width: 16px;
  height: 16px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  color: #6b7280;
  margin-right: 4px;
  transition: all 0.15s;
}

.expand-btn:hover {
  background-color: #e5e7eb;
  color: #374151;
}

.expand-btn.expanded svg {
  transform: rotate(90deg);
}

.expand-spacer {
  width: 20px;
  height: 16px;
}

.folder-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
  color: #f59e0b;
  display: flex;
  align-items: center;
  justify-content: center;
}

.folder-icon.open {
  color: #d97706;
}

.folder-name {
  font-size: 14px;
  color: #374151;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.folder-item.selected .folder-name {
  color: #1d4ed8;
  font-weight: 500;
}

.rename-input {
  flex: 1;
  height: 24px;
  padding: 2px 4px;
  font-size: 14px;
  border: 1px solid #3b82f6;
  border-radius: 4px;
  outline: none;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  background-color: white;
  color: #374151;
  margin-right: 4px; /* Adjust as needed */
}

.drop-indicator {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: #16a34a;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  pointer-events: none;
}

.folder-children {
  /* Children are rendered directly without extra styling */
}
</style>
