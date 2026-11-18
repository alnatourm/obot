import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getStoredLicense,
  saveLicense,
  clearOtechLicense,
  isAppLocked,
  verifyLicenseKey,
  type OtechLicenseState,
} from "./otech-license";

const store = new Map<string, string>();
const mockStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, val: string) => { store.set(key, String(val)); },
  removeItem: (key: string) => { store.delete(key); },
  clear: () => { store.clear(); },
};

describe("OTECH License Gate & Verification Matrix", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", mockStorage);
    mockStorage.clear();
    clearOtechLicense();
    vi.restoreAllMocks();
  });

  it("1. Fresh install / no key -> App is locked (unlicensed)", () => {
    const state = getStoredLicense();
    expect(state.status).toBe("unlicensed");
    expect(state.plan).toBeNull();
    expect(state.key).toBeNull();
    expect(isAppLocked(state)).toBe(true);
  });

  it("2. Valid key verification -> Unlocks app, sets plan and saves locally", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        valid: true,
        plan: "local",
        key: "OTECH-JO-MHT7-7EWK",
        customer: "Mohammad",
        phone: "+962791234567",
        shop: "Al-Amana",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }),
    });

    const res = await verifyLicenseKey("OTECH-JO-MHT7-7EWK", mockFetch as any);
    expect(res.success).toBe(true);
    expect(res.state.status).toBe("active");
    expect(res.state.plan).toBe("local");
    expect(res.state.key).toBe("OTECH-JO-MHT7-7EWK");
    expect(res.state.customer).toBe("Mohammad");
    expect(isAppLocked(res.state)).toBe(false);

    // Verify persisted in localStorage
    const stored = getStoredLicense();
    expect(stored.status).toBe("active");
    expect(stored.key).toBe("OTECH-JO-MHT7-7EWK");
    expect(isAppLocked(stored)).toBe(false);
  });

  it("3. Non-existent key -> Locked with reason not_found", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({
        valid: false,
        reason: "not_found",
        error: "License key not found",
      }),
    });

    const res = await verifyLicenseKey("TEST", mockFetch as any);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("not_found");
    expect(res.message).toBe("License key not found");
    expect(isAppLocked(res.state)).toBe(true);
  });

  it("4. Revoked key -> Locked with reason revoked", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        valid: false,
        reason: "revoked",
        error: "License key has been revoked",
      }),
    });

    const res = await verifyLicenseKey("OTECH-JO-CLD8-5W3X", mockFetch as any);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("revoked");
    expect(res.state.status).toBe("revoked");
    expect(res.state.plan).toBeNull();
    expect(isAppLocked(res.state)).toBe(true);

    // Verify persisted as revoked
    const stored = getStoredLicense();
    expect(stored.status).toBe("revoked");
    expect(stored.plan).toBeNull();
    expect(isAppLocked(stored)).toBe(true);
  });

  it("5. Offline state with valid cache within 3 days -> active under grace period", async () => {
    const validExpiry = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString();
    const recentVerified = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // 1 day ago

    const activeState: OtechLicenseState = {
      status: "active",
      plan: "local",
      key: "OTECH-JO-MHT7-7EWK",
      customer: "Mohammad",
      activatedAt: recentVerified,
      lastVerifiedAt: recentVerified,
      expiresAt: validExpiry,
    };
    saveLicense(activeState);

    // Mock network failure (offline)
    const mockFetch = vi.fn().mockRejectedValue(new Error("Failed to fetch"));

    const res = await verifyLicenseKey("OTECH-JO-MHT7-7EWK", mockFetch as any);
    expect(res.success).toBe(true);
    expect(res.reason).toBe("offline_grace");
    expect(res.state.status).toBe("active");
    expect(isAppLocked(res.state)).toBe(false);
  });

  it("6. Offline state past 3 days -> App locked with status grace_period", async () => {
    const validExpiry = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString();
    const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(); // 4 days ago

    const staleState: OtechLicenseState = {
      status: "active",
      plan: "local",
      key: "OTECH-JO-MHT7-7EWK",
      customer: "Mohammad",
      activatedAt: fourDaysAgo,
      lastVerifiedAt: fourDaysAgo,
      expiresAt: validExpiry,
    };
    saveLicense(staleState);

    // Check stored license directly
    const stored = getStoredLicense();
    expect(stored.status).toBe("grace_period");
    expect(isAppLocked(stored)).toBe(true);

    // Verify key attempt while offline
    const mockFetch = vi.fn().mockRejectedValue(new Error("Network down"));
    const res = await verifyLicenseKey("OTECH-JO-MHT7-7EWK", mockFetch as any);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("grace_expired");
    expect(isAppLocked(res.state)).toBe(true);
  });
});
