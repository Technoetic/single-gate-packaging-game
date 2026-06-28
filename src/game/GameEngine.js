const RIGHT_PLACE_SCORE = 120;
const WRONG_PLACE_SCORE = 35;
const CLEAR_SCORE = 250;

export class GameEngine {
  #levels;
  #levelIndex = 0;
  #placedIds = new Set();
  #resultIds = new Set();
  #score = 0;
  #combo = 0;
  #stability = 22;
  #lastAction = {
    type: "neutral",
    message: "라벨들이 여기저기 흩어져 있습니다.",
  };

  constructor({ levels }) {
    this.#levels = levels;
  }

  get state() {
    const level = this.currentLevel;
    const requiredIds = level.requiredTiles.map((tile) => tile.id);

    return {
      combo: this.#combo,
      currentLevelNumber: this.#levelIndex + 1,
      isCleared: this.#resultIds.size === requiredIds.length,
      isLastLevel: this.#levelIndex === this.#levels.length - 1,
      isReady: requiredIds.every((id) => this.#placedIds.has(id)),
      lastAction: { ...this.#lastAction },
      level,
      placedIds: [...this.#placedIds],
      progress: Math.round((this.#placedIds.size / requiredIds.length) * 100),
      resultIds: [...this.#resultIds],
      score: this.#score,
      stability: this.#stability,
      totalLevels: this.#levels.length,
    };
  }

  get currentLevel() {
    return this.#levels[this.#levelIndex];
  }

  placeTile(tileId) {
    const required = this.currentLevel.requiredTiles.some(
      (tile) => tile.id === tileId,
    );

    if (!required) {
      return this.#fail("중복 라벨이 섞였습니다.");
    }

    if (this.#placedIds.has(tileId)) {
      return this.#fail("이미 포장대에 올렸습니다.");
    }

    this.#placedIds.add(tileId);
    this.#combo += 1;
    this.#score += RIGHT_PLACE_SCORE + this.#combo * 10;
    this.#stability = Math.min(96, this.#stability + 18);
    this.#lastAction = {
      type: "success",
      message: this.state.isReady
        ? "출고 준비가 끝났습니다."
        : "포장대가 정리됐습니다.",
    };

    return this.state;
  }

  misrouteTile() {
    return this.#fail("옆 작업대에 놓여 흔들립니다.");
  }

  runGate() {
    if (this.state.isCleared) {
      this.#lastAction = {
        type: "success",
        message: "이미 완성됐습니다.",
      };
      return this.state;
    }

    if (!this.state.isReady) {
      return this.#fail("포장대에 빈자리가 남았습니다.");
    }

    const requiredIds = this.currentLevel.requiredTiles.map((tile) => tile.id);
    this.#resultIds = new Set(requiredIds);
    this.#score += CLEAR_SCORE + this.currentLevel.id * 50;
    this.#stability = 100;
    this.#lastAction = {
      type: "success",
      message: "출고 상자가 준비됐습니다.",
    };

    return this.state;
  }

  nextLevel() {
    if (!this.state.isCleared || this.state.isLastLevel) {
      return this.state;
    }

    this.#levelIndex += 1;
    this.#resetBoard("새 주문서가 도착했습니다.");
    return this.state;
  }

  resetLevel() {
    this.#resetBoard("포장대를 다시 정돈합니다.");
    return this.state;
  }

  #fail(message) {
    this.#combo = 0;
    this.#score = Math.max(0, this.#score - WRONG_PLACE_SCORE);
    this.#stability = Math.max(0, this.#stability - 12);
    this.#lastAction = { type: "error", message };
    return this.state;
  }

  #resetBoard(message) {
    this.#placedIds = new Set();
    this.#resultIds = new Set();
    this.#combo = 0;
    this.#stability = 22 + this.currentLevel.id * 4;
    this.#lastAction = { type: "neutral", message };
  }
}
