// A hand made of 21 points, numbered the way MediaPipe numbers them.

export const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export const THUMB_TIP = 4;
export const INDEX_TIP = 8;

// Position of each point relative to the index fingertip, in camera pixels.
// z runs from 0 (far) to 1 (close to the camera).
const OPEN = [
  [34, 212, 0.25], [4, 184, 0.35], [-26, 150, 0.45], [-45, 110, 0.55], [-52, 68, 0.65],
  [8, 98, 0.5], [11, 57, 0.66], [7, 27, 0.8], [0, 0, 0.92],
  [36, 92, 0.48], [42, 47, 0.58], [44, 17, 0.62], [45, -9, 0.62],
  [62, 98, 0.42], [73, 57, 0.48], [78, 29, 0.5], [81, 5, 0.5],
  [84, 112, 0.34], [100, 81, 0.38], [109, 59, 0.38], [116, 39, 0.38],
];
const PINCHED = [
  [34, 212, 0.25], [2, 176, 0.36], [-24, 134, 0.48], [-29, 78, 0.66], [-9, 9, 0.9],
  [8, 98, 0.5], [19, 54, 0.72], [16, 22, 0.86], [0, 0, 0.92],
  [36, 92, 0.48], [46, 45, 0.56], [51, 14, 0.58], [54, -13, 0.56],
  [62, 98, 0.42], [76, 56, 0.46], [83, 27, 0.47], [88, 2, 0.46],
  [84, 112, 0.34], [103, 80, 0.36], [114, 57, 0.36], [123, 36, 0.35],
];

/**
 * Pose the hand with its index finger at `tip`. `pinch` runs from 0 to 1.
 * `lag` is how far the wrist trails behind, which bends the hand as it moves.
 */
export function poseHand(tip, pinch, lag = { x: 0, y: 0 }, time = 0) {
  return OPEN.map((open, i) => {
    const closed = PINCHED[i];
    const mix = (axis) => open[axis] + (closed[axis] - open[axis]) * pinch;
    const follow = Math.min(1, mix(1) / 212);
    const breath = i === INDEX_TIP ? 0 : Math.sin(time * 1.6 + i * 0.7) * 0.9 * (1 - pinch);
    return {
      x: tip.x + mix(0) + lag.x * Math.max(0, follow) + breath,
      y: tip.y + mix(1) + lag.y * Math.max(0, follow) + breath * 0.6,
      z: mix(2),
    };
  });
}

export function palmLength(points) {
  return Math.hypot(points[0].x - points[9].x, points[0].y - points[9].y);
}

// Finger thickness at each point, for a palm 121 pixels long.
const RADIUS = [24, 21, 15.5, 13, 9.5, 13, 11.5, 10.5, 8.5, 13, 11.5, 10.5, 8.5, 12.5, 11, 10, 8, 11.5, 9.5, 8.5, 7];
const FINGERS = [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const KNUCKLES = [5, 9, 13, 17];

/**
 * Points on the surface of the hand, laid out in rings like the slices of a 3D scan.
 * They are stored relative to the 21 landmarks, so they follow any hand.
 */
export function makeCloud(random = Math.random) {
  const cloud = [];
  for (const finger of FINGERS) {
    for (let j = 1; j < finger.length; j++) {
      const a = finger[j - 1];
      const b = finger[j];
      const length = Math.hypot(OPEN[a][0] - OPEN[b][0], OPEN[a][1] - OPEN[b][1]);
      const rings = Math.max(2, Math.round(length / 3.4));
      const isTip = j === finger.length - 1;
      for (let ring = 0; ring < rings + (isTip ? 3 : 0); ring++) {
        const along = ring / rings;
        // Rings past the end get smaller, which rounds off the fingertip.
        const past = Math.max(0, ring - rings + 1) / 3.2;
        const radius = (RADIUS[a] + (RADIUS[b] - RADIUS[a]) * Math.min(1, along)) * Math.sqrt(1 - past * past);
        const count = Math.round(5 + radius * 0.75);
        for (let i = 0; i <= count; i++) {
          const angle = (i / count) * Math.PI;
          cloud.push({
            a, b, along, radius,
            side: Math.cos(angle),
            front: Math.sin(angle),
            seed: random(),
          });
        }
      }
    }
  }
  for (let row = -9; row <= 30; row++) {
    for (let column = 0; column <= 26; column++) {
      const across = column / 26;
      cloud.push({ palm: true, along: row / 30, across, front: Math.sin(across * Math.PI), seed: random() });
    }
  }
  return cloud;
}

/** Work out where one cloud point is. Writes to `out` to avoid garbage in the draw loop. */
export function placePoint(point, hand, scale, out) {
  if (point.palm) return placePalmPoint(point, hand, scale, out);
  const A = hand[point.a];
  const B = hand[point.b];
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const length = Math.hypot(dx, dy) || 1;
  const radius = point.radius * scale;
  const offset = radius * point.side;
  // Bulge each ring towards the fingertip, so it looks round.
  const along = point.along + (point.front * radius * 0.3) / Math.max(length, 12);
  out.x = A.x + dx * along - (dy / length) * offset;
  out.y = A.y + dy * along + (dx / length) * offset;
  out.z = A.z + (B.z - A.z) * point.along + point.front * 0.24 - 0.08;
}

function placePalmPoint({ along, across, front }, hand, scale, out) {
  const place = across * 3;
  const i = Math.min(2, Math.floor(place));
  const L = hand[KNUCKLES[i]];
  const R = hand[KNUCKLES[i + 1]];
  const knuckleX = L.x + (R.x - L.x) * (place - i);
  const knuckleY = L.y + (R.y - L.y) * (place - i);
  const first = hand[5];
  const last = hand[17];
  const span = Math.hypot(last.x - first.x, last.y - first.y) || 1;
  const sideX = (last.x - first.x) / span;
  const sideY = (last.y - first.y) / span;
  const middle = across - 0.5;
  const wrist = hand[0];
  // Below the wrist the arm keeps its width.
  const t = Math.max(0, along);
  const arm = along - t;
  const wristX = wrist.x + sideX * middle * 58 * scale;
  const wristY = wrist.y + sideY * middle * 58 * scale;
  const edge = middle * 22 * scale * t;
  out.x = wristX + (knuckleX - wristX) * t + sideX * edge + (hand[9].x - wrist.x) * arm;
  out.y = wristY + (knuckleY - wristY) * t + sideY * edge + (hand[9].y - wrist.y) * arm - front * 5 * scale;
  out.z = wrist.z + (hand[9].z - wrist.z) * t + front * 0.2 - 0.12;
}
