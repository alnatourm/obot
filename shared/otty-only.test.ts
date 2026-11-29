import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { BOT_BODY_IDS, botBodyId, defaultBotBody, isOttyOnly, pickableBodyIds, setOttyOnly } from "./bot-body.ts";

describe("OTECH ships OTTY as its only avatar body", () => {
  beforeEach(() => setOttyOnly(true));
  afterEach(() => setOttyOnly(false));

  it("offers OTTY and nothing else", () => {
    expect(pickableBodyIds()).toEqual(["otty"]);
  });

  it("makes OTTY the body of a bot with none saved, or one nobody knows", () => {
    expect(defaultBotBody()).toBe("otty");
    expect(botBodyId(undefined)).toBe("otty");
    expect(botBodyId("not-a-body")).toBe("otty");
  });

  it("still understands the bodies older bots were saved with", () => {
    expect(botBodyId("star")).toBe("star");
    expect(BOT_BODY_IDS).toContain("pumpkin");
  });

  it("can be switched off for the upstream catalog", () => {
    setOttyOnly(false);
    expect(isOttyOnly()).toBe(false);
    expect(defaultBotBody()).toBe("cursor");
    expect(pickableBodyIds()).toContain("blob");
  });
});
