import "./main.css";
import { App } from "./App.js";

const root = document.querySelector("#app");

const app = new App({ root });
await app.init();
