// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setLocale } from "@/lib/i18n";

const LINK = "https://accounts.google.com/o/oauth2/v2/auth?state=fixture";
const fixture = vi.hoisted(() => ({ opens: [] as string[] }));
vi.mock("@/state/store", async (original) => ({
  ...await original<typeof import("@/state/store")>(),
  useStore: () => ({ state: {}, refreshInstances: async () => {}, refreshModels: async () => {} }),
  api: async (path: string) => {
    if (path.endsWith("/auth/start")) {
      return { auth: { phase: "waiting", flowId: "flow-1", authorizationUrl: LINK, expiresAt: new Date(Date.now() + 60_000).toISOString() } };
    }
    return { auth: { phase: "waiting", flowId: "flow-1", authorizationUrl: null, expiresAt: null } };
  },
}));
vi.mock("@/lib/app-links", async (original) => ({
  ...await original<typeof import("@/lib/app-links")>(),
  openExternalLink: async (url: string) => { fixture.opens.push(url); },
}));
import { EngineBrowserSignIn } from "./EngineBrowserSignIn";

let container: HTMLDivElement, root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  setLocale("en");
  fixture.opens = [];
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

const button = (label: string) => [...container.querySelectorAll("button")].find((item) => item.textContent === label);
const click = async (target: Element | undefined) => {
  expect(target).toBeTruthy();
  await act(async () => { (target as HTMLElement).click(); });
};

describe("engine browser sign-in", () => {
  it("opens the link the engine returned and lets the person reopen it", async () => {
    await act(async () => {
      root.render(createElement(EngineBrowserSignIn, { instanceId: "antigravity-work", name: "Work" }));
    });
    await click(button("Sign in to Work"));
    expect(fixture.opens).toEqual([LINK]);
    const link = container.querySelector<HTMLAnchorElement>(`a[href="${LINK}"]`);
    expect(link).toBeTruthy();
    expect(link!.textContent).toContain("Open the sign-in page again");
    await act(async () => {
      link!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    });
    expect(fixture.opens).toEqual([LINK, LINK]);
  });
});
