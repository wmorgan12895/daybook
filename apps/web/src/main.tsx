import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.tsx";
import "./index.css";
import { applyTheme, loadTheme } from "./settings/theme.ts";

applyTheme(loadTheme(globalThis.localStorage), document.documentElement);

const root = document.querySelector("#root");
if (root === null) {
  throw new Error("index.html is missing #root");
}
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
