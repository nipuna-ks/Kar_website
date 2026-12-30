import React from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./styles/theme.css";
import "./styles/icounter.css";
import "./styles/subscription-checkout.css";
import "./styles/workshop-showcase.css";
import "./styles/responsive-shell.css";
import { initializeTheme } from "./site-theme.js";

initializeTheme();
const root = document.getElementById("root");
const app = <App path={window.location.pathname} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
