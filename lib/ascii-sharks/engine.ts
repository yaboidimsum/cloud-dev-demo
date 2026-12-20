// Vendored from github.com/stackedlol/ascii-sharks (MIT, (c) 2026 drewdi). See ./LICENSE.
import { Life } from "./life";
import { AsciiRenderer, type Stage, type Theme } from "./renderer";
import { World, type SharkSpec, type WorldSnapshot } from "./world";

const STEP = 1 / 60;
const MAX_STEPS = 4;

export interface OceanOptions {
  /** Fish population. 0 leaves only the sharks. Default: scaled to the canvas area. */
  fish?: number;
  /** Black stage (default) or paper. */
  theme?: Theme;
  /** How much of each shark to draw. The blueprint pages step through the stages. */
  stage?: Stage;
  /** Fish flee the cursor and a click splashes. Default true. */
  pointer?: boolean;
  /** Settle the sim, draw one frame, and stop. Reduced-motion users get this regardless. */
  still?: boolean;
  /** Keep a soft ellipse in the middle clear for a headline. Default true. */
  clearCentre?: boolean;
  /** Keep every shark wholly inside the canvas. Default false: bodies may dip off the edges. */
  contain?: boolean;
  /** Advance the sim on every display frame instead of a fixed 60 Hz step (local patch). */
  smooth?: boolean;
  /** Fixed cell width in px instead of one picked from the canvas width (local patch). */
  cellSize?: number;
  /** Run a Game of Life on the same cells, seeded by this function on every resize. */
  life?: (life: Life) => void;
  /**
   * A sessionStorage key: the fish and sharks are saved under it when the page is hidden and
   * picked up again on reload, so the ocean carries on in that tab (local patch).
   */
  persist?: string;
}

/**
 * Wires World + AsciiRenderer to a canvas: fixed-timestep loop, resize,
 * pointer input, pausing off-screen, and prefers-reduced-motion.
 */
export class OceanEngine {
  readonly world: World;
  readonly renderer: AsciiRenderer;
  /** Sim speed multiplier (local patch). */
  timeScale = 1;
  private raf = 0;
  private last = 0;
  private acc = 0;
  private visible = true;
  private still: boolean;
  private smooth: boolean;
  private pointer: boolean;
  private reducedMotion: MediaQueryList;
  private resizeObserver: ResizeObserver;
  private intersectionObserver: IntersectionObserver;
  private disposed = false;
  private persist?: string;

  constructor(private canvas: HTMLCanvasElement, sharks?: SharkSpec[], options: OceanOptions = {}) {
    this.world = new World(sharks, options.fish, options.clearCentre ?? true, options.contain ?? false);
    this.renderer = new AsciiRenderer(canvas);
    this.renderer.setFontFamily(getComputedStyle(canvas).fontFamily);
    this.renderer.setTheme(options.theme ?? "dark");
    this.renderer.stage = options.stage ?? "full";
    if (options.life) this.renderer.life = new Life(options.life);
    this.still = options.still ?? false;
    this.smooth = options.smooth ?? false;
    if (options.cellSize) this.renderer.cellSize = options.cellSize;
    this.pointer = options.pointer ?? true;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.persist = options.persist;
    if (this.persist) {
      this.world.restoreFrom = readSnapshot(this.persist);
      window.addEventListener("pagehide", this.save);
      document.addEventListener("visibilitychange", this.save);
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.schedule();
    });
    this.intersectionObserver.observe(canvas);

    this.reducedMotion.addEventListener("change", this.onMotionPreference);
    if (this.pointer) {
      window.addEventListener("pointermove", this.onPointerMove, { passive: true });
      window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
      window.addEventListener("blur", this.onPointerLeave);
    }

