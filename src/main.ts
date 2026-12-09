import "@/assets/css/main.css";

import App from "@/App.vue";

import { Chart as ChartJS } from "chart.js";
import { createApp } from "vue";

createApp(App).mount("body");

ChartJS.defaults.font.family = '"Google Sans", sans-serif';
ChartJS.defaults.font.size = 12;
