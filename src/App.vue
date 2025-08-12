<template>
  <div class="windows-explorer">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <h1 class="title">📁 Windows Explorer</h1>
        <div class="search-container">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search folders..."
            class="search-input"
          />
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Left Panel - Complete Folder Tree -->
      <div class="left-panel">
        <div class="panel-header">
          <h2>Folder Structure</h2>
        </div>
        <div class="folder-tree">
          <FolderTreeNode
            v-for="folder in filteredRootFolders"
            :key="folder.id"
            :folder="folder"
            :level="0"
            :selected-folder-id="selectedFolderId"
            @folder-select="handleFolderSelect"
          />
        </div>
      </div>

      <!-- Right Panel - Direct Subfolders -->
      <div class="right-panel">
        <div class="panel-header">
          <h2>
            {{
              selectedFolder
                ? `Subfolders of ${selectedFolder.name}`
                : "Select a folder"
            }}
          </h2>
        </div>
        <div class="subfolders-container">
          <div v-if="!selectedFolder" class="empty-state">
            <div class="empty-icon">📂</div>
            <p>Select a folder from the left panel to view its subfolders</p>
          </div>
          <div v-else-if="directSubfolders.length === 0" class="empty-state">
            <div class="empty-icon">📁</div>
            <p>No subfolders in {{ selectedFolder.name }}</p>
          </div>
          <div v-else class="subfolders-grid">
            <div
              v-for="subfolder in directSubfolders"
              :key="subfolder.id"
              class="subfolder-item"
              @click="handleSubfolderClick(subfolder)"
            >
              <div class="subfolder-icon">📁</div>
              <div class="subfolder-name">{{ subfolder.name }}</div>
              <div class="subfolder-info">
                {{ getSubfolderCount(subfolder) }} items
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import FolderTreeNode from "./components/FolderTreeNode.vue";
import { folderService } from "./services/FolderService";

// Reactive state
const allFolders = ref([]);
const selectedFolderId = ref(null);
const searchQuery = ref("");

// Computed properties
const selectedFolder = computed(() => {
  return (
    allFolders.value.find((folder) => folder.id === selectedFolderId.value) ||
    null
  );
});

const rootFolders = computed(() => {
  return allFolders.value.filter((folder) => !folder.parentId);
});

const filteredRootFolders = computed(() => {
  if (!searchQuery.value) return rootFolders.value;

  const query = searchQuery.value.toLowerCase();
  return rootFolders.value.filter((folder) =>
    folderMatchesSearch(folder, query)
  );
});

const directSubfolders = computed(() => {
  if (!selectedFolderId.value) return [];
  return allFolders.value.filter(
    (folder) => folder.parentId === selectedFolderId.value
  );
});

// Methods
const folderMatchesSearch = (folder, query) => {
  if (folder.name.toLowerCase().includes(query)) return true;

  const children = allFolders.value.filter((f) => f.parentId === folder.id);
  return children.some((child) => folderMatchesSearch(child, query));
};

const handleFolderSelect = (folderId) => {
  selectedFolderId.value = folderId;
};

const handleSubfolderClick = (subfolder) => {
  selectedFolderId.value = subfolder.id;
};

const getSubfolderCount = (folder) => {
  return allFolders.value.filter((f) => f.parentId === folder.id).length;
};

// Lifecycle
onMounted(async () => {
  try {
    allFolders.value = await folderService.getAllFolders();
  } catch (error) {
    console.error("Failed to load folders:", error);
  }
});
</script>

<style scoped>
.windows-explorer {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.search-container {
  flex: 0 0 300px;
}

.search-input {
  width: 100%;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 20px;
  font-size: 0.9rem;
  outline: none;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  placeholder-color: rgba(255, 255, 255, 0.7);
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  background: white;
  border-right: 1px solid #e0e0e0;
}

.left-panel {
  flex: 0 0 350px;
  min-width: 300px;
}

.right-panel {
  flex: 1;
  border-right: none;
}

.panel-header {
  padding: 1rem;
  border-bottom: 1px solid #e0e0e0;
  background: #fafafa;
}

.panel-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

.folder-tree {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem 0;
}

.subfolders-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.subfolders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.subfolder-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;
}

.subfolder-item:hover {
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.15);
  transform: translateY(-2px);
}

.subfolder-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.subfolder-name {
  font-weight: 600;
  color: #333;
  margin-bottom: 0.25rem;
  text-align: center;
}

.subfolder-info {
  font-size: 0.8rem;
  color: #666;
}

/* Responsive Design */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }

  .search-container {
    flex: none;
    width: 100%;
  }

  .main-content {
    flex-direction: column;
  }

  .left-panel {
    flex: 0 0 200px;
    border-right: none;
    border-bottom: 1px solid #e0e0e0;
  }

  .right-panel {
    flex: 1;
  }

  .subfolders-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
