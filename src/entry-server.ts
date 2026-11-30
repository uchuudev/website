import { render } from "svelte/server";
import App from "./App.svelte";

// Build-time only: loaded by the prerender plugin in vite.config.ts, never shipped to the client.
export function renderApp(): { head: string; body: string } {
  const { head, body } = render(App);
  return { head, body };
}
