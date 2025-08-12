<template>
  <div class="modal-overlay" @click="handleOverlayClick">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h3>{{ type === 'folder' ? 'Create New Folder' : 'Create New File' }}</h3>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      
      <div class="modal-body">
        <div class="form-group">
          <label>{{ type === 'folder' ? 'Folder' : 'File' }} Name</label>
          <input
            v-model="itemName"
            type="text"
            class="form-input"
            :placeholder="`Enter ${type} name`"
            @keyup.enter="handleCreate"
            ref="nameInput"
          />
        </div>
        
        <div v-if="type === 'file'" class="form-group">
          <label>File Type</label>
          <select v-model="fileExtension" class="form-select">
            <option value="txt">Text File (.txt)</option>
            <option value="js">JavaScript (.js)</option>
            <option value="ts">TypeScript (.ts)</option>
            <option value="html">HTML (.html)</option>
            <option value="css">CSS (.css)</option>
            <option value="json">JSON (.json)</option>
            <option value="md">Markdown (.md)</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>Location</label>
          <div class="location-display">
            {{ parentFolder ? parentFolder.path : '/' }}
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">
          Cancel
        </button>
        <button 
          class="btn btn-primary" 
          @click="handleCreate"
          :disabled="!itemName.trim()"
        >
          Create
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import type { Folder, CreateItemData } from '../types/FileSystem'

interface Props {
  type: 'folder' | 'file'
  parentFolder: Folder | null
}

const props = defineProps<Props>()

interface Emits {
  'close': []
  'create': [data: CreateItemData]
}

const emit = defineEmits<Emits>()

const itemName = ref<string>('')
const fileExtension = ref<string>('txt')
const nameInput = ref<HTMLInputElement>()

const handleCreate = (): void => {
  if (!itemName.value.trim()) return
  
  emit('create', {
    type: props.type,
    name: itemName.value.trim(),
    extension: props.type === 'file' ? fileExtension.value : undefined,
    parentId: props.parentFolder?.id || null
  })
}

const handleOverlayClick = (): void => {
  emit('close')
}

onMounted(async () => {
  await nextTick()
  nameInput.value?.focus()
})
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
  max-width: 480px;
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
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.form-input,
.form-select {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.15s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.location-display {
  height: 40px;
  padding: 0 12px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  display: flex;
  align-items: center;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 13px;
  color: #6b7280;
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

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-primary:disabled {
  background: #d1d5db;
  cursor: not-allowed;
}
</style>
