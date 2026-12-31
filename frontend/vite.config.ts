import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command, mode }) => {
  const rootDir = fileURLToPath(
    new URL("../", import.meta.url),
  );

  const apiKey =
    command === "serve"
      ? loadEnv(mode, rootDir, "NEXUS_").NEXUS_API_KEY
      : undefined;

  if (command === "serve" && !apiKey) {
    throw new Error(
      "NEXUS_API_KEY is missing from the root .env file",
    );
  }

  return {
    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        "@": fileURLToPath(
          new URL("./src", import.meta.url),
        ),
      },
    },

    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
      cors: false,

      proxy: {
        "^/api/jobs(?:/|\\?|$)": {
          target: "http://127.0.0.1:8000",
          changeOrigin: true,

          rewrite: (path) =>
            path.replace(/^\/api/, ""),

          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (apiKey) {
                proxyReq.setHeader(
                  "X-API-Key",
                  apiKey,
                );
              }
            });
          },
        },

        "/api/health": {
          target: "http://127.0.0.1:8000",
          changeOrigin: true,

          rewrite: (path) =>
            path.replace(/^\/api/, ""),
        },
      },
    },
  };
});