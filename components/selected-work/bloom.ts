import { B } from "@/lib/dither";

// The dithered reveal on the Selected work covers (plans/selected-work-decision.md).
// A canvas over the cover draws the screenshot, then cuts it to a dithered disc that grows
// from where the pointer came in and closes toward where it left.
const OPEN = 0.4; // s
const CLOSE = 0.3; // s
const CELL = 2; // CSS px per dither cell
const EDGE = 0.35; // width of the dithered edge, as a share of the disc's final radius

/** A point on the cover, 0–1 on each axis. */
export type Point = { x: number; y: number };
export type Framing = Point & { zoom: number };

const smooth = (t: number) => t * t * (3 - 2 * t);

export class Bloom {
  /** Playback speed; below 1 is slow motion. */
  rate = 1;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly shot = document.createElement("canvas");
  private readonly mask = document.createElement("canvas");
  private readonly still = matchMedia("(prefers-reduced-motion: reduce)");
  private image: HTMLImageElement | null = null;
  private origin: Point = { x: 0.5, y: 0.5 };
  private t = 0;
  private target = 0;
  private raf = 0;
  private last = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly src: string,
    private readonly framing: Framing,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  load() {
    if (this.image) return;
    this.image = new Image();
    this.image.onload = () => this.resize();
    this.image.src = this.src;
  }

  resize() {
    const { canvas, shot, image, framing } = this;
    const dpr = Math.min(2, devicePixelRatio);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (!width || !image?.naturalWidth) return;
    for (const c of [canvas, shot]) {
      c.width = width;
      c.height = height;
    }
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * framing.zoom;
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    const g = shot.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(image, (width - w) * framing.x, (height - h) * framing.y, w, h);
    this.draw();
  }

  open(from: Point) {
    this.load();
    // Mid-flight the disc keeps its centre, so turning back never makes it jump.
    if (this.t === 0) this.origin = from;
    this.go(1);
  }

  close(toward?: Point) {
    if (toward && this.t === 1) this.origin = toward;
    this.go(0);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Where the disc is centred. */
  get centre(): Point {
    return this.origin;
  }

  /** The disc's solid radius right now, in CSS px. */
  get radius() {
    return smooth(this.t) * this.farthest();
  }

  /** From the centre to the cover's farthest corner, in CSS px. */
  private farthest() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const { x, y } = this.origin;
    return Math.hypot(Math.max(x, 1 - x) * w, Math.max(y, 1 - y) * h);
  }

  private go(target: number) {
    this.target = target;
    if (this.still.matches) {
      this.t = target;
      this.draw();
    } else if (!this.raf && this.t !== target) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - this.last) / 1000) * this.rate;
    this.last = now;
    this.t = this.target ? Math.min(1, this.t + dt / OPEN) : Math.max(0, this.t - dt / CLOSE);
    this.draw();
    this.raf = this.t === this.target ? 0 : requestAnimationFrame(this.frame);
  };

  private draw() {
    const { ctx, canvas, shot, mask, origin } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!this.t || !shot.width) return;
    ctx.drawImage(shot, 0, 0);
    if (this.t === 1) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const cols = Math.ceil(width / CELL);
    const rows = Math.ceil(height / CELL);
    if (mask.width !== cols || mask.height !== rows) {
      mask.width = cols;
      mask.height = rows;
    }
    const g = mask.getContext("2d")!;
    const cells = g.createImageData(cols, rows);
    const ox = origin.x * width;
    const oy = origin.y * height;
    const farthest = this.farthest();
    const radius = smooth(this.t) * (1 + EDGE) * farthest;
    for (let y = 0, i = 3; y < rows; y++) {
      const dy = (y + 0.5) * CELL - oy;
      const row = B[y % 8];
      for (let x = 0; x < cols; x++, i += 4) {
        const inside = (radius - Math.hypot((x + 0.5) * CELL - ox, dy)) / (EDGE * farthest);
        if (inside > row[x % 8]) cells.data[i] = 255;
      }
    }
    g.putImageData(cells, 0, 0);

    ctx.imageSmoothingEnabled = false;
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0, (cols * CELL * canvas.width) / width, (rows * CELL * canvas.height) / height);
    ctx.globalCompositeOperation = "source-over";
  }
}
