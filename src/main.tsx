import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { installDevFallbackApi } from "./devFallbackApi";
import "./styles.css";

installDevFallbackApi();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
