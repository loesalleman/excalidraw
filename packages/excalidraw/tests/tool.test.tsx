import React from "react";

import { KEYS, resolvablePromise } from "@excalidraw/common";

import type { ExcalidrawArrowElement } from "@excalidraw/element/types";

import { Excalidraw } from "../index";

import { Keyboard, Pointer } from "./helpers/ui";
import { act, render } from "./test-utils";

import type { ExcalidrawImperativeAPI } from "../types";

describe("setActiveTool()", () => {
  const h = window.h;

  let excalidrawAPI: ExcalidrawImperativeAPI;

  const mouse = new Pointer("mouse");

  beforeEach(async () => {
    const excalidrawAPIPromise = resolvablePromise<ExcalidrawImperativeAPI>();
    await render(
      <Excalidraw
        excalidrawAPI={(api) => excalidrawAPIPromise.resolve(api as any)}
      />,
    );
    excalidrawAPI = await excalidrawAPIPromise;
  });

  it("should expose setActiveTool on package API", () => {
    expect(excalidrawAPI.setActiveTool).toBeDefined();
    expect(excalidrawAPI.setActiveTool).toBe(h.app.setActiveTool);
  });

  it("should set the active tool type", async () => {
    expect(h.state.activeTool.type).toBe("selection");
    act(() => {
      excalidrawAPI.setActiveTool({ type: "rectangle" });
    });
    expect(h.state.activeTool.type).toBe("rectangle");

    mouse.down(10, 10);
    mouse.up(20, 20);

    expect(h.state.activeTool.type).toBe("selection");
  });

  it("should support tool locking", async () => {
    expect(h.state.activeTool.type).toBe("selection");
    act(() => {
      excalidrawAPI.setActiveTool({ type: "rectangle", locked: true });
    });
    expect(h.state.activeTool.type).toBe("rectangle");

    mouse.down(10, 10);
    mouse.up(20, 20);

    expect(h.state.activeTool.type).toBe("rectangle");
  });

  it("should set custom tool", async () => {
    expect(h.state.activeTool.type).toBe("selection");
    act(() => {
      excalidrawAPI.setActiveTool({ type: "custom", customType: "comment" });
    });
    expect(h.state.activeTool.type).toBe("custom");
    expect(h.state.activeTool.customType).toBe("comment");
  });
});

describe("Double-headed arrow tool", () => {
  const h = window.h;

  let excalidrawAPI: ExcalidrawImperativeAPI;

  const mouse = new Pointer("mouse");

  beforeEach(async () => {
    const excalidrawAPIPromise = resolvablePromise<ExcalidrawImperativeAPI>();
    await render(
      <Excalidraw
        handleKeyboardGlobally
        excalidrawAPI={(api) => excalidrawAPIPromise.resolve(api as any)}
      />,
    );
    excalidrawAPI = await excalidrawAPIPromise;
  });

  it("should select double-headed arrow tool with B key", () => {
    expect(h.state.activeTool.type).toBe("selection");
    Keyboard.keyPress(KEYS.B);
    expect(h.state.activeTool.type).toBe("doubleArrow");
  });

  it("should set double-headed arrow tool via API", () => {
    expect(h.state.activeTool.type).toBe("selection");
    act(() => {
      excalidrawAPI.setActiveTool({ type: "doubleArrow" });
    });
    expect(h.state.activeTool.type).toBe("doubleArrow");
  });

  it("should create arrow with both arrowheads", () => {
    act(() => {
      excalidrawAPI.setActiveTool({ type: "doubleArrow" });
    });

    mouse.down(10, 10);
    mouse.up(100, 10);

    const arrow = h.elements[0] as ExcalidrawArrowElement;
    expect(arrow.type).toBe("arrow");
    expect(arrow.startArrowhead).toBe("arrow");
    expect(arrow.endArrowhead).toBe("arrow");
  });

  it("should cycle arrow types when pressing B while active", () => {
    // Default arrow type is round
    Keyboard.keyPress(KEYS.B);
    expect(h.state.activeTool.type).toBe("doubleArrow");

    // First B press should cycle to elbow
    Keyboard.keyPress(KEYS.B);
    expect(h.state.currentItemArrowType).toBe("elbow");

    // Second B press should cycle to sharp
    Keyboard.keyPress(KEYS.B);
    expect(h.state.currentItemArrowType).toBe("sharp");

    // Third B press should cycle back to round
    Keyboard.keyPress(KEYS.B);
    expect(h.state.currentItemArrowType).toBe("round");
  });
});
