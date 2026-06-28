import { describe, expect, it } from "vitest";
import { GameEngine } from "../src/game/GameEngine.js";
import { levels } from "../src/game/levels.js";

describe("GameEngine", () => {
  it("starts with a single source and an empty gate", () => {
    const engine = new GameEngine({ levels });

    expect(engine.state.currentLevelNumber).toBe(1);
    expect(engine.state.placedIds).toEqual([]);
    expect(engine.state.resultIds).toEqual([]);
    expect(engine.state.isReady).toBe(false);
  });

  it("scores required tiles and prepares the gate", () => {
    const engine = new GameEngine({ levels });

    engine.placeTile("tone");
    engine.placeTile("path");
    const state = engine.placeTile("state");

    expect(state.isReady).toBe(true);
    expect(state.score).toBeGreaterThan(0);
    expect(state.stability).toBeGreaterThan(70);
  });

  it("rejects scattered or duplicate placement", () => {
    const engine = new GameEngine({ levels });

    engine.placeTile("tone");
    const duplicateState = engine.placeTile("tone");
    const scatteredState = engine.misrouteTile();

    expect(duplicateState.lastAction.type).toBe("error");
    expect(scatteredState.lastAction.type).toBe("error");
    expect(scatteredState.isReady).toBe(false);
  });

  it("keeps results empty until the gate is complete", () => {
    const engine = new GameEngine({ levels });
    const state = engine.runGate();

    expect(state.isCleared).toBe(false);
    expect(state.resultIds).toEqual([]);
  });

  it("enriches the result after all tiles pass the gate", () => {
    const engine = new GameEngine({ levels });

    for (const tile of levels[0].requiredTiles) {
      engine.placeTile(tile.id);
    }

    const state = engine.runGate();

    expect(state.isCleared).toBe(true);
    expect(state.resultIds).toEqual(["tone", "path", "state"]);
    expect(state.lastAction.type).toBe("success");
  });

  it("does not score the same cleared gate twice", () => {
    const engine = new GameEngine({ levels });

    for (const tile of levels[0].requiredTiles) {
      engine.placeTile(tile.id);
    }

    const cleared = engine.runGate();
    const repeated = engine.runGate();

    expect(repeated.score).toBe(cleared.score);
    expect(repeated.resultIds).toEqual(cleared.resultIds);
  });
});
