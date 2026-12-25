// How a TIE goes down in the dogfight (Spiral+ in plans/star-wars-decision.md):
// - The killing shot lands `hitAt` of the way across the screen, never past its edge.
// - The hit knocks both wings off, spinning away the way it was flying (from Breakup).
// - The ball tumbles down smoking, ahead along its line of flight, and crashes on the page beside a Claude
//   ahead of it, who jumps; the crash leaves a scorch that fades (from Spiral).
import type { Point } from "@/components/claude-critters/hold";
import { draw, outline, TIE } from "./art";
import { trail, where, type Craft } from "./sky";
import type { Stage } from "./stage";

export type KillCfg = { hitAt: number; size: number; spin: number; drift: number; fall: number; turns: number; crash: number };
export type Hooks = {
  /** Pixel size the fighters are drawn at. */
  px: number;
  /** Where a falling one comes down, given where it was hit and which way it was going. */
  land?: (from: Point, dir: 1 | -1) => Point;
  landed?: (at: Point) => void;
};

const FIRE = "oklch(0.8 0.16 62)";

/** Which way and how fast `c` is going, in px per ms of the battle's clock. */
function velocity(s: Stage, c: Craft): Point {
  const a = where(c);
  const b = where(c, 16);
  return { x: (b.x - a.x) / 16 / s.speed, y: (b.y - a.y) / 16 / s.speed };
}

/** Where something set off from `p` at `v` is after `t` ms: it slows as it goes and sinks a little. */
function drift(p: Point, v: Point, t: number) {
  const e = 380 * (1 - Math.exp(-t / 380));
  return { x: p.x + v.x * e, y: p.y + v.y * e + 0.00009 * t * t };
}

/** Both wings off at `at`, spinning away as they're carried along. */
function shed(s: Stage, at: Point, v: Point, k: KillCfg, h: Hooks) {
  const wings = [
    { cols: [0, 3], dx: -7, kick: { x: -0.17, y: s.rand(-0.16, -0.04) }, spin: -1 },
    { cols: [14, 17], dx: 7, kick: { x: 0.17, y: s.rand(-0.1, 0.04) }, spin: 1 },
  ];
  const life = 1300;
  for (const w of wings) {
    const el = document.createElement("div");
    el.className = "sw-piece";
    el.innerHTML = draw(outline(TIE.map((r) => r.slice(w.cols[0], w.cols[1]))), h.px);
    s.cam.append(el);
    const from = { x: at.x + w.dx * h.px, y: at.y };
    const go = { x: v.x * 0.4 + w.kick.x * k.drift, y: v.y * 0.4 + w.kick.y * k.drift };
    const spin = (w.spin * k.spin * s.rand(0.8, 1.2)) / 1000;
    const frames: Keyframe[] = Array.from({ length: 13 }, (_, n) => {
      const t = (life * n) / 12;
      const q = drift(from, go, t);
      const turn = spin * 900 * (1 - Math.exp(-t / 900));
      return { transform: `translate(${q.x}px, ${q.y}px) translate(-50%, -50%) rotate(${turn}deg)`, opacity: n < 9 ? 1 : (12 - n) / 3 };
    });
    s.anim(el, frames, { duration: life, easing: "linear", fill: "forwards" }).finished.then(() => el.remove(), () => {});
  }
}

/** The wings come off where it's hit; the ball goes on down the way it was flying, smoking and turning over,
 * and crashes on the page. */
export function down(s: Stage, c: Craft, at: Point, k: KillCfg, h: Hooks) {
  if (!c.alive) return;
  const v = velocity(s, c);
  c.alive = false;
  c.el.getAnimations().forEach((a) => a.cancel());
  c.depth.getAnimations().forEach((a) => a.cancel());
  s.boom(at, 22 * k.size, { flash: 0, shake: 2, ring: false, debris: 4 });
  shed(s, at, v, k, h);
  c.body.innerHTML = draw(outline(TIE.map((r) => r.slice(3, 14))), h.px);
  const dir: 1 | -1 = v.x >= 0 ? 1 : -1;
  const end = h.land?.(at, dir) ?? { x: at.x + dir * 240, y: innerHeight * 0.84 };
  // Down ahead of where it was hit, the way it was flying, and on the screen.
  end.x = dir > 0 ? Math.min(Math.max(end.x, at.x + 60), innerWidth - 24) : Math.max(Math.min(end.x, at.x - 60), 24);
  end.y = Math.max(end.y, at.y + 40);
  // It leaves along the line it was flying, then curls down onto the page.
  const run = Math.abs(end.x - at.x);
  const sp = Math.hypot(v.x, v.y) || 1;
  const c1 = { x: at.x + (v.x / sp) * run * 0.5, y: at.y + (v.y / sp) * run * 0.5 };
  const c2 = { x: end.x - dir * run * 0.12, y: end.y - (end.y - at.y) * 0.45 };
  c.flight = undefined;
  c.el.style.offsetPath = `path("M ${at.x} ${at.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}")`;
  c.body.style.filter = "brightness(0.78) sepia(0.45)";
  s.anim(c.el, [{ offsetDistance: "0%" }, { offsetDistance: "100%" }], { duration: k.fall, easing: "cubic-bezier(0.25, 0.3, 0.9, 0.6)", fill: "forwards" });
  s.anim(c.body, [{ rotate: "0deg" }, { rotate: `${dir * k.turns * 360}deg` }], { duration: k.fall, easing: "cubic-bezier(0.4, 0, 0.9, 0.7)", fill: "forwards" });
  const smoke = trail(s, c);
  for (let t = 90; t < k.fall; t += 120) s.later(t, () => c.el.isConnected && s.spark(where(c), FIRE, 2, 8));
  s.later(k.fall, () => {
    smoke();
    c.el.remove();
    s.boom(end, k.crash, { flash: 0, shake: 4, ring: true, debris: 12 });
    const scorch = document.createElement("div");
    scorch.className = "sw-scorch";
    scorch.style.translate = `${end.x}px ${end.y}px`;
    s.cam.append(scorch);
    s.anim(scorch, [{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 2600, easing: "ease-out", fill: "forwards" }).finished.then(() => scorch.remove(), () => {});
    h.landed?.(end);
  });
}
