export class FlowAnimator {
  constructor({ duration = 620 } = {}) {
    this.duration = duration;
  }

  async playRun() {
    await new Promise((resolve) => {
      window.setTimeout(resolve, this.duration);
    });
  }
}
