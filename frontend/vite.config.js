import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

   VitePWA({
  registerType: "autoUpdate",
  injectRegister: null,
  
      includeAssets: [
        "favicon.ico",
        "favicon.svg",
        "inkbloom-icon-192.png",
        "inkbloom-mobile-icon-512.png",
      ],

      manifest: {
        name: "INKBLOOM - Write. Share. Inspire.",
        short_name: "INKBLOOM",
        description:
          "A space to write, share stories and inspire readers.",

        theme_color: "#C6A15B",
        background_color: "#FAF7F0",

        display: "standalone",
        orientation: "portrait",
        start_url: "/",

        icons: [
          {
            src: "/inkbloom-icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/inkbloom-mobile-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/inkbloom-mobile-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});