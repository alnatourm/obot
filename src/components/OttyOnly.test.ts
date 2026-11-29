import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MausAvatar } from "./Avatar";
import { setOttyOnly } from "../../shared/bot-body";

const render = (bodyId?: string) =>
  renderToStaticMarkup(createElement(MausAvatar, { color: "blue", animated: false, bodyId: bodyId as never }));

describe("MausAvatar when OTTY is the only body", () => {
  beforeEach(() => setOttyOnly(true));
  afterEach(() => setOttyOnly(false));

  it("draws OTTY for a bot with no body", () => {
    expect(render()).toContain('aria-label="OTTY"');
  });

  it("draws OTTY even for a bot saved with another body", () => {
    for (const body of ["cursor", "star", "pumpkin", "obj-mug"]) {
      const markup = render(body);
      expect(markup).toContain('aria-label="OTTY"');
      expect(markup).not.toContain("data-object-body");
      expect(markup).not.toContain("data-carved-body");
    }
  });
});
