import { createRoot } from "react-dom/client";
import { resolveApiBaseUrl } from "@/config/api";
import App from "./App.tsx";
import "./index.css";

function bootstrap() {
  void resolveApiBaseUrl();
  createRoot(document.getElementById("root")!).render(<App />);
}

bootstrap();
