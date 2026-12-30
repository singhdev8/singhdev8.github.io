import { Camera, explain } from "./camera.js";
import { HandDriver } from "./driver.js";
import { applyKey, CAM, keyAt, keyCenter, KEY_RECTS, PinchTyper } from "./engine.js";
import { INDEX_TIP, palmLength, THUMB_TIP } from "./hand.js";
import { Stage } from "./stage.js";
import { Trace } from "./trace.js";

const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const DEMO_LINES = [
  ["hello, thin air", "Enter"],
  ["no keys, no tpy", "<--", "<--", "ype", "<--", "<--", "<--", "ouch", "Enter"],
  ["just a pinch", "Enter"],
];
const VIEW_SHIFT = 84; // how far the view moves down for the simulated hand
const HISTORY = 400; // characters of text to keep
const NAMES = { "<--": "Delete", Enter: "Enter", " ": "Space" };
const KEYS_BY_NAME = { Backspace: "<--", Enter: "Enter", " ": " " };
const known = new Set(KEY_RECTS.map(({ key }) => key));

const stage = new Stage($("stage"));
const trace = new Trace($("trace"));
const typer = new PinchTyper();
const camera = new Camera();
const driver = new HandDriver(CAM.width / 2, 330);

let mode = "demo"; // "demo", "pointer" or "camera"
let paused = calm;
let scriptLine = 0;
let demoRest = 0.6;
let userTyping = false; // someone gave the demo hand their own text
let text = "";
let presses = [];
let cameraHand = null;
let heldTap = null;
let clock = 0;

/* Typing */

function showText() {
  const lines = text.split("\n");
  const shown = lines.slice(-2);
  const output = $("typed");
  // Add only what changed, so each new letter glows once.
  const old = output.dataset.text ?? "";
  const next = shown.join("\n");
  let same = 0;
  while (same < old.length && old[same] === next[same]) same++;
  while (output.childNodes.length > same) output.lastChild.remove();
  for (const letter of next.slice(same)) {
    const span = document.createElement(letter === "\n" ? "br" : "span");
    if (letter !== "\n") span.textContent = letter;
    output.append(span);
  }
  output.dataset.text = next;
  // Long lines get narrower letters before they wrap.
  const longest = Math.max(...shown.map((line) => line.length));
  output.style.fontStretch = `${Math.max(60, Math.min(125, 160 - longest * 3.2))}%`;
  $("placeholder").hidden = text !== "";
}

function handlePress(key, tip) {
  text = applyKey(text, key).slice(-HISTORY);
  showText();
  presses.push(clock);
  driver.pressed();
  stage.press(key, tip.x, tip.y, calm);
  if ($("sound").checked) click(key);
  if (mode !== "demo") $("spoken").textContent = NAMES[key] ?? key;
}

let audio;
function click(key) {
  audio ??= new AudioContext();
  const start = audio.currentTime;
  const row = KEY_RECTS.find((k) => k.key === key).row;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(980 - row * 130, start);
  tone.frequency.exponentialRampToValueAtTime(180, start + 0.06);
  volume.gain.setValueAtTime(0.16, start);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
  tone.connect(volume).connect(audio.destination);
  tone.start(start);
  tone.stop(start + 0.1);
}

function tapKey(key) {
  const { x, y } = keyCenter(key);
  driver.tap(x + (Math.random() - 0.5) * 12, y + (Math.random() - 0.5) * 12);
}

function tapAll(parts) {
  for (const part of parts) {
    if (known.has(part)) tapKey(part);
    else for (const letter of part) tapKey(letter);
  }
}

/* Input */

function updateDemo(dt) {
  if (driver.queue.length || userTyping) return;
  demoRest -= dt;
  if (demoRest > 0) return;
  tapAll(DEMO_LINES[scriptLine]);
  scriptLine = (scriptLine + 1) % DEMO_LINES.length;
  demoRest = 1.4;
}

function setNotice(message, canRetry = false) {
  $("notice").hidden = !message;
  $("notice-text").textContent = message;
  $("retry").hidden = !canRetry;
}

async function setMode(next) {
  mode = next;
  document.querySelector(`input[name="mode"][value="${next}"]`).checked = true;
  document.body.dataset.mode = next;
  driver.clear();
  typer.release();
  heldTap = null;
  cameraHand = null;
  userTyping = false;
  demoRest = 0.4;
  setNotice("");
  stage.setShift(next === "camera" ? 0 : VIEW_SHIFT);
  $("tracking").textContent = next === "camera" ? "Not started" : "Simulated";
  camera.stop();
  showPause();
  if (next !== "camera") return;

  updateTyper(null); // clear the simulated hand's readings
  try {
    await camera.start({
      onStatus: (message) => mode === "camera" && setNotice(message),
      onHand: (hand, milliseconds) => {
        cameraHand = hand;
        $("tracking").textContent = hand ? `${Math.round(milliseconds)} ms` : "No hand";
        updateTyper(hand);
      },
    });
  } catch (error) {
    if (mode !== "camera") return;
    camera.stop();
    setNotice(explain(error), true);
  }
}

