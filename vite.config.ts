// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external. Never add compression.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { pwaOutputIntegration } from "./scripts/pwa-output";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      VitePWA({
        outDir: "dist/client",
        // Use Nitro's actual public output, before its server asset manifest is built.
        integration: pwaOutputIntegration,
        registerType: "autoUpdate",
        injectRegister: null,
        manifest: false,
        filename: "sw.js",
        devOptions: { enabled: false },
        workbox: {
          globPatterns: ["**/*.{js,css,png,svg,webmanifest,woff2}"],
          navigateFallback: null,
          // Separate boot URL keeps ordinary HTML navigations NetworkFirst (never precache-first).
          additionalManifestEntries: [{ url: "/?offline-shell=1", revision: new Date().toISOString() }],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/__l5e/assets-v1/") && url.pathname.endsWith(".mp3"),
              handler: "CacheFirst",
              options: { cacheName: "lesson-audio", cacheableResponse: { statuses: [200] }, rangeRequests: true },
            },
            {
              urlPattern: ({ url }) => url.pathname.startsWith("/__l5e/assets-v1/"),
              handler: "CacheFirst",
              options: { cacheName: "mascot-media", cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 30 } },
            },
            {
              urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
              options: { networkTimeoutSeconds: 3, precacheFallback: { fallbackURL: "/?offline-shell=1" } },
            },
            {
              urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/assets/") && /[.-][a-zA-Z0-9_-]{8,}\.(js|css|woff2|png|svg)$/.test(url.pathname),
              handler: "CacheFirst",
              options: { cacheName: "assets", expiration: { maxEntries: 200 } },
            },
            {
              urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com",
              handler: "StaleWhileRevalidate",
              options: { cacheName: "fonts", expiration: { maxEntries: 30 } },
            },
          ],
        },
      }),
    ],
  },
});
