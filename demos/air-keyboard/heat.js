// Graphite to copper to ivory. Dark means open fingers, ivory means a press.
const STEPS = 64;
const STOPS = [[0, 14, 13, 13], [0.3, 74, 38, 26], [0.6, 214, 92, 48], [0.82, 255, 150, 98], [1, 255, 238, 214]];
const RGB = Array.from({ length: STEPS }, (_, i) => {
  const t = i / (STEPS - 1);
  const k = Math.max(1, STOPS.findIndex((s) => s[0] >= t));
  const [a, b] = [STOPS[k - 1], STOPS[k]], f = (t - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((c) => Math.round(a[c] + (b[c] - a[c]) * f));
});

export const LEVELS = STEPS;
export const levelOf = (t) => Math.min(STEPS - 1, Math.max(0, Math.round(t * (STEPS - 1))));
export const SOLID = RGB.map((c) => `rgb(${c.join()})`);
export const heat = (t, alpha = 1) => `rgba(${RGB[levelOf(t)].join()},${alpha})`;
