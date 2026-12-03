import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/app.tsx";
import "./design-system/foundations/theme.css";
import { applyTheme, loadTheme } from "./screens/settings/theme.ts";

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