function showPause() {
  $("pause").textContent = paused ? "Play" : "Pause";
}

const canvas = $("stage");
canvas.addEventListener("pointermove", (event) => {
  if (mode !== "pointer") return;
  const spot = stage.locate(event);
  driver.hover = spot;
  if (heldTap) Object.assign(heldTap, spot);
});
canvas.addEventListener("pointerdown", (event) => {
  if (mode === "camera" || event.button !== 0) return;
  if (mode === "demo") setMode("pointer");
  canvas.setPointerCapture(event.pointerId);
  const spot = stage.locate(event);
  driver.hover = spot;
  if (heldTap) heldTap.held = false;
  heldTap = driver.tap(spot.x, spot.y, { held: true, hasKey: keyAt(spot.x, spot.y) !== null });
});
for (const name of ["pointerup", "pointercancel"]) {
  canvas.addEventListener(name, () => {
    if (heldTap) heldTap.held = false;
    heldTap = null;
  });
}

// Real key presses are typed by the simulated hand.
document.addEventListener("keydown", (event) => {
  if (mode === "camera" || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target !== document.body && event.target !== canvas) return;
  const key = KEYS_BY_NAME[event.key] ?? event.key.toLowerCase();
  if (!known.has(key) || driver.queue.length > 30) return;
  event.preventDefault();
  if (mode === "demo") setMode("pointer");
  tapKey(key);
});

for (const input of document.querySelectorAll('input[name="mode"]')) {
  input.addEventListener("change", () => setMode(input.value));
}
$("retry").addEventListener("click", () => setMode("camera"));
$("pause").addEventListener("click", () => {
  paused = !paused;
  showPause();
});
$("clear").addEventListener("click", () => {
  text = "";
  showText();
});
$("phrase-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const letters = [...$("phrase").value.toLowerCase()].filter((letter) => known.has(letter));
  $("phrase-help").textContent = letters.length
    ? ""
    : "This keyboard has a to z, 0 to 9, comma, full stop and space.";
  if (!letters.length) return;
  setMode("demo");
  userTyping = true;
  paused = false;
  showPause();
  if (text && !text.endsWith("\n")) tapKey("Enter");
  letters.forEach(tapKey);
});

function bindSlider(id, show, apply) {
  const update = () => {
    const value = Number($(id).value);
    $(`${id}-value`).textContent = show(value);
    apply(value);
  };
  $(id).addEventListener("input", update);
  update();
}
bindSlider("ratio", (v) => `${v}% of palm`, (v) => (typer.ratio = v / 100));
bindSlider("delay", (v) => `${v.toFixed(1)} s`, (v) => (typer.delay = v));

/* Drawing */

let reading = { key: null, gap: 0 };

function updateTyper(hand) {
  if (!hand) {
    typer.release();
    reading = { key: null, gap: null };
    trace.add(clock, null);
    return;
  }
  reading = typer.update(hand[INDEX_TIP], hand[THUMB_TIP], palmLength(hand), clock);
  trace.add(clock, reading.gap, reading.pressed);
  if (reading.pressed) handlePress(reading.pressed, hand[INDEX_TIP]);
}

function showReadings(frameRate) {
  const { key, gap } = reading;
  $("key").textContent = key === null ? "None" : NAMES[key] ?? key;
  $("gap").textContent = gap === null ? "None" : `${Math.round(gap * 100)}%`;
  presses = presses.filter((time) => clock - time < 10);
  const span = presses.length > 1 ? clock - presses[0] : 0;
  $("speed").textContent = span > 1 ? Math.round((presses.length / span) * 60) : 0;
  $("rate").textContent = Math.round(frameRate);
}

let lastFrame = performance.now();
let lastReadings = 0;
let frameRate = 60;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = (now - lastFrame) / 1000;
  lastFrame = now;
  if (elapsed > 0) frameRate += (1 / elapsed - frameRate) * 0.05;
  const dt = Math.min(0.05, Math.max(0, elapsed));
  const frozen = mode === "demo" && paused;
  if (!frozen) clock += dt;

  let hand = cameraHand;
  if (mode === "camera") {
    camera.track();
  } else {
    if (mode === "demo" && !frozen) updateDemo(dt);
    hand = driver.step(frozen ? 0 : dt, clock, {
      stiffness: mode === "pointer" ? 34 : 17,
      still: calm,
    });
    if (!frozen) updateTyper(hand);
  }

  stage.draw({
    hand,
    palm: hand ? palmLength(hand) : 0,
    gap: reading.gap ?? 1,
    ratio: typer.ratio,
    key: hand ? reading.key : null,
    picture: mode === "camera" && camera.hands ? camera.frame : null,
    showPoints: $("points").checked,
    dt: frozen ? 0 : dt,
  });
  trace.draw(clock, typer.ratio);
  if (now - lastReadings > 120) {
    lastReadings = now;
    showReadings(frameRate);
  }
}

showText();
setMode("demo");
requestAnimationFrame(frame);
