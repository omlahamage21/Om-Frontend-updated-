import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

/** Same as index.html meta — reduces Permissions-Policy violation spam when third-party scripts run on this origin. */
const permissionsPolicy =
  "accelerometer=(), gyroscope=(), magnetometer=(), device-orientation=()";

/**
 * Avoid aggressive caching of dev responses (esp. Safari). Stale cached
 * `node_modules/.vite/deps/*?v=…` after a Vite restart → 504 "Outdated Request" / Optimize Dep.
 */
const devCacheHeaders = {
  "Cache-Control": "no-store",
} as const;

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    headers: {
      "Permissions-Policy": permissionsPolicy,
      ...devCacheHeaders,
    },
  },
  preview: {
    headers: {
      "Permissions-Policy": permissionsPolicy,
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  /** Faster dev cold starts and fewer re-bundles of common entry deps. */
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "@tanstack/react-query", "axios"],
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
    reportCompressedSize: false,
    esbuild: {
      legalComments: "none",
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("recharts")) return "vendor-recharts";
          if (id.includes("leaflet") || id.includes("react-leaflet")) return "vendor-leaflet";
          if (id.includes("jspdf")) return "vendor-jspdf";
          if (id.includes("framer-motion")) return "vendor-motion";
          if (id.includes("@radix-ui")) return "vendor-radix";
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("@tanstack/react-query")) return "vendor-query";
          if (id.includes("axios")) return "vendor-http";
          if (id.includes("zod")) return "vendor-zod";
          if (id.includes("date-fns")) return "vendor-datefns";
          if (
            id.includes("node_modules/react-dom") ||
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
        },
      },
    },
  },
});
