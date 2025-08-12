<script setup>
import { provide, ref } from 'vue'
import App from './App.vue'

// Provide global state if needed
const allFolders = ref([])
provide('allFolders', allFolders)
</script>

<template>
  <App />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
}

#app {
  height: 100vh;
}
</style>