    this.resize();
    // Canvas text can't trigger a webfont load; once the mono face is in, redraw.
    document.fonts?.load(`600 16px ${getComputedStyle(canvas).fontFamily}`).then(() => {
      if (!this.disposed && this.frozen) this.drawStill();
    });
    this.schedule();
  }

  destroy() {
    this.save();
    this.disposed = true;
    window.removeEventListener("pagehide", this.save);
    document.removeEventListener("visibilitychange", this.save);
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.reducedMotion.removeEventListener("change", this.onMotionPreference);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerdown", this.onPointerDown);
    document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
    window.removeEventListener("blur", this.onPointerLeave);
  }

  private save = (e?: Event) => {
    if (!this.persist || this.disposed || this.world.width === 0) return;
    if (e?.type === "visibilitychange" && document.visibilityState === "visible") return;
    try {
      sessionStorage.setItem(this.persist, JSON.stringify(this.world.snapshot()));
    } catch {
      // Storage full or blocked: the next load starts a fresh ocean.
    }
  };

  /** Freeze on the current frame, or carry on from it (local patch). */
  setStill(still: boolean) {
    if (still === this.still) return;
    this.still = still;
    this.onMotionPreference();
  }

  /** A single frame instead of a loop: asked for, or the user's motion preference. */
  private get frozen() {
    return this.still || this.reducedMotion.matches;
  }

  private size = "";

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Local patch: setting canvas.width wipes it (to black, with alpha: false), so skip
    // resizes that change nothing and repaint at once after a real one. Otherwise the
    // wiped canvas reaches the screen for a frame: a flicker on phones.
    const size = `${rect.width}x${rect.height}@${dpr}`;
    if (size === this.size) return;
    this.size = size;
    this.renderer.resize(rect.width, rect.height, dpr);
    this.world.resize(rect.width, rect.height, this.renderer.cellWidth, this.renderer.cellHeight);
    if (this.frozen) this.drawStill();
    else this.renderer.render(this.world, 0);
  }

  private schedule() {
    cancelAnimationFrame(this.raf);
    if (this.disposed || !this.visible || this.frozen) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = Math.min(0.1, (now - this.last) / 1000) * this.timeScale;
    // Local patch: the first frame after (re)starting can land on or before `last`. A step of
    // 0 divides 0 by 0 in the turn rates, and the NaN spreads to every fish and stops the loop.
    if (!(dt > 0)) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.last = now;
    if (this.smooth) {
      // Every frame moves the sharks, so a 120 Hz screen gets 120 positions a second.
      // Long frames are split so the sim never takes a step bigger than the fixed one.
      const n = Math.ceil(dt / STEP) || 1;
      for (let i = 0; i < n; i++) this.world.step(dt / n);
      this.renderer.render(this.world, dt);
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < MAX_STEPS) {
      this.world.step(STEP);
      this.acc -= STEP;
      steps++;
    }
    if (steps === MAX_STEPS) this.acc = 0;
    this.renderer.render(this.world, dt);
    this.raf = requestAnimationFrame(this.frame);
  };

  /** Let the ecosystem settle, then show a single frame. */
  private drawStill() {
    if (this.world.time < 4) {
      for (let i = 0; i < 240; i++) this.world.step(STEP);
    }
    this.renderer.render(this.world, STEP);
  }

  private onMotionPreference = () => {
    if (this.frozen) {
      cancelAnimationFrame(this.raf);
      this.drawStill();
    } else {
      this.schedule();
    }
  };

  private toLocal(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    return { x, y, inside };
  }

  private onPointerMove = (e: PointerEvent) => {
    const { x, y, inside } = this.toLocal(e);
    const p = this.world.pointer;
    p.x = x;
    p.y = y;
    p.active = inside && e.pointerType !== "touch";
  };

  private onPointerDown = (e: PointerEvent) => {
    const { x, y, inside } = this.toLocal(e);
    if (inside && !this.frozen) this.world.splash(x, y);
  };

  private onPointerLeave = () => {
    this.world.pointer.active = false;
  };
}

function readSnapshot(key: string): WorldSnapshot | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as WorldSnapshot) : null;
  } catch {
    return null;
  }
}
