// A rolling chart of the gap between the fingers, with a mark at every key press.
import { heat } from "./heat.js";

const SECONDS = 7;
const TOP = 0.9; // gap at the top edge, as a share of the palm
const SHORT = { "<--": "Del", Enter: "Enter", " ": "Space" };

export class Trace {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.samples = [];
    this.presses = [];
  }

  add(time, gap, pressed) {
    this.samples.push({ time, gap });
    if (pressed) this.presses.push({ time, key: SHORT[pressed] ?? pressed });
    while (this.samples.length && time - this.samples[0].time > SECONDS + 0.5) this.samples.shift();
    while (this.presses.length && time - this.presses[0].time > SECONDS) this.presses.shift();
  }

  draw(now, ratio) {
    const { canvas, ctx } = this;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * density) || canvas.height !== Math.round(height * density)) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const base = height - 20;
    const xOf = (time) => width - ((now - time) / SECONDS) * width;
    const yOf = (gap) => base - (Math.min(gap, TOP) / TOP) * (base - 4);
    const colors = ctx.createLinearGradient(0, 4, 0, base);
    colors.addColorStop(0, heat(0.36));
    colors.addColorStop(0.55, heat(0.55));
    colors.addColorStop(1, heat(0.92));

    // Split where the hand was lost, so gaps in tracking show as gaps in the line.
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.strokeStyle = colors;
    ctx.beginPath();
    let last = null;
    for (const { time, gap } of this.samples) {
      if (gap === null) last = null;
      else {
        if (last === null) ctx.moveTo(xOf(time), yOf(gap));
        else ctx.lineTo(xOf(time), yOf(gap));
        last = gap;
      }
    }
    ctx.stroke();

    const limit = yOf(ratio);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 238, 214, 0.65)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, limit);
    ctx.lineTo(width, limit);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = "500 13px Saira, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (const { time, key } of this.presses) {
      const x = xOf(time);
      ctx.globalAlpha = Math.min(1, Math.max(0, x / 24));
      ctx.fillStyle = "#ffeed6";
      ctx.fillText(key, x, height - 4);
    }
    ctx.globalAlpha = 1;
  }
}
