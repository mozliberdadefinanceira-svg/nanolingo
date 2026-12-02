import { MASCOT_ASSETS } from "./mentor";
import { LEVELS } from "./content";

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const ROUTES = ["/", "/jogos", "/coisas", "/definicoes", "/aquecimento", "/dialogos", "/voz", ...LEVELS.flatMap((level) => level.topics.map((topic) => `/licao/${topic.id}`))];

/** Normal fetch requests do not match Workbox's navigation rule: put their HTML explicitly. */
export async function saveOfflinePage(pages: Cache, path: string) {
  try {
    const response = await fetch(path, { credentials: "same-origin" });
    if (response.ok && !response.redirected && response.headers.get("content-type")?.includes("text/html")) await pages.put(path, response);
  } catch { /* Keep the last successful page when reconnecting fails. */ }
}

function refused(): boolean {
  if (!import.meta.env.PROD) return true;
  try { if (window.self !== window.top) return true; } catch { return true; }
  const h = window.location.hostname.toLowerCase();
  const label = h.split(".")[0] ?? "";
  if (/\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h) && (PREVIEW_LABEL.test(label) || /^project--.+-dev$/.test(label))) return true;
  if (/(^|\.)lovableproject(-dev)?\.com$/.test(h) || /(^|\.)beta\.lovable\.dev$/.test(h)) return true;
  return new URLSearchParams(window.location.search).has("sw") && new URLSearchParams(window.location.search).get("sw") === "off";
}

/** Single place that registers the offline worker; never in dev, preview or iframes. */
export async function registerOffline() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (refused()) {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.filter((r) => [r.active, r.waiting, r.installing].some((worker) => worker && new URL(worker.scriptURL).pathname === "/sw.js")).map((r) => r.unregister()));
    return;
  }
  const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  // TanStack has no index.html: save actual HTML before the worker controls this tab.
  const pages = await caches.open(`workbox-runtime-${registration.scope}`);
  await saveOfflinePage(pages, location.pathname);
  // Sequential download avoids flooding a phone; refresh again after reconnect.
  const warmPages = async () => { for (const route of ROUTES) { if (!navigator.onLine) return; await saveOfflinePage(pages, route); } };
  void warmPages();
  window.addEventListener("online", () => { void warmPages(); });
  Object.values(MASCOT_ASSETS).forEach((url) => fetch(url).catch(() => {}));
}
