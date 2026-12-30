// Draws the keyboard and the hand as a thermal camera would see them.
import { CAM, KEY_RECTS, KEY_SIZE } from "./engine.js";
import { BONES, INDEX_TIP, makeCloud, placePoint, THUMB_TIP } from "./hand.js";
import { heat, levelOf, SOLID } from "./heat.js";

const LABELS = { "<--": "Del", Enter: "Enter", " ": "Space" };
const COOLING = 0.42; // share of heat lost per second
const RIPPLE_SPEED = 340;
const RIPPLE_LIFE = 1.1;
const DOT_GAP = 20;
const COLD = "#080808";
// Point numbers and line widths for the dark shape behind the hand
const BODY = [
  [[0, 1, 2], 38], [[2, 3, 4], 23], [[5, 6, 7, 8], 21], [[9, 10, 11, 12], 21],
  [[13, 14, 15, 16], 20], [[17, 18, 19, 20], 17],
];

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.cloud = makeCloud();
    this.temperature = new Map(KEY_RECTS.map(({ key }) => [key, 0]));
    this.ripples = [];
    this.shade = document.createElement("canvas");
    this.shift = 0;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas;
    const density = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(clientWidth * density));
    this.canvas.height = Math.max(1, Math.round(clientHeight * density));
    // Narrow screens crop the empty sides so the keys stay big enough to touch.
    const width = Math.min(CAM.width, (CAM.height * clientWidth) / Math.max(1, clientHeight));
    this.view = { x: (CAM.width - width) / 2, y: this.shift, width, scale: this.canvas.width / width };
  }

  /** Scroll the view down, so more of the simulated hand is visible. */
  setShift(shift) {
    this.shift = this.view.y = shift;
  }

  /** Convert a pointer event to camera pixels. */
  locate(event) {
    const box = this.canvas.getBoundingClientRect();
    return {
      x: this.view.x + ((event.clientX - box.left) / box.width) * this.view.width,
      y: this.view.y + ((event.clientY - box.top) / box.height) * CAM.height,
    };
  }

  press(key, x, y, calm) {
    this.temperature.set(key, 1);
    if (!calm) this.ripples.push({ x, y, age: 0 });
  }

  draw({ hand, palm, gap, ratio, key, picture, showPoints, dt }) {
    const { ctx, view } = this;
    ctx.setTransform(view.scale, 0, 0, view.scale, -view.x * view.scale, -view.y * view.scale);
    ctx.fillStyle = COLD;
    ctx.fillRect(0, view.y, CAM.width, CAM.height);

    // 0 when the fingers are wide open, 1 when they are closed enough to press
    const closeness = hand ? Math.min(1, Math.max(0, 1 - (gap - ratio) / 0.4)) : 0;

    if (picture) this.drawPicture(picture);
    this.drawDots(dt, Boolean(picture));
    this.drawKeys(dt, key, closeness, Boolean(picture));
    if (hand) {
      this.drawHand(hand, palm / 121, closeness, Boolean(picture));
      if (showPoints) this.drawPoints(hand);
      this.drawPinch(hand, ratio * palm, closeness);
    }
  }

  drawPicture(picture) {
    const { ctx } = this;
    ctx.drawImage(picture, 0, 0);
    // Recolor the video in violet and darken it so the keys stand out.
    ctx.globalCompositeOperation = "color";
    ctx.fillStyle = "#181818";
    ctx.fillRect(0, 0, CAM.width, CAM.height);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(8, 8, 8, 0.6)";
    ctx.fillRect(0, 0, CAM.width, CAM.height);
  }

  drawDots(dt, overVideo) {
    const { ctx } = this;
    for (const ripple of this.ripples) ripple.age += dt;
    this.ripples = this.ripples.filter((ripple) => ripple.age < RIPPLE_LIFE);

    for (let y = DOT_GAP / 2; y < CAM.height + this.shift; y += DOT_GAP) {
      for (let x = DOT_GAP / 2; x < CAM.width; x += DOT_GAP) {
        let lift = 0;
        let dx = 0;
        let dy = 0;
        for (const ripple of this.ripples) {
          const distance = Math.hypot(x - ripple.x, y - ripple.y) || 1;
          const off = Math.abs(distance - ripple.age * RIPPLE_SPEED);
          if (off > 42) continue;
          const power = (1 - off / 42) * (1 - ripple.age / RIPPLE_LIFE);
          lift += power;
          dx += ((x - ripple.x) / distance) * power * 7;
          dy += ((y - ripple.y) / distance) * power * 7;
        }
        if (overVideo && lift === 0) continue;
        const size = 1.1 + Math.min(1, lift) * 2.4;
        ctx.fillStyle = heat(0.3 + Math.min(0.5, lift * 0.6), 0.45 + Math.min(0.5, lift));
        ctx.fillRect(x + dx - size / 2, y + dy - size / 2, size, size);
      }
    }
  }

  drawKeys(dt, activeKey, closeness, overVideo) {
    const { ctx } = this;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const { key, x, y } of KEY_RECTS) {
      let warmth = this.temperature.get(key) * Math.exp(-COOLING * dt);
      if (warmth < 0.004) warmth = 0;
      this.temperature.set(key, warmth);
      const active = key === activeKey;
      const shown = active ? Math.max(warmth, 0.12 + closeness * 0.34) : warmth;

      if (shown > 0.08) {
        const cx = x + KEY_SIZE / 2;
        const cy = y + KEY_SIZE / 2;
        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 62);
        glow.addColorStop(0, heat(0.3 + shown * 0.5, shown * 0.5));
        glow.addColorStop(1, heat(0.3, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 62, cy - 62, 124, 124);
      }

      ctx.beginPath();
      ctx.roundRect(x + 0.5, y + 0.5, KEY_SIZE - 1, KEY_SIZE - 1, 4);
      ctx.fillStyle = heat(0.17 + shown * 0.78, overVideo && shown < 0.1 ? 0.72 : 1);
      ctx.fill();
      ctx.lineWidth = active ? 1.6 : 0.7;
      ctx.strokeStyle = active ? "#ffeed6" : heat(0.36 + shown * 0.5);
      ctx.stroke();

      const label = LABELS[key] ?? key;
      ctx.fillStyle = shown > 0.55 ? "#0b0a0a" : "#ece6df";
      ctx.font = `${label.length > 1 ? "500 12px" : "500 18px"} Saira, sans-serif`;
      ctx.fillText(label, x + KEY_SIZE / 2, y + KEY_SIZE / 2 + 1);
    }
  }

  drawHand(hand, scale, closeness, overVideo) {
    const { ctx } = this;

    // A dark body behind the points hides the keys, so the hand reads as one solid shape.
    const arm = { x: hand[0].x * 1.5 - hand[9].x * 0.5, y: hand[0].y * 1.5 - hand[9].y * 0.5 };
    this.shade.width = this.canvas.width;
    this.shade.height = this.canvas.height;
    const body = this.shade.getContext("2d");
    body.setTransform(ctx.getTransform());
    body.lineJoin = body.lineCap = "round";
    body.strokeStyle = body.fillStyle = "#060606";
    for (const [points, width] of BODY) {
      body.lineWidth = width * scale;
      body.beginPath();
      points.forEach((i, n) => body[n ? "lineTo" : "moveTo"](hand[i].x, hand[i].y));
      body.stroke();
    }
    body.lineWidth = 26 * scale;
    body.beginPath();
    for (const i of [0, 5, 9, 13, 17]) body.lineTo(hand[i].x, hand[i].y);
    body.closePath();
    body.fill();
    body.stroke();
    body.lineWidth = 56 * scale;
    body.beginPath();
    body.moveTo(hand[0].x, hand[0].y);
    body.lineTo(arm.x, arm.y);
    body.stroke();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = overVideo ? 0.3 : 0.86;
    ctx.drawImage(this.shade, 0, 0);
    ctx.restore();

    const index = hand[INDEX_TIP];
    const thumb = hand[THUMB_TIP];
    const hotX = (index.x + thumb.x) / 2;
    const hotY = (index.y + thumb.y) / 2;
    const reach = 2 * (52 * scale) ** 2;
    const spot = { x: 0, y: 0, z: 0 };

    for (const point of this.cloud) {
      placePoint(point, hand, scale, spot);
      const distance = (spot.x - hotX) ** 2 + (spot.y - hotY) ** 2;
      const warmth = closeness * Math.exp(-distance / reach);
      const level = 0.27 + spot.z * 0.36 + warmth * 0.42;
      const size = (0.7 + spot.z * 0.75 + point.seed * 0.25) * Math.max(0.7, Math.min(1.5, scale));
      ctx.fillStyle = SOLID[levelOf(level)];
      ctx.fillRect(spot.x - size / 2, spot.y - size / 2, size, size);
    }
  }

  drawPoints(hand) {
    const { ctx } = this;
    ctx.beginPath();
    for (const [a, b] of BONES) {
      ctx.moveTo(hand[a].x, hand[a].y);
      ctx.lineTo(hand[b].x, hand[b].y);
    }
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(236, 230, 223, 0.75)";
    ctx.stroke();
    ctx.font = "600 10px Saira, sans-serif";
    ctx.textAlign = "left";
    hand.forEach((p, i) => {
      ctx.fillStyle = "#ece6df";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = COLD;
      ctx.strokeText(i, p.x + 5, p.y - 5);
      ctx.fillText(i, p.x + 5, p.y - 5);
    });
  }

  // The ring is the press distance. A key goes down when the thumb gets inside it.
  drawPinch(hand, ringRadius, closeness) {
    const { ctx } = this;
    const index = hand[INDEX_TIP];
    const thumb = hand[THUMB_TIP];
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = closeness >= 1 ? "#ffeed6" : "rgba(236, 230, 223, 0.7)";
    ctx.beginPath();
    ctx.arc(index.x, index.y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = heat(0.45 + closeness * 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(index.x, index.y);
    ctx.lineTo(thumb.x, thumb.y);
    ctx.stroke();
    for (const tip of [index, thumb]) {
      ctx.fillStyle = heat(0.62 + closeness * 0.36);
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
