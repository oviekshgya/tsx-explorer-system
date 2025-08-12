<template>
  <div class="folder-tree">
    <div
      v-for="folder in rootFolders"
      :key="folder.id"
      class="folder-item"
    >
      <FolderNode
        :folder="folder"
        :all-folders="folders"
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
import FolderNode from './FolderNode.vue'
import type { Folder } from '../types'

interface Props {
  folders: Folder[]
  selectedFolder: Folder | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'folder-select': [folder: Folder]
  'folder-toggle': [folderId: string]
}>()

const expandedFolders = new Set<string>()

const rootFolders = computed(() => {
  return props.folders.filter(folder => !folder.parentId)
})
</script>

<style scoped>
.folder-tree {
  user-select: none;
}

.folder-item {
  margin-bottom: 2px;
}
</style>
