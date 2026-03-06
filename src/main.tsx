import { createRoot } from "react-dom/client";
import { resolveApiBaseUrl } from "@/config/api";
import App from "./App.tsx";
import "./index.css";

async function bootstrap() {
  await resolveApiBaseUrl();
  createRoot(document.getElementById("root")!).render(<App />);
}

bootstrap();
