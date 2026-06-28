import {
  ArrowRight,
  Check,
  createIcons,
  Play,
  RotateCcw,
  Trophy,
  X,
  Zap,
} from "lucide";

const iconSet = { ArrowRight, Check, Play, RotateCcw, Trophy, X, Zap };

export class GameView {
  #root;
  #callbacks;
  #draggedTileId = null;

  constructor({ root, callbacks }) {
    this.#root = root;
    this.#callbacks = callbacks;
  }

  async init() {
    this.#root.addEventListener("click", (event) => this.#handleClick(event));
    this.#root.addEventListener("dragstart", (event) =>
      this.#handleDragStart(event),
    );
    this.#root.addEventListener("dragover", (event) =>
      this.#handleDragOver(event),
    );
    this.#root.addEventListener("dragleave", (event) =>
      this.#handleDragLeave(event),
    );
    this.#root.addEventListener("drop", (event) => this.#handleDrop(event));
  }

  render(state, { isRunning = false } = {}) {
    this.#root.innerHTML = `
      <main class="app-shell">
        <div class="game-frame ${isRunning ? "is-running" : ""}">
          ${this.#renderTopbar(state)}
          ${this.#renderBoard(state)}
          ${this.#renderGoalStrip(state)}
        </div>
      </main>
    `;

    createIcons({
      attrs: { "aria-hidden": "true" },
      icons: iconSet,
    });
  }

  #renderTopbar(state) {
    return `
      <header class="topbar">
        <div class="brand">
          <h1 class="brand__title">한 번에 포장하기</h1>
          <p class="brand__subtitle">${state.level.title}</p>
        </div>
        <section class="hud" aria-label="진행 상태">
          ${this.#hudPill("레벨", `${state.currentLevelNumber}/${state.totalLevels}`)}
          ${this.#hudPill("점수", String(state.score))}
          ${this.#hudPill("안정도", `${state.stability}%`)}
          ${this.#hudPill("연속", `x${state.combo}`)}
        </section>
      </header>
    `;
  }

  #hudPill(label, value) {
    return `
      <div class="hud__pill">
        <span class="hud__label">${label}</span>
        <span class="hud__value">${value}</span>
      </div>
    `;
  }

  #renderBoard(state) {
    return `
      <section class="board ${state.lastAction.type === "error" ? "shake" : ""}" aria-label="게임 보드">
        ${this.#renderFlowMap(state)}
        ${this.#renderSource(state)}
        ${this.#renderGate(state)}
        ${this.#renderResult(state)}
      </section>
    `;
  }

  #renderFlowMap(state) {
    const activeClass = state.placedIds.length > 0 ? "flow-path--active" : "";
    const resultClass = state.resultIds.length > 0 ? "flow-path--active" : "";

    return `
      <svg class="flow-map" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">
        <path class="flow-path flow-path--loose" d="M110 145 C210 54 285 92 376 164" />
        <path class="flow-path flow-path--loose" d="M118 270 C230 280 268 228 372 258" />
        <path class="flow-path flow-path--loose" d="M112 392 C214 476 294 418 374 346" />
        <path class="flow-path ${activeClass}" d="M145 270 C268 270 338 270 430 270" />
        <path class="flow-path ${resultClass}" d="M570 270 C660 270 730 270 852 270" />
      </svg>
    `;
  }

  #renderSource(state) {
    return `
      <section class="board-section">
        <div class="section-head">
          <span class="section-kicker">주문서</span>
          <h2 class="section-title">원본 주문서</h2>
        </div>
        <div class="source-pad">
          <div class="source-orb" aria-label="원본 주문서">${state.level.sourceGlyph}</div>
          <div class="source-status"><i data-lucide="zap"></i><span>주문서 보관</span></div>
          <div class="branch-grid">
            ${state.level.branchLabels.map((label) => this.#renderBranch(label)).join("")}
          </div>
        </div>
      </section>
    `;
  }

  #renderBranch(label) {
    return `<button class="branch-drop" type="button" data-branch-drop="true">${label}</button>`;
  }

  #renderGate(state) {
    const allTiles = [
      ...state.level.requiredTiles,
      ...state.level.distractorTiles,
    ];
    const slotCount = state.level.requiredTiles.length;

    return `
      <section class="board-section">
        <div class="section-head">
          <span class="section-kicker">포장대</span>
          <h2 class="section-title">포장대</h2>
        </div>
        <div class="gate-pad">
          <div class="gate-core">
            <div class="gate-ring ${state.isReady ? "is-ready" : ""}" data-gate-drop="true">
              <span class="gate-icon">◎</span>
            </div>
            <div class="slot-grid">
              ${Array.from({ length: slotCount }, (_, index) => this.#renderSlot(index, state)).join("")}
            </div>
          </div>
          <div class="tile-rack" aria-label="흩어진 라벨">
            ${allTiles.map((tile) => this.#renderTile(tile, state.placedIds.includes(tile.id))).join("")}
          </div>
        </div>
      </section>
    `;
  }

  #renderSlot(index, state) {
    const tileId = state.placedIds[index];
    const tile = state.level.requiredTiles.find((item) => item.id === tileId);

    return `
      <div class="slot ${tile ? "is-filled" : ""}" data-gate-drop="true">
        ${tile ? `${tile.glyph} ${tile.label}` : `자리 ${index + 1}`}
      </div>
    `;
  }

  #renderTile(tile, isPlaced) {
    return `
      <button
        class="tile tile--${tile.tone} ${isPlaced ? "is-placed" : ""}"
        type="button"
        draggable="${isPlaced ? "false" : "true"}"
        data-tile-id="${tile.id}"
        ${isPlaced ? "disabled" : ""}
      >
        <span>${tile.glyph}</span>
        <span>${tile.label}</span>
      </button>
    `;
  }

  #renderResult(state) {
    return `
      <section class="board-section">
        <div class="section-head">
          <span class="section-kicker">출고 상자</span>
          <h2 class="section-title">출고 상자</h2>
        </div>
        <div class="result-pad">
          <div class="result-card">
            <div class="result-core ${state.isCleared ? "is-complete" : ""}" aria-label="출고 준비된 상자">
              ${state.level.sourceGlyph}
            </div>
            <div class="result-badges">
              ${state.level.requiredTiles.map((tile) => this.#renderBadge(tile, state.resultIds.includes(tile.id))).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  #renderBadge(tile, isLit) {
    return `
      <span class="badge ${isLit ? "is-lit" : ""}">
        ${isLit ? '<i data-lucide="check"></i>' : '<i data-lucide="x"></i>'}
        ${tile.label}
      </span>
    `;
  }

  #renderGoalStrip(state) {
    const canGoNext = state.isCleared && !state.isLastLevel;
    const completeAll = state.isCleared && state.isLastLevel;

    return `
      <section class="goal-strip">
        <div>
          <div class="feedback feedback--${state.lastAction.type}" role="status" aria-live="polite">
            ${state.lastAction.type === "success" ? '<i data-lucide="check"></i>' : ""}
            ${state.lastAction.type === "error" ? '<i data-lucide="x"></i>' : ""}
            ${state.lastAction.type === "neutral" ? '<i data-lucide="zap"></i>' : ""}
            <span>${state.lastAction.message}</span>
          </div>
          <div class="progress-track" aria-label="포장 진행률">
            <div class="progress-fill progress-fill--${state.progress}"></div>
          </div>
        </div>
        <div class="actions">
          <button class="action action--ghost" type="button" data-action="reset">
            <i data-lucide="rotate-ccw"></i>
            다시
          </button>
          <button class="action" type="button" data-action="run" ${state.isReady ? "" : "disabled"}>
            <i data-lucide="play"></i>
            출고
          </button>
          <button class="action" type="button" data-action="next" ${canGoNext ? "" : "disabled"}>
            <i data-lucide="${completeAll ? "trophy" : "arrow-right"}"></i>
            ${completeAll ? "완료" : "다음"}
          </button>
        </div>
      </section>
    `;
  }

  #handleClick(event) {
    const target = event.target.closest(
      "[data-tile-id], [data-action], [data-branch-drop]",
    );

    if (!target) {
      return;
    }

    if (target.dataset.tileId) {
      this.#callbacks.placeTile(target.dataset.tileId);
      return;
    }

    if (target.dataset.branchDrop) {
      this.#callbacks.misrouteTile();
      return;
    }

    if (target.dataset.action === "run") {
      this.#callbacks.runGate();
      return;
    }

    if (target.dataset.action === "reset") {
      this.#callbacks.resetLevel();
      return;
    }

    if (target.dataset.action === "next") {
      this.#callbacks.nextLevel();
    }
  }

  #handleDragStart(event) {
    const tile = event.target.closest("[data-tile-id]");

    if (!tile) {
      return;
    }

    this.#draggedTileId = tile.dataset.tileId;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", this.#draggedTileId);
  }

  #handleDragOver(event) {
    const dropTarget = event.target.closest(
      "[data-gate-drop], [data-branch-drop]",
    );

    if (!dropTarget) {
      return;
    }

    event.preventDefault();
    dropTarget.classList.add("is-hot");
  }

  #handleDragLeave(event) {
    event.target
      .closest("[data-gate-drop], [data-branch-drop]")
      ?.classList.remove("is-hot");
  }

  #handleDrop(event) {
    const dropTarget = event.target.closest(
      "[data-gate-drop], [data-branch-drop]",
    );

    if (!dropTarget) {
      return;
    }

    event.preventDefault();
    dropTarget.classList.remove("is-hot");

    const tileId =
      event.dataTransfer.getData("text/plain") || this.#draggedTileId;
    this.#draggedTileId = null;

    if (!tileId) {
      return;
    }

    if (dropTarget.dataset.branchDrop) {
      this.#callbacks.misrouteTile(tileId);
      return;
    }

    this.#callbacks.placeTile(tileId);
  }
}
