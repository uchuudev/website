import { hydrate, mount } from "svelte";
import App from "./App.svelte";
import "./index.css";

const target = document.getElementById("root");
if (!target) throw new Error("Missing #root element");

// Production builds ship prerendered markup to hydrate; the dev server serves an empty shell.
const start = target.firstElementChild ? hydrate : mount;
start(App, { target });
