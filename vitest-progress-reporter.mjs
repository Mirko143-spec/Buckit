import process from "node:process";

export default class ProgressReporter {
  onTestRunStart(specifications) {
    this.total = specifications.length;
    this.completed = 0;
    this.lastPercent = -1;
  }

  onTestModuleEnd() {
    this.completed++;
    this._render();
  }

  onTestRunEnd() {
    process.stderr.write("\r\x1b[K");
  }

  _render() {
    const pct = Math.round((this.completed / this.total) * 100);
    if (pct === this.lastPercent) return;
    this.lastPercent = pct;

    const w = 20;
    const f = Math.round((pct / 100) * w);
    const e = w - f;
    const bar = "\x1b[32m" + "\u2588".repeat(f) + "\x1b[90m" + "\u2591".repeat(e) + "\x1b[0m";
    process.stderr.write(`\r  ${bar}  ${pct}% (${this.completed}/${this.total})`);
  }
}
