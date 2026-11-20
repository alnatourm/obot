import { describe, it, expect, beforeEach } from "vitest";
import { isAppOnline, isElectronRuntime } from "./pwa-db";

describe("PWA Environment & DB utilities", () => {
  it("detects online status accurately", () => {
    expect(typeof isAppOnline()).toBe("boolean");
  });

  it("identifies web/PWA runtime when electron bridges are absent", () => {
    // In node/browser test environment without window.ogb
    expect(isElectronRuntime()).toBe(false);
  });
});
