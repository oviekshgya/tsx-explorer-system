<template>
  <div 
    class="context-menu"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @click.stop
  >
    <div class="menu-item" @click="handleCreateFolder">
      <span class="menu-icon">📁</span>
      <span>New Folder</span>
    </div>
    <div class="menu-item" @click="handleCreateFile">
      <span class="menu-icon">📄</span>
      <span>New File</span>
    </div>
    <div class="menu-separator"></div>
    <div class="menu-item" @click="handleRename" v-if="targetFolder || targetFile">
      <span class="menu-icon">✏️</span>
      <span>Rename</span>
    </div>
    <div class="menu-item danger" @click="handleDelete" v-if="targetFolder || targetFile">
      <span class="menu-icon">🗑️</span>
      <span>Delete</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Folder, FileItem, ItemType } from '../types/FileSystem'

interface Props {
  x: number
  y: number
  targetFolder: Folder | null
  targetFile: FileItem | null
}

const props = defineProps<Props>()

interface Emits {
  'close': []
  'create-folder': [parentId: string | null]
  'create-file': [parentId: string | null]
  'rename': [id: string, type: ItemType]
  'delete': [item: Folder | FileItem]
}

const emit = defineEmits<Emits>()

const handleCreateFolder = (): void => {
  emit('create-folder', props.targetFolder?.id || null)
  emit('close')
}

const handleCreateFile = (): void => {
  emit('create-file', props.targetFolder?.id || null)
  emit('close')
}

const handleRename = (): void => {
  if (props.targetFolder) {
    emit('rename', props.targetFolder.id, 'folder')
  } else if (props.targetFile) {
    emit('rename', props.targetFile.id, 'file')
  }
  emit('close')
}

const handleDelete = (): void => {
  if (props.targetFolder) {
    emit('delete', props.targetFolder)
  } else if (props.targetFile) {
    emit('delete', props.targetFile)
  }
  emit('close')
}
</script>

<style scoped>
.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  z-index: 1000;
  min-width: 180px;
  padding: 4px 0;
  font-size: 14px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.menu-item:hover {
  background-color: #f3f4f6;
}

.menu-item.danger:hover {
  background-color: #fef2f2;
  color: #dc2626;
}

.menu-icon {
  margin-right: 12px;
  font-size: 14px;
  width: 16px;
  text-align: center;
}

.menu-separator {
  height: 1px;
  background-color: #e5e7eb;
  margin: 4px 0;
}
</style>
