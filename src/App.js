import { GameEngine } from "./game/GameEngine.js";
import { levels } from "./game/levels.js";
import { FlowAnimator } from "./ui/FlowAnimator.js";
import { GameView } from "./ui/GameView.js";

export class App {
  #engine;
  #view;
  #animator;

  constructor({ root }) {
    // @MX:NOTE UI copy avoids code syntax while the engine keeps the source token immutable.
    this.#engine = new GameEngine({ levels });
    this.#animator = new FlowAnimator();
    this.#view = new GameView({
      callbacks: {
        misrouteTile: () => this.#update(this.#engine.misrouteTile()),
        nextLevel: () => this.#update(this.#engine.nextLevel()),
        placeTile: (tileId) => this.#update(this.#engine.placeTile(tileId)),
        resetLevel: () => this.#update(this.#engine.resetLevel()),
        runGate: () => this.#runGate(),
      },
      root,
    });
  }

  async init() {
    await this.#view.init();
    this.#update(this.#engine.state);
  }

  #update(state, options) {
    this.#view.render(state, options);
  }

  async #runGate() {
    const state = this.#engine.runGate();
    this.#update(state, { isRunning: state.isCleared });

    if (state.isCleared) {
      await this.#animator.playRun();
      this.#update(this.#engine.state);
    }
  }
}
