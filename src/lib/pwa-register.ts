/**
 * OTECH PWA Service Worker Registration
 * Registers the service worker in browser and PWA environments.
 * Gracefully skips in Electron desktop environments.
 */

export function registerPwaServiceWorker(): void {
  if (typeof window === "undefined") return;

  // In Electron desktop environment, Electron manages local file protocols and webContents
  const isElectron = Boolean(
    (window as any).ogb?.remoteClient?.active ||
    (window as any).electron ||
    navigator.userAgent.toLowerCase().includes("electron")
  );
  if (isElectron) {
    return;
  }

  if (
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/service-worker.js")
        .then((reg) => {
          console.log("[OTECH PWA] Service worker registered with scope:", reg.scope);
        })
        .catch((err) => {
          console.warn("[OTECH PWA] Service worker registration failed:", err);
        });
    });
  }
}
