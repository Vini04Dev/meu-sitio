import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Caminho relativo: funciona na raiz de um domínio ou numa subpasta.
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],
      workbox: { globPatterns: ["**/*.{js,css,html,woff2,png,svg,ico}"] },
      manifest: {
        name: "Meu Sítio",
        short_name: "Meu Sítio",
        description: "Anotações da colheita",
        lang: "pt-BR",
        display: "standalone",
        orientation: "portrait",
        start_url: ".",
        scope: ".",
        theme_color: "#2D5016",
        background_color: "#F6F1E9",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
