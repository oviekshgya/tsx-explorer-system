// Mock folder data
const mockFolders = [
  // Root folders
  { id: "1", name: "Documents", parentId: null, path: "/Documents" },
  { id: "2", name: "Pictures", parentId: null, path: "/Pictures" },
  { id: "3", name: "Downloads", parentId: null, path: "/Downloads" },
  { id: "4", name: "Music", parentId: null, path: "/Music" },
  { id: "5", name: "Videos", parentId: null, path: "/Videos" },

  // Documents subfolders
  { id: "6", name: "Work", parentId: "1", path: "/Documents/Work" },
  { id: "7", name: "Personal", parentId: "1", path: "/Documents/Personal" },
  { id: "8", name: "Archive", parentId: "1", path: "/Documents/Archive" },

  // Work subfolders
  {
    id: "9",
    name: "Projects",
    parentId: "6",
    path: "/Documents/Work/Projects",
  },
  { id: "10", name: "Reports", parentId: "6", path: "/Documents/Work/Reports" },
  {
    id: "11",
    name: "Meetings",
    parentId: "6",
    path: "/Documents/Work/Meetings",
  },

  // Projects subfolders
  {
    id: "12",
    name: "Project A",
    parentId: "9",
    path: "/Documents/Work/Projects/Project A",
  },
  {
    id: "13",
    name: "Project B",
    parentId: "9",
    path: "/Documents/Work/Projects/Project B",
  },
  {
    id: "14",
    name: "Project C",
    parentId: "9",
    path: "/Documents/Work/Projects/Project C",
  },

  // Personal subfolders
  {
    id: "15",
    name: "Finance",
    parentId: "7",
    path: "/Documents/Personal/Finance",
  },
  {
    id: "16",
    name: "Health",
    parentId: "7",
    path: "/Documents/Personal/Health",
  },
  {
    id: "17",
    name: "Travel",
    parentId: "7",
    path: "/Documents/Personal/Travel",
  },

  // Pictures subfolders
  {
    id: "18",
    name: "Vacation 2024",
    parentId: "2",
    path: "/Pictures/Vacation 2024",
  },
  { id: "19", name: "Family", parentId: "2", path: "/Pictures/Family" },
  { id: "20", name: "Events", parentId: "2", path: "/Pictures/Events" },

  // Family subfolders
  {
    id: "21",
    name: "Birthday Parties",
    parentId: "19",
    path: "/Pictures/Family/Birthday Parties",
  },
  {
    id: "22",
    name: "Holidays",
    parentId: "19",
    path: "/Pictures/Family/Holidays",
  },

  // Downloads subfolders
  { id: "23", name: "Software", parentId: "3", path: "/Downloads/Software" },
  { id: "24", name: "Documents", parentId: "3", path: "/Downloads/Documents" },
  { id: "25", name: "Media", parentId: "3", path: "/Downloads/Media" },

  // Music subfolders
  { id: "26", name: "Rock", parentId: "4", path: "/Music/Rock" },
  { id: "27", name: "Jazz", parentId: "4", path: "/Music/Jazz" },
  { id: "28", name: "Classical", parentId: "4", path: "/Music/Classical" },

  // Videos subfolders
  { id: "29", name: "Movies", parentId: "5", path: "/Videos/Movies" },
  { id: "30", name: "Tutorials", parentId: "5", path: "/Videos/Tutorials" },
  { id: "31", name: "Home Videos", parentId: "5", path: "/Videos/Home Videos" },
];

export const folderService = {
  async getAllFolders() {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [...mockFolders];
  },

  async getFolderById(id) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return mockFolders.find((folder) => folder.id === id) || null;
  },

  async getDirectSubfolders(parentId) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return mockFolders.filter((folder) => folder.parentId === parentId);
  },

  async searchFolders(query) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const lowerQuery = query.toLowerCase();
    return mockFolders.filter((folder) =>
      folder.name.toLowerCase().includes(lowerQuery)
    );
  },
};
