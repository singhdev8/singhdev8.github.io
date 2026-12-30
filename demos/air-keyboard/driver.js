// Moves the simulated hand. It taps a queue of targets, or follows the pointer.
import { poseHand } from "./hand.js";

const CLOSE_TIME = 0.1; // seconds to open or close the fingers
const GIVE_UP = 1.5; // let go if a pinch hasn't typed anything by then

export class HandDriver {
  constructor(x, y) {
    this.tip = { x, y };
    this.speed = { x: 0, y: 0 };
    this.wrist = { x, y };
    this.hover = { x, y };
    this.pinch = 0;
    this.clear();
  }

  clear() {
    this.queue = [];
    this.phase = "move";
    this.phaseTime = 0;
  }

  /** Queue a tap. Set `held` to keep the fingers closed until it is set to false. */
  tap(x, y, { held = false, hasKey = true } = {}) {
    const tap = { x, y, held, done: !hasKey };
    this.queue.push(tap);
    return tap;
  }

  /** Call this when the typer reports a press. */
  pressed() {
    if (this.queue[0] && this.phase === "close") this.queue[0].done = true;
  }

  setPhase(phase) {
    this.phase = phase;
    this.phaseTime = 0;
  }

  step(dt, time, { stiffness = 17, still = false } = {}) {
    const tap = this.queue[0];
    const target = tap ?? this.hover;
    this.follow(target, dt, stiffness);
    this.phaseTime += dt;

    if (!tap) this.setPhase("move");
    else if (this.phase === "move") {
      if (Math.hypot(target.x - this.tip.x, target.y - this.tip.y) < 4) this.setPhase("close");
    } else if (this.phase === "close") {
      const finished = tap.done ? this.phaseTime > CLOSE_TIME * 1.4 : this.phaseTime > GIVE_UP;
      if (finished && !tap.held) this.setPhase("open");
    } else if (this.pinch < 0.1) {
      this.hover = { x: tap.x, y: tap.y };
      this.queue.shift();
      this.setPhase("move");
    }

    const goal = this.phase === "close" ? 1 : 0;
    const change = dt / CLOSE_TIME;
    this.pinch += Math.max(-change, Math.min(change, goal - this.pinch));

    const eased = this.pinch * this.pinch * (3 - 2 * this.pinch);
    const lag = still
      ? { x: 0, y: 0 }
      : { x: (this.wrist.x - this.tip.x) * 0.8, y: (this.wrist.y - this.tip.y) * 0.35 };
    return poseHand(this.tip, eased, lag, still ? 0 : time);
  }

  // A critically damped spring: quick, with no overshoot.
  follow(target, dt, stiffness) {
    const steps = Math.max(1, Math.ceil(dt / 0.004));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      for (const axis of ["x", "y"]) {
        const pull = stiffness * stiffness * (target[axis] - this.tip[axis]);
        this.speed[axis] += (pull - 2 * stiffness * this.speed[axis]) * h;
        this.tip[axis] += this.speed[axis] * h;
      }
    }
    const catchUp = 1 - Math.exp(-dt * 9);
    this.wrist.x += (this.tip.x - this.wrist.x) * catchUp;
    this.wrist.y += (this.tip.y - this.wrist.y) * catchUp;
  }
}
