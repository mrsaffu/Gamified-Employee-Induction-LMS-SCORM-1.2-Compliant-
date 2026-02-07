import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { LearningProvider } from "./contexts/LearningContext";
import ErrorBoundary from "./components/ErrorBoundary";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/animations.css";
import { HashRouter } from "react-router-dom";

// Global runtime error hooks to capture errors not shown in console
if (typeof window !== "undefined") {
  window.__appErrors = window.__appErrors || [];

  window.addEventListener("error", (e) => {
    try {
      console.error("Global error captured:", e.error || e.message, e);
      window.__appErrors.push({
        type: "error",
        message: e.message || (e.error && e.error.message),
        stack: e.error && e.error.stack,
        time: Date.now(),
      });
    } catch (err) {
      console.error("Error while logging global error:", err);
    }
  });

  window.addEventListener("unhandledrejection", (e) => {
    try {
      console.error("Unhandled promise rejection:", e.reason);
      window.__appErrors.push({
        type: "unhandledrejection",
        message: (e.reason && e.reason.message) || String(e.reason),
        stack: e.reason && e.reason.stack,
        time: Date.now(),
      });
    } catch (err) {
      console.error("Error while logging unhandled rejection:", err);
    }
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LearningProvider>
        <HashRouter>
          <App />
        </HashRouter>
      </LearningProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
