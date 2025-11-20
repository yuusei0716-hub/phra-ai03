import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeStoredData } from "./lib/utils";

// Generate and save a unique user ID on first visit
if (!localStorage.getItem("phra_ai_user_id")) {
  const userId = "user_" + Date.now(); // Example: user_1722998462112
  localStorage.setItem("phra_ai_user_id", userId);
}

// Reuse the same ID for future visits
const userId = localStorage.getItem("phra_ai_user_id");
console.log("Phra AI User ID:", userId);

// Initialize all stored data on app startup
initializeStoredData();

createRoot(document.getElementById("root")!).render(<App />);
