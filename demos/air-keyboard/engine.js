// Keyboard layout and pinch typing. The same logic as keyboard.py, for the browser.
// Change both together.

export const CAM = { width: 640, height: 480 };

export const KEYS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "<--"],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "Enter"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", " "],
];
export const KEY_SIZE = 40;
export const KEY_GAP = 3;

const STEP = KEY_SIZE + KEY_GAP;
export const KEYBOARD = {
  width: STEP * Math.max(...KEYS.map((row) => row.length)) + KEY_GAP,
  height: STEP * KEYS.length + KEY_GAP,
  y: 250,
};
KEYBOARD.x = Math.floor((CAM.width - KEYBOARD.width) / 2);

export const PINCH_RATIO = 0.25;
export const RELEASE_FACTOR = 1.3;
export const KEY_DELAY = 0.5;

export const KEY_RECTS = KEYS.flatMap((row, rowIndex) => {
  const rowWidth = STEP * row.length + KEY_GAP;
  const x = KEYBOARD.x + Math.floor((KEYBOARD.width - rowWidth) / 2);
  const y = KEYBOARD.y + rowIndex * STEP;
  return row.map((key, column) => ({ key, x: x + column * STEP, y, row: rowIndex }));
});

export function keyAt(x, y) {
  const hit = KEY_RECTS.find(
    (k) => x >= k.x && x <= k.x + KEY_SIZE && y >= k.y && y <= k.y + KEY_SIZE
  );
  return hit ? hit.key : null;
}

export function keyCenter(key) {
  const rect = KEY_RECTS.find((k) => k.key === key);
  return rect && { x: rect.x + KEY_SIZE / 2, y: rect.y + KEY_SIZE / 2 };
}

export function applyKey(text, key) {
  if (key === "<--") return text.slice(0, -1);
  return text + (key === "Enter" ? "\n" : key);
}

/** Turns finger positions into key presses. One pinch types one key. */
export class PinchTyper {
  constructor(ratio = PINCH_RATIO, delay = KEY_DELAY) {
    this.ratio = ratio;
    this.delay = delay;
    this.lastPress = -Infinity;
    this.release();
  }

  release() {
    this.pinching = false;
    this.waitingKey = null;
  }

  /** `now` is in seconds. Returns the key under the finger, the gap and the pressed key. */
  update(indexTip, thumbTip, palmLength, now) {
    const key = keyAt(indexTip.x, indexTip.y);
    const gap =
      Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y) / Math.max(palmLength, 1);

    if (this.pinching) {
      if (gap > this.ratio * RELEASE_FACTOR) this.release();
    } else if (gap < this.ratio) {
      this.pinching = true;
      this.waitingKey = key;
    }

    const ready = now - this.lastPress >= this.delay;
    if (key === null || key !== this.waitingKey || !ready) return { key, gap, pressed: null };

    this.lastPress = now;
    if (key !== "<--") this.waitingKey = null; // holding backspace keeps deleting
    return { key, gap, pressed: key };
  }
}
