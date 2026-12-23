// The dithered reveals. A canvas over the artwork draws the screenshot, then cuts it to an
// ordered-dither mask. Sliders write to TUNE, which is read each frame, so nothing re-renders.
export const TUNE = { duration: 420, cell: 6, slow: 1 };
export type Kind = "sweep" | "bloom" | "lens" | "resolve";

const N = 8;
const BAYER = (() => {
  let m = [[0]];
  while (m.length < N) m = [...m.map((r) => [...r.map((v) => 4 * v), ...r.map((v) => 4 * v + 2)]), ...m.map((r) => [...r.map((v) => 4 * v + 3), ...r.map((v) => 4 * v + 1)])];
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();
const smooth = (t: number) => t * t * (3 - 2 * t);
const BLOCKS = [28, 20, 14, 9, 6, 4, 2.5, 1.5, 0];

export type Focus = { x: number; y: number };
export class Reveal {
  private ctx: CanvasRenderingContext2D;
  private full = document.createElement("canvas");
  private mask = document.createElement("canvas");
  private tiny = document.createElement("canvas");
  private img: HTMLImageElement | null = null;
  private t = 0;
  private to = 0;
  private raf = 0;
  private last = 0;
  private from: Focus = { x: 0.5, y: 0.5 };
  // Lens only: a point that trails the pointer, and its radius as a share of the height.
  private at: Focus = { x: 0.5, y: 0.5 };
  private aim: Focus = { x: 0.5, y: 0.5 };
  private wide = false;
  private still = matchMedia("(prefers-reduced-motion: reduce)");

  constructor(private canvas: HTMLCanvasElement, private kind: Kind, private src: string, private crop: { x: number; y: number; zoom: number }) {
    this.ctx = canvas.getContext("2d")!;
  }
  load() {
    if (this.img) return;
    this.img = new Image();
    this.img.onload = () => { this.size(); this.draw(); };
    this.img.src = this.src;
  }
  size() {
    const { width, height } = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio);
    const W = Math.round(width * dpr), H = Math.round(height * dpr);
    if (!W || !this.img?.naturalWidth) return;
    for (const c of [this.canvas, this.full]) { c.width = W; c.height = H; }
    const { naturalWidth: w, naturalHeight: h } = this.img;
    const s = Math.max(W / w, H / h) * this.crop.zoom;
    const g = this.full.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(this.img, (W - w * s) * this.crop.x, (H - h * s) * this.crop.y, w * s, h * s);
  }
  /** `wide`: reveal everything, for keyboard and scroll, where there's no pointer to follow. */
  show(p: Focus, wide = false) {
    this.load();
    if (this.t === 0) { this.from = p; this.at = { ...p }; }
    this.aim = p;
    this.wide = wide;
    this.go(1);
  }
  move(p: Focus) { this.aim = p; if (this.kind === "lens") this.wake(); }
  hide(p?: Focus) {
    // Closing gathers toward the exit, unless it was cut short on the way in.
    if (p && this.t === 1) this.from = p;
    this.go(0);
  }
  private go(to: number) {
    this.to = to;
    if (this.still.matches) { this.t = to; this.at = { ...this.aim }; this.draw(); }
    else this.wake();
  }
  private wake() {
    if (this.raf || this.still.matches) { if (this.still.matches) { this.at = { ...this.aim }; this.draw(); } return; }
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.step);
  }
  private step = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000) * TUNE.slow;
    this.last = now;
    const d = TUNE.duration / 1000;
    this.t = this.to > this.t ? Math.min(1, this.t + dt / d) : Math.max(this.to, this.t - dt / (d * 0.75));
    const k = 1 - Math.exp(-dt * 14);
    this.at.x += (this.aim.x - this.at.x) * k;
    this.at.y += (this.aim.y - this.at.y) * k;
    this.draw();
    const chasing = this.kind === "lens" && this.t > 0 && Math.hypot(this.aim.x - this.at.x, this.aim.y - this.at.y) > 0.002;
    this.raf = this.t !== this.to || chasing ? requestAnimationFrame(this.step) : 0;
  };
  draw() {
    const { ctx: g, canvas: c, kind } = this;
    g.clearRect(0, 0, c.width, c.height);
    if (!this.t || !this.full.width || !this.img?.complete) return;
    const t = smooth(this.t);
    if (kind === "resolve") {
      const px = (BLOCKS[Math.min(BLOCKS.length - 1, Math.floor(this.t * BLOCKS.length))] * c.width) / c.clientWidth;
      if (px) {
        this.tiny.width = Math.max(1, Math.round(c.width / px));
        this.tiny.height = Math.max(1, Math.round(c.height / px));
        this.tiny.getContext("2d")!.drawImage(this.full, 0, 0, this.tiny.width, this.tiny.height);
        g.imageSmoothingEnabled = false;
        g.drawImage(this.tiny, 0, 0, c.width, c.height);
      } else g.drawImage(this.full, 0, 0);
    } else g.drawImage(this.full, 0, 0);
    if (this.t === 1 && (kind !== "lens" || this.wide)) return;

    const cell = kind === "resolve" ? 14 : TUNE.cell;
    const w = c.clientWidth, h = c.clientHeight;
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    this.mask.width = cols; this.mask.height = rows;
    const m = this.mask.getContext("2d")!;
    const far = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => Math.hypot((x - this.from.x) * w, (y - this.from.y) * h)));
    const lens = this.wide ? t * w * 1.3 : t * h * 0.62;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const X = (x + 0.5) * cell, Y = (y + 0.5) * cell;
      let v: number;
      if (kind === "sweep") v = t * 1.6 - ((X / w + 1 - Y / h) / 2) * 0.6;
      else if (kind === "bloom") v = (t * 1.35 * far - Math.hypot(X - this.from.x * w, Y - this.from.y * h)) / (far * 0.35);
      else if (kind === "lens") v = (lens - Math.hypot(X - this.at.x * w, Y - this.at.y * h)) / (h * 0.26);
      else v = this.t / 0.34;
      if (v > BAYER[y % N][x % N]) m.fillRect(x, y, 1, 1);
    }
    g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(this.mask, 0, 0, (cols * cell * c.width) / w, (rows * cell * c.height) / h);
    g.globalCompositeOperation = "source-over";
  }
  stop() { cancelAnimationFrame(this.raf); }
}
