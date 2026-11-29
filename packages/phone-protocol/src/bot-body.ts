/** Every body a bot can wear: the gradient catalog, the festival bodies and the object avatars. */

import { z } from "zod";

import { DEFAULT_MASCOT_BODY, MASCOT_BODY_IDS } from "./mascot-bodies.ts";
import { CARVED_BODY_IDS, DIWALI_BODY_IDS, HALLOWEEN_BODY_IDS, type CarvedBodyId } from "./carved-bodies.ts";
import { OBJECT_BODY_IDS, type ObjectBodyId } from "./object-bodies.ts";
import type { MausColor } from "./wire.ts";

/** OTECH's own mascot, drawn by the OTTY renderer (not the shared engine). */
export const OTTY_BODY_IDS = ["otty"] as const;

export type OttyBodyId = (typeof OTTY_BODY_IDS)[number];

export const BOT_BODY_IDS = [...MASCOT_BODY_IDS, ...CARVED_BODY_IDS, ...OBJECT_BODY_IDS, ...OTTY_BODY_IDS] as const;

export type BotBodyId = (typeof BOT_BODY_IDS)[number];

/** The bodies a look picker always offers, in its order: the shapes, then the objects. */
export const EVERYDAY_BODY_IDS = [...MASCOT_BODY_IDS, ...OBJECT_BODY_IDS, ...OTTY_BODY_IDS] as const;

export const botBodySchema = z.enum(BOT_BODY_IDS);

/** Runtime-safe read of an untrusted persisted or streamed body id. */
let ottyOnly = true;

/** OTECH ships one avatar body, OTTY. Bots saved with another body still load; they are drawn as OTTY. */
export function isOttyOnly(): boolean {
  return ottyOnly;
}

/** Tests of the upstream body catalog turn this off (server/testing/setup.ts). */
export function setOttyOnly(value: boolean): void {
  ottyOnly = value;
}

export function defaultBotBody(): BotBodyId {
  return ottyOnly ? "otty" : DEFAULT_MASCOT_BODY;
}

/** The bodies a person can pick for a bot. */
export function pickableBodyIds(): readonly BotBodyId[] {
  return ottyOnly ? OTTY_BODY_IDS : EVERYDAY_BODY_IDS;
}

export function botBodyId(value: unknown): BotBodyId {
  return botBodySchema.safeParse(value).data ?? defaultBotBody();
}

export function isCarvedBody(value: unknown): value is CarvedBodyId {
  return (CARVED_BODY_IDS as readonly unknown[]).includes(value);
}

export function isOttyBody(value: unknown): value is OttyBodyId {
  return (OTTY_BODY_IDS as readonly unknown[]).includes(value);
}

export function isObjectBody(value: unknown): value is ObjectBodyId {
  return (OBJECT_BODY_IDS as readonly unknown[]).includes(value);
}

export type CostumeColor = Exclude<MausColor, "silver" | "chrome">;

/** A festival skin's own bodies, and the costume each bot colour wears while "Dress my bots up" is on with it. */
const festival = <Id extends CarvedBodyId>(bodies: readonly Id[], costumes: Record<CostumeColor, NoInfer<Id>>) => ({ bodies, costumes });

/** Keyed by the skin id that turns each festival on. */
export const FESTIVALS = {
  halloween: festival(HALLOWEEN_BODY_IDS, {
    orange: "pumpkin",
    purple: "ghost",
    teal: "witch",
    red: "bat",
    blue: "cat",
    cyan: "skull",
    green: "monster",
    yellow: "mummy",
    coral: "vampire",
    pink: "spider",
  }),
  diwali: festival(DIWALI_BODY_IDS, {
    orange: "laddu",
    purple: "chakri",
    teal: "karanji",
    red: "rocket",
    blue: "bomb",
    cyan: "chakli",
    green: "anaar",
    yellow: "katli",
    coral: "jalebi",
    pink: "sparkler",
  }),
};

export type FestivalId = keyof typeof FESTIVALS;

export const FESTIVAL_IDS = Object.keys(FESTIVALS) as FestivalId[];

export function isFestival(value: unknown): value is FestivalId {
  return typeof value === "string" && Object.hasOwn(FESTIVALS, value);
}
