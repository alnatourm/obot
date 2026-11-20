/**
 * OTECH PWA IndexedDB Storage & Offline Outbound Queue
 * Enables offline viewing of bots roster and chat history,
 * plus queuing outgoing messages while offline to sync upon reconnect.
 */

const DB_NAME = "otech_pwa_db";
const DB_VERSION = 1;

export interface OfflineQueuedMessage {
  id?: number;
  botId?: string;
  groupId?: string;
  text: string;
  threadId?: string;
  sendId: string;
  replyToId?: string;
  createdAt: number;
}

export interface CachedSnapshot {
  bots: any[];
  groups?: any[];
  sections?: any[];
  computerControl?: Record<string, any>;
  botQueuedMessages?: any;
  savedAt: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      return reject(new Error("IndexedDB is not supported in this environment"));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("snapshot")) {
        db.createObjectStore("snapshot", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("offline_queue")) {
        db.createObjectStore("offline_queue", { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains("threads")) {
        db.createObjectStore("threads", { keyPath: "threadId" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Cache the latest bots, groups, and message snapshot for offline reading. */
export async function savePwaSnapshot(snapshot: Omit<CachedSnapshot, "savedAt">): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction("snapshot", "readwrite");
    const store = tx.objectStore("snapshot");
    const record = {
      key: "latest",
      ...snapshot,
      savedAt: Date.now(),
    };
    store.put(record);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("[PWA-DB] Failed to save snapshot to IndexedDB:", err);
  }
}

/** Retrieve the cached snapshot when offline. */
export async function loadPwaSnapshot(): Promise<CachedSnapshot | null> {
  try {
    const db = await openDb();
    const tx = db.transaction("snapshot", "readonly");
    const store = tx.objectStore("snapshot");
    const request = store.get("latest");
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve(request.result ? (request.result as CachedSnapshot) : null);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn("[PWA-DB] Failed to load snapshot from IndexedDB:", err);
    return null;
  }
}

/** Enqueue an outbound user message sent while offline. */
export async function enqueueOfflineMessage(msg: Omit<OfflineQueuedMessage, "id" | "createdAt">): Promise<number | null> {
  try {
    const db = await openDb();
    const tx = db.transaction("offline_queue", "readwrite");
    const store = tx.objectStore("offline_queue");
    const record: OfflineQueuedMessage = {
      ...msg,
      createdAt: Date.now(),
    };
    const req = store.add(record);
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as number);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("[PWA-DB] Failed to enqueue offline message:", err);
    return null;
  }
}

/** Retrieve all pending offline outbound messages. */
export async function getOfflineQueue(): Promise<OfflineQueuedMessage[]> {
  try {
    const db = await openDb();
    const tx = db.transaction("offline_queue", "readonly");
    const store = tx.objectStore("offline_queue");
    const request = store.getAll();
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve((request.result as OfflineQueuedMessage[]) || []);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn("[PWA-DB] Failed to get offline queue:", err);
    return [];
  }
}

/** Remove an offline message once successfully synced. */
export async function removeOfflineMessage(id: number): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction("offline_queue", "readwrite");
    const store = tx.objectStore("offline_queue");
    store.delete(id);
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("[PWA-DB] Failed to remove offline message:", err);
  }
}

/** Check if current browser is online. */
export function isAppOnline(): boolean {
  if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") {
    return navigator.onLine;
  }
  return true;
}

/** Check if running inside Electron wrapper vs PWA / Web browser. */
export function isElectronRuntime(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).ogb?.remoteClient?.active ||
    (window as any).electron ||
    navigator.userAgent.toLowerCase().includes("electron")
  );
}
