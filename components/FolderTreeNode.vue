<template>
  <div class="folder-node">
    <div
      class="folder-item"
      :class="{ 
        'selected': folder.id === selectedFolderId,
        'has-children': hasChildren 
      }"
      :style="{ paddingLeft: `${level * 20 + 12}px` }"
      @click="handleFolderClick"
    >
      <!-- Expand/Collapse Arrow -->
      <button
        v-if="hasChildren"
        class="expand-button"
        @click.stop="toggleExpanded"
      >
        <span class="expand-icon" :class="{ 'expanded': isExpanded }">
          {{ isExpanded ? '▼' : '▶' }}
        </span>
      </button>
      <div v-else class="expand-spacer"></div>

      <!-- Folder Icon -->
      <div class="folder-icon">📁</div>

      <!-- Folder Name -->
      <div class="folder-name">{{ folder.name }}</div>

      <!-- Folder Count -->
      <div class="folder-count" v-if="childrenCount > 0">
        {{ childrenCount }}
      </div>
    </div>

    <!-- Children -->
    <div v-if="isExpanded && hasChildren" class="folder-children">
      <FolderTreeNode
        v-for="child in children"
        :key="child.id"
        :folder="child"
        :level="level + 1"
        :selected-folder-id="selectedFolderId"
        :all-folders="allFolders"
        @folder-select="$emit('folder-select', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject } from 'vue'

// Props
const props = defineProps({
  folder: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  },
  selectedFolderId: {
    type: String,
    default: null
  }
})

// Emits
const emit = defineEmits(['folder-select'])

// Inject all folders from parent
const allFolders = inject('allFolders', ref([]))

// Local state
const isExpanded = ref(props.level === 0) // Root folders expanded by default

// Computed properties
const children = computed(() => {
  return allFolders.value.filter(f => f.parentId === props.folder.id)
})

const hasChildren = computed(() => {
  return children.value.length > 0
})

const childrenCount = computed(() => {
  return children.value.length
})

// Methods
const handleFolderClick = () => {
  emit('folder-select', props.folder.id)
}

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}
</script>

<style scoped>
.folder-node {
  user-select: none;
}

.folder-item {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
  border-radius: 4px;
  margin: 0 0.5rem;
}

.folder-item:hover {
  background-color: #f0f0f0;
}

.folder-item.selected {
  background-color: #e3f2fd;
  color: #1976d2;
  font-weight: 500;
}

.folder-item.has-children {
  font-weight: 500;
}

.expand-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  margin-right: 0.5rem;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.expand-icon {
  font-size: 0.7rem;
  color: #666;
  transition: transform 0.2s ease;
}

.expand-icon.expanded {
  transform: rotate(0deg);
}

.expand-spacer {
  width: 16px;
  margin-right: 0.5rem;
}

.folder-icon {
  margin-right: 0.5rem;
  font-size: 1rem;
}

.folder-name {
  flex: 1;
  font-size: 0.9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.folder-count {
  font-size: 0.75rem;
  color: #666;
  background: #f0f0f0;
  padding: 0.1rem 0.4rem;
  border-radius: 10px;
  margin-left: 0.5rem;
}

.folder-children {
  margin-left: 0;
}
</style>
