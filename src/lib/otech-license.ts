import { useSyncExternalStore } from "react";

export type OtechPlanType = "local" | "cloud";
export type OtechLicenseStatus = "unlicensed" | "active" | "grace_period" | "expired" | "revoked";

export interface OtechLicenseState {
  status: OtechLicenseStatus;
  plan: OtechPlanType | null;
  key: string | null;
  customer?: string;
  phone?: string;
  shop?: string;
  activatedAt?: string;
  expiresAt?: string;
  lastVerifiedAt?: string;
  offlineGraceUntil?: string;
  error?: string;
}

const STORAGE_KEY = "otech-license-data";
const GRACE_PERIOD_MS = 3 * 24 * 60 * 60 * 1000; // 3 days grace period

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

let cachedState: OtechLicenseState | null = null;

export function getStoredLicense(): OtechLicenseState {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return { status: "unlicensed", plan: null, key: null };
    const parsed: OtechLicenseState = JSON.parse(raw);

    if (!parsed.key || parsed.status === "unlicensed") {
      return { status: "unlicensed", plan: null, key: null };
    }

    if (parsed.status === "revoked") {
      return { ...parsed, status: "revoked", plan: null };
    }

    const now = Date.now();

    if (parsed.expiresAt) {
      const expTime = new Date(parsed.expiresAt).getTime();
      if (expTime < now) {
        return { ...parsed, status: "expired" };
      }
    }

    if (parsed.lastVerifiedAt) {
      const lastVerified = new Date(parsed.lastVerifiedAt).getTime();
      if (now - lastVerified > GRACE_PERIOD_MS) {
        return {
          ...parsed,
          status: "grace_period",
          offlineGraceUntil: new Date(lastVerified + GRACE_PERIOD_MS).toISOString(),
        };
      }
    }

    return parsed;
  } catch {
    return { status: "unlicensed", plan: null, key: null };
  }
}

export function saveLicense(state: OtechLicenseState): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch (err) {
    console.error("Failed to save license state", err);
  }
  cachedState = state;
  notify();
}

export function getSnapshot(): OtechLicenseState {
  if (!cachedState) {
    cachedState = getStoredLicense();
  }
  return cachedState;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isAppLocked(state: OtechLicenseState): boolean {
  return (
    state.status === "unlicensed" ||
    state.status === "expired" ||
    state.status === "revoked" ||
    state.status === "grace_period" ||
    !state.plan
  );
}

/**
 * Verifies a key against https://license.otech.monster/api/verify
 * If offline/unreachable, checks cached license and allows 3-day grace period, then locks.
 */
export async function verifyLicenseKey(
  keyToVerify: string,
  customFetch?: typeof fetch
): Promise<{ success: boolean; state: OtechLicenseState; message?: string; reason?: string }> {
  const normalizedKey = keyToVerify.trim().toUpperCase();
  if (!normalizedKey) {
    return {
      success: false,
      state: { status: "unlicensed", plan: null, key: null },
      message: "Please enter a license key",
      reason: "empty",
    };
  }

  let onlineResult: any = null;
  const doFetch = customFetch || (typeof fetch !== "undefined" ? fetch : null);

  if (doFetch) {
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : null;
      const resp = await doFetch(
        `https://license.otech.monster/api/verify?key=${encodeURIComponent(normalizedKey)}`,
        controller ? { signal: controller.signal } : {}
      );
      if (timeoutId) clearTimeout(timeoutId);
      if (resp.ok || resp.status === 400 || resp.status === 404) {
        onlineResult = await resp.json();
      }
    } catch {
      onlineResult = null; // offline or unreachable: fall back to the cached license
    }
  }

  const now = new Date();

  if (onlineResult) {
    if (onlineResult.valid === true) {
      const newState: OtechLicenseState = {
        status: "active",
        plan: onlineResult.plan === "cloud" ? "cloud" : "local",
        key: normalizedKey,
        customer: onlineResult.customer,
        phone: onlineResult.phone,
        shop: onlineResult.shop,
        activatedAt: now.toISOString(),
        expiresAt: onlineResult.expiresAt,
        lastVerifiedAt: now.toISOString(),
      };
      saveLicense(newState);
      return { success: true, state: newState };
    }

    if (onlineResult.reason === "revoked") {
      const revokedState: OtechLicenseState = {
        status: "revoked",
        plan: null,
        key: normalizedKey,
        lastVerifiedAt: now.toISOString(),
        error: onlineResult.error || "License key has been revoked",
      };
      saveLicense(revokedState);
      return {
        success: false,
        state: revokedState,
        message: onlineResult.error || "License key has been revoked",
        reason: "revoked",
      };
    }

    if (onlineResult.reason === "expired") {
      const expiredState: OtechLicenseState = {
        status: "expired",
        plan: onlineResult.plan === "cloud" ? "cloud" : "local",
        key: normalizedKey,
        customer: onlineResult.customer,
        phone: onlineResult.phone,
        expiresAt: onlineResult.expiresAt,
        lastVerifiedAt: now.toISOString(),
        error: onlineResult.error || "License key has expired",
      };
      saveLicense(expiredState);
      return {
        success: false,
        state: expiredState,
        message: onlineResult.error || "License key has expired",
        reason: "expired",
      };
    }

    return {
      success: false,
      state: getSnapshot(),
      message: onlineResult.error || "License key not found",
      reason: onlineResult.reason || "not_found",
    };
  }

  // If network error (can't reach license.otech.monster), check cached license
  const current = getStoredLicense();
  if (current.key === normalizedKey && current.plan) {
    if (current.status === "revoked") {
      return {
        success: false,
        state: current,
        message: "License key has been revoked",
        reason: "revoked",
      };
    }
    if (current.status === "expired") {
      return {
        success: false,
        state: current,
        message: "License key has expired",
        reason: "expired",
      };
    }
    if (current.status === "grace_period") {
      return {
        success: false,
        state: current,
        message: "Offline grace period has expired. Please connect to the internet.",
        reason: "grace_expired",
      };
    }

    // Allow 3-day offline grace
    return {
      success: true,
      state: current,
      message: "Couldn't reach license server. Running on grace period.",
      reason: "offline_grace",
    };
  }

  return {
    success: false,
    state: current,
    message: "Couldn't reach OTECH License server. Check your connection and try again.",
    reason: "offline",
  };
}

export function clearOtechLicense(): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {}
  cachedState = { status: "unlicensed", plan: null, key: null };
  notify();
}

export function useOtechLicense() {
  const license = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => ({ status: "unlicensed", plan: null, key: null } as OtechLicenseState)
  );
  const isLocked = isAppLocked(license);

  return {
    license,
    isLocked,
    plan: license.plan,
    activateKey: async (key: string, customFetch?: typeof fetch) => {
      const res = await verifyLicenseKey(key, customFetch);
      return res;
    },
    clearKey: () => {
      clearOtechLicense();
    },
  };
}

export function maskLicenseKey(key: string | null): string {
  if (!key) return "No active license key";
  const parts = key.split("-");
  if (parts.length === 4) {
    return `${parts[0]}-${parts[1]}-****-${parts[3]}`;
  }
  return key.slice(0, 8) + "****" + key.slice(-4);
}
