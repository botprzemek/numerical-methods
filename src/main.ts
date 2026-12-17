import "@/assets/css/main.css";

import App from "@/App.vue";

import { createApp } from "vue";

createApp(App).mount("body");

requestAnimationFrame(() => {
    document.body.classList.add("transitions-ready");
});
