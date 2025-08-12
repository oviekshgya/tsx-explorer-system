import { createApp } from "vue"
import App from "./App.vue"
import "./style.css"

const app = createApp(App)

// Global error handler
app.config.errorHandler = (err, vm, info) => {
  console.error("Vue error:", err, info)
}

app.mount("#app")
