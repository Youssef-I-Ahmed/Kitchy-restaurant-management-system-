import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import "./i18n";

import "./index.css";
import "./styles/global.css";
import "./styles/variables.css";
import "bootstrap/dist/css/bootstrap.min.css";

import Router from "./Router/Router";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={Router} />
    </ThemeProvider>
  </StrictMode>
);
