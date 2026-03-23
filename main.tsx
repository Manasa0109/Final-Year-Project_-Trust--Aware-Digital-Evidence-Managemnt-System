import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
const icons = document.querySelectorAll("link[rel*='icon']");
icons.forEach(icon => icon.remove());
createRoot(document.getElementById("root")!).render(<App />);
