import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TutorialProvider } from "./components/tutorials/TutorialContext";
import { getGameStorage } from "./utils/storage";
import { applyStoredUiPreferences } from "./utils/uiPreferences";

const savedTheme = getGameStorage().getItem("app_theme") || "paper";
document.documentElement.setAttribute("data-theme", savedTheme);
applyStoredUiPreferences();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <TutorialProvider>
        <App />
      </TutorialProvider>
    </ErrorBoundary>
  </StrictMode>,
);
