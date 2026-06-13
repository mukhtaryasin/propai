/**
 * @vitest-environment jsdom
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { enablePacContainerClickFix } from "@/lib/google-maps/pac-click-fix";

describe("enablePacContainerClickFix", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div class="pac-container">
        <div class="pac-item">123 George St, Sydney NSW</div>
      </div>
      <input id="address" />
    `;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("prevents default mousedown on pac suggestions so selection can register", () => {
    const disable = enablePacContainerClickFix();
    const item = document.querySelector(".pac-item")!;
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    const preventSpy = vi.spyOn(event, "preventDefault");

    item.dispatchEvent(event);

    expect(preventSpy).toHaveBeenCalled();
    disable();
  });

  it("does not prevent default outside pac container", () => {
    const disable = enablePacContainerClickFix();
    const input = document.querySelector("#address")!;
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    const preventSpy = vi.spyOn(event, "preventDefault");

    input.dispatchEvent(event);

    expect(preventSpy).not.toHaveBeenCalled();
    disable();
  });
});
