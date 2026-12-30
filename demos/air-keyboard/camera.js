// Camera input. Runs the same MediaPipe hand model as the Python script, in the browser.
import { CAM } from "./engine.js";

const MODEL_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/";
const MODEL_HASH = "sha384-oHwoZ9HyKv5ark5VOH+XWdbNfmhYtptAOBuV8plz6mAfXvTA6d8fULuYllWouEK2";

const SLOW = 90; // average milliseconds per frame that count as too slow
const SAMPLE = 15; // frames to time before deciding

let scriptPromise;

function loadScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = MODEL_URL + "hands.js";
    script.integrity = MODEL_HASH;
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => {
      scriptPromise = undefined;
      script.remove();
      reject(new Error("model"));
    };
    document.head.append(script);
  });
  return scriptPromise;
}

const MESSAGES = {
  NotAllowedError: "Camera access is blocked. Allow it in your browser's site settings, then try again.",
  NotFoundError: "No camera found. Connect one, then try again.",
  NotReadableError: "Another app is using the camera. Close it, then try again.",
  model: "The hand model didn't load. Check your connection, then try again.",
  insecure: "Browsers only share the camera with secure pages. Open this page over https or on localhost.",
};

export function explain(error) {
  return MESSAGES[error.name] ?? MESSAGES[error.message] ??
    "The camera didn't start. Reload the page, then try again.";
}

export class Camera {
  constructor() {
    // Mirrored and cropped to 640 by 480, the picture the model sees.
    this.frame = document.createElement("canvas");
    this.frame.width = CAM.width;
    this.frame.height = CAM.height;
    this.video = document.createElement("video");
    this.video.muted = true;
    this.video.playsInline = true;
    this.running = false;
    this.busy = false;
    this.timings = [];
    this.lite = false;
  }

  /** `onStatus` gets progress text. `onHand` gets 21 points or null after every frame. */
  async start({ onStatus, onHand }) {
    this.running = true;
    this.onHand = onHand;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("insecure");

    onStatus("Waiting for your camera. Choose Allow if the browser asks.");
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: CAM.width, height: CAM.height, facingMode: "user" },
      audio: false,
    });
    if (!this.running) return stream.getTracks().forEach((track) => track.stop());
    this.stream = stream;
    this.video.srcObject = stream;
    await this.video.play();

    if (!this.hands) {
      onStatus("Loading the hand model. The first time is about 12 MB.");
      await loadScript();
      const hands = new window.Hands({ locateFile: (file) => MODEL_URL + file });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5,
      });
      hands.onResults((results) => this.handleResults(results));
      try {
        await hands.initialize();
      } catch {
        throw new Error("model");
      }
      this.hands = hands;
    }
    if (this.running) onStatus("");
  }

  stop() {
    this.running = false;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.video.srcObject = null;
  }

  /** Look for a hand in the newest frame, unless the last one is still being processed. */
  async track() {
    const { video, frame } = this;
    if (!this.running || !this.hands || this.busy || video.readyState < 2) return;
    if (video.currentTime === this.lastFrame) return;
    this.lastFrame = video.currentTime;
    this.busy = true;

    const zoom = Math.max(CAM.width / video.videoWidth, CAM.height / video.videoHeight);
    const width = video.videoWidth * zoom;
    const height = video.videoHeight * zoom;
    const ctx = frame.getContext("2d");
    ctx.setTransform(-1, 0, 0, 1, CAM.width, 0);
    ctx.drawImage(video, (CAM.width - width) / 2, (CAM.height - height) / 2, width, height);

    this.sentAt = performance.now();
    try {
      await this.hands.send({ image: frame });
    } finally {
      this.busy = false;
    }
  }

  /** Change to MediaPipe's smaller model if this device can't keep up. */
  checkSpeed(milliseconds) {
    if (this.lite || this.timings.push(milliseconds) < SAMPLE) return;
    const average = this.timings.reduce((sum, time) => sum + time, 0) / SAMPLE;
    this.timings = [];
    if (average < SLOW) return;
    this.lite = true;
    this.hands.setOptions({ modelComplexity: 0 });
  }

  handleResults({ multiHandLandmarks }) {
    if (!this.running) return;
    const found = multiHandLandmarks?.[0];
    const points = found?.map((p) => ({
      x: p.x * CAM.width,
      y: p.y * CAM.height,
      z: Math.min(1, Math.max(0, 0.45 - p.z * 3)),
    }));
    const milliseconds = performance.now() - this.sentAt;
    if (points) this.checkSpeed(milliseconds);
    this.onHand(points ?? null, milliseconds);
  }
}
