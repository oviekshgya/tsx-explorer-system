<template>
  <div class="modal-overlay" @click="handleOverlayClick">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h3>Confirm Delete</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      
      <div class="modal-body">
        <div class="warning-icon">⚠️</div>
        <div class="warning-content">
          <p class="warning-title">
            {{ getDeleteTitle() }}
          </p>
          <p class="warning-message">
            {{ getDeleteMessage() }}
          </p>
          
          <div v-if="items.length > 1" class="items-list">
            <div class="items-header">Items to delete:</div>
            <div class="items-container">
              <div 
                v-for="item in items.slice(0, 5)" 
                :key="item.id"
                class="item-row"
              >
                <span class="item-icon">{{ item.type === 'folder' ? '📁' : '📄' }}</span>
                <span class="item-name">{{ item.name }}</span>
              </div>
              <div v-if="items.length > 5" class="more-items">
                and {{ items.length - 5 }} more items...
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">
          Cancel
        </button>
        <button 
          class="btn btn-danger" 
          @click="handleConfirm"
          :disabled="isDeleting"
        >
          {{ isDeleting ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Folder, FileItem } from '../types/FileSystem'

interface Props {
  items: Array<Folder | FileItem>
}

const props = defineProps<Props>()

interface Emits {
  'close': []
  'confirm': [items: Array<Folder | FileItem>]
}

const emit = defineEmits<Emits>()

const isDeleting = ref(false)

const getDeleteTitle = (): string => {
  if (props.items.length === 1) {
    const item = props.items[0]
    const type = 'type' in item ? item.type : 'folder'
    return `Delete ${type === 'folder' ? 'folder' : 'file'}?`
  }
  return `Delete ${props.items.length} items?`
}

const getDeleteMessage = (): string => {
  if (props.items.length === 1) {
    const item = props.items[0]
    const type = 'type' in item ? item.type : 'folder'
    if (type === 'folder') {
      return `This will permanently delete the folder "${item.name}" and all its contents. This action cannot be undone.`
    }
    return `This will permanently delete the file "${item.name}". This action cannot be undone.`
  }
  
  const folderCount = props.items.filter(item => !('type' in item) || item.type === undefined).length
  const fileCount = props.items.filter(item => 'type' in item && item.type !== undefined).length
  
  let message = 'This will permanently delete '
  if (folderCount > 0 && fileCount > 0) {
    message += `${folderCount} folder(s) and ${fileCount} file(s)`
  } else if (folderCount > 0) {
    message += `${folderCount} folder(s) and all their contents`
  } else {
    message += `${fileCount} file(s)`
  }
  message += '. This action cannot be undone.'
  
  return message
}

const handleConfirm = async (): Promise<void> => {
  isDeleting.value = true
  emit('confirm', props.items)
}

const handleOverlayClick = (): void => {
  if (!isDeleting.value) {
    emit('close')
  }
}
</script>

<style scoped>
.modal-overlay {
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

.modal {
  background: white;
  border-radius: 8px;
  box-shadow: 0 20px 25px rgba(0,0,0,0.15);
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  font-size: 20px;
  cursor: pointer;
  color: #6b7280;
  border-radius: 4px;
  transition: all 0.15s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 24px;
  display: flex;
  gap: 16px;
}

.warning-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.warning-content {
  flex: 1;
}

.warning-title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.warning-message {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.items-list {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
}

.items-header {
  background: #f9fafb;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}

.items-container {
  max-height: 150px;
  overflow-y: auto;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid #f3f4f6;
}

.item-row:last-child {
  border-bottom: none;
}

.item-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.item-name {
  font-size: 13px;
  color: #374151;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.more-items {
  padding: 8px 12px;
  font-size: 13px;
  color: #6b7280;
  font-style: italic;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.btn {
  height: 40px;
  padding: 0 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-danger:disabled {
  background: #fca5a5;
  cursor: not-allowed;
}
</style>
