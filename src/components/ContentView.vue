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
        @dblclick="$emit('folder-select', subfolder)"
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

      <div
        v-if="
          directSubfolders.length === 0 && filesInSelectedFolder.length === 0
        "
        class="empty-folder"
      >
        <div class="empty-icon">📂</div>
        <p>This folder is empty</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Folder, File } from "../types";

interface Props {
  selectedFolder: Folder | null;
  folders: Folder[];
  files: File[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "folder-select": [folder: Folder];
}>();

const directSubfolders = computed(() => {
  if (!props.selectedFolder) return [];
  return props.folders.filter(
    (folder) => folder.parentId === props.selectedFolder!.id
  );
});

const filesInSelectedFolder = computed(() => {
  if (!props.selectedFolder) return [];
  return props.files.filter(
    (file) => file.folderId === props.selectedFolder!.id
  );
});

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getFileIcon = (extension: string) => {
  const iconMap: Record<string, string> = {
    txt: "📄",
    doc: "📄",
    docx: "📄",
    pdf: "📕",
    jpg: "🖼️",
    jpeg: "🖼️",
    png: "🖼️",
    gif: "🖼️",
    mp3: "🎵",
    mp4: "🎬",
    zip: "📦",
    js: "📜",
    ts: "📜",
    html: "🌐",
    css: "🎨",
  };
  return iconMap[extension.toLowerCase()] || "📄";
};
</script>

<style scoped>
.content-view {
  height: 100%;
}

.empty-state,
.empty-folder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  padding: 1rem 0;
}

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
}

.content-item:hover {
  border-color: #2196f3;
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.1);
  transform: translateY(-2px);
}

.folder-item:hover {
  background-color: #f3f8ff;
}

.item-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.item-name {
  font-weight: 500;
  text-align: center;
  margin-bottom: 0.25rem;
  word-break: break-word;
}

.item-type {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.item-modified {
  font-size: 0.75rem;
  color: #999;
}
</style>
