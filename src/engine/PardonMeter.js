/* House 17: deterministic, bounded spectator rules. Caller supplies elapsed game time. */
"use strict";

class PardonMeter {
  constructor({ value = 100, revealSeconds = 210 } = {}) {
    this.value = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 100;
    this.revealSeconds = Number.isFinite(revealSeconds) ? Math.max(0, revealSeconds) : 210;
    this.elapsed = 0;
    this.camping = 0;
    this.visible = false;
    this.strikes = new Map();
    this.wrong = 0;
    this.rewarded = new Set();
    this.clickPenaltyAfter = 0;
    this.last = null;
  }

  adjust(action, delta) {
    const before = this.value;
    this.value = Math.min(100, Math.max(0, before + delta));
    this.last = { action, delta: this.value - before };
  }

  reveal(reason) {
    if (this.visible) return null;
    this.visible = true;
    return { reason, voiceLine: "I have been watching. Now you can watch back." };
  }

  advance(seconds, { camping = false } = {}) {
    const dt = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    this.elapsed += dt;
    if (!camping) this.camping = 0;
    else {
      this.camping += dt;
      const periods = Math.floor(this.camping / 15);
      if (periods) { this.camping %= 15; this.adjust("camping", -5 * periods); }
    }
    return { ...this.snapshot(), revealed: this.elapsed >= this.revealSeconds ? this.reveal("observation") : null, visible: this.visible };
  }

  // Used when the story arms a real trap; not called for an ordinary close-up.
  beginTrap() {
    return { revealed: this.reveal("trap"), ...this.snapshot() };
  }

  record(action, { id } = {}) {
    let revealed = null;
    let strikes = this.strikes.get(id) ?? 0;
    const key = action + ":" + id;
    const oneShot = (amount, category = key) => {
      if (typeof id !== "string" || !id || this.rewarded.has(category)) return false;
      this.rewarded.add(category);
      this.adjust(action, amount);
      return true;
    };
    let applied = false;
    switch (action) {
      case "wrongGuess":
        if (typeof id === "string" && id && strikes < 3) {
          this.strikes.set(id, ++strikes);
          this.wrong++;
          this.adjust(action, -20);
          if (this.wrong >= 2) revealed = this.reveal("second-wrong-guess");
          applied = true;
        }
        break;
      case "vandalism": applied = oneShot(-25); break;
      case "spam":
        // This action is a debounced game event, not a count of pointer/tap input.
        if (this.elapsed >= this.clickPenaltyAfter) {
          this.clickPenaltyAfter = this.elapsed + 3;
          this.adjust(action, -15);
          applied = true;
        }
        break;
      case "firstSolve": if (strikes === 0) applied = oneShot(25); break;
      case "survivedChase": applied = oneShot(20); break;
      case "voidLure": applied = oneShot(35); break;
      case "straightenedFrame": applied = oneShot(5, "courtesy:" + id); break;
      case "woundClock": applied = oneShot(10, "courtesy:" + id); break;
      case "closedDoor": applied = oneShot(5, "courtesy:" + id); break;
      case "noddedAtEyes": applied = oneShot(5, "courtesy:" + id); break;
    }
    return { ...this.snapshot(), strikes, warning: strikes > 0 && strikes < 3, guessesLocked: strikes >= 3,
      applied, revealed, feedback: applied ? this.last : null };
  }

  // Call only after a meaningful clue-based retry condition, never on reopen.
  allowEvidenceRetry(id) {
    if ((this.strikes.get(id) ?? 0) < 3) return false;
    // Fresh attempts no longer count as first-try solves.
    this.strikes.set(id, 1);
    return true;
  }

  snapshot() {
    return { value: this.value, visible: this.visible, elapsed: this.elapsed, low: this.value < 25,
      pressure: this.value < 25 ? "high" : "normal" };
  }
}

if (typeof module !== "undefined" && module.exports) module.exports = PardonMeter;
