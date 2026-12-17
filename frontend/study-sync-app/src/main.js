import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import vuetify from "./plugins/vuetify";
import { loadFonts } from "./plugins/webfontloader";
import "@mdi/font/css/materialdesignicons.css";
import "./assets/styles.css";
import config from "./config";

loadFonts();

const app = createApp(App);

// Make config available globally
app.config.globalProperties.$config = config;
app.config.globalProperties.$apiBase = config.API_BASE_URL;
app.config.globalProperties.$backendUrl = config.BACKEND_URL;

app.use(router).use(store).use(vuetify).mount("#app");
