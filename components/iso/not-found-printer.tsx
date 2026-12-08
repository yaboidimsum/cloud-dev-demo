"use client";

import { useEffect, useRef } from "react";
import { IsoMotionToggle, readIsoPaused, useIsoPaused } from "@/components/iso/iso-motion";
import {
  type Vec2,
  type Vec3,
  blurDefaults,
  echo,
  el,
  pathMany,
  pathOf,
  projector,
  rot,
  runScene,
  travel,
} from "@/components/iso/iso";
import s from "@/components/iso/iso.module.css";

// One hero (a receipt) and one prop (the printer it comes out of). The receipt prints "404",
// curls over, then tears off and launches out of the frame; the next one feeds from the slot.
const LOOP = 2;
const FEED_END = 0.55; // feed: power1.inOut
const TEAR = 1.15; // tear-off: power2.in, accelerating out of the top of the frame
const TEAR_END = 1.5;
const PHASES: [number, number][] = [
  [0, FEED_END],
  [FEED_END, TEAR],
  [TEAR, TEAR_END],
  [TEAR_END, LOOP],
];

const VB = { x: -70, y: -92, w: 224, h: 140 };
const P = projector([0, 0], [0.894, 0.447], [0.894, -0.447]);
const X_AXIS: Vec3 = [1, 0, 0];

const BOX = { x0: 0, x1: 60, y0: 0, y1: 44, h: 28 };
const SHEET = { cx: 30, y: 15.5, hw: 18, straight: 34, r: 12, curl: Math.PI * 0.6 };
const SHEET_LEN = SHEET.straight + SHEET.r * SHEET.curl;
const PIVOT: Vec3 = [SHEET.cx, SHEET.y, BOX.h];

type Pose = { len: number; tear: number | null };

const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP;
const power1InOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const power2In = (p: number) => p ** 3;

function pose(t: number): Pose {
  const u = wrap(t);
  if (u < FEED_END) return { len: SHEET_LEN * power1InOut(u / FEED_END), tear: null };
  if (u < TEAR) return { len: SHEET_LEN, tear: null };
  if (u < TEAR_END) return { len: SHEET_LEN, tear: power2In((u - TEAR) / (TEAR_END - TEAR)) };
  return { len: 0, tear: null };
}

// Straight up out of the slot for `straight` units, then a circle of radius r curling away.
function surface(w: number, sAlong: number): Vec3 {
  const x = SHEET.cx + w;
  if (sAlong <= SHEET.straight) return [x, SHEET.y, BOX.h + sAlong];
  const th = (sAlong - SHEET.straight) / SHEET.r;
  return [x, SHEET.y + SHEET.r * (1 - Math.cos(th)), BOX.h + SHEET.straight + SHEET.r * Math.sin(th)];
}

// Torn off: pulled back and up from the slot, tipping away as it goes.
function detach(p: Vec3, e: number): Vec3 {
  const local = rot([p[0] - PIVOT[0], p[1] - PIVOT[1], p[2] - PIVOT[2]], X_AXIS, -0.9 * e);
  return [PIVOT[0] + local[0], PIVOT[1] + local[1] + 30 * e, PIVOT[2] + local[2] + 170 * e];
}

// Material point (w across, m down from the leading edge) → world, or null while still inside.
function at(ps: Pose, w: number, m: number): Vec3 | null {
  const sAlong = ps.len - m;
  if (sAlong < -1e-6) return null;
  const p = surface(w, Math.max(0, sAlong));
  return ps.tear === null ? p : detach(p, ps.tear);
}

const STEP = 1.5;
const steps = (a: number, b: number) => {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / STEP));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

// The sheet's outline: left edge up, leading edge, right edge down, then the bottom
// (a zigzag once it has been torn).
function outline(ps: Pose): Vec3[] {
  const { hw } = SHEET;
  const pts: Vec3[] = [];
  const ms = steps(ps.len, 0);
  for (const m of ms) pts.push(at(ps, -hw, m)!);
  for (const m of ms.toReversed()) pts.push(at(ps, hw, m)!);
  if (ps.tear !== null) {
    for (let i = 12; i > 0; i--) {
      const w = -hw + (2 * hw * i) / 12;
      pts.push(at(ps, w, ps.len - (i % 2 ? 1.4 : 0))!);
    }
  }
  return pts;
}

// Receipt print, in (w, m): a big "404", a dashed rule, two text lines, another rule.
type Box2 = [number, number, number, number]; // w0, m0, w1, m1
const digit4 = (w0: number): Box2[] => [
  [w0, 6, w0 + 2.4, 14],
  [w0 + 5.6, 6, w0 + 8, 20],
  [w0, 12.2, w0 + 8, 14.4],
];
const digit0 = (w0: number): Box2[] => [
  [w0, 6, w0 + 2.4, 20],
  [w0 + 5.6, 6, w0 + 8, 20],
  [w0 + 2.4, 6, w0 + 5.6, 8.4],
  [w0 + 2.4, 17.6, w0 + 5.6, 20],
];
const dashes = (m: number): Box2[] =>
  Array.from({ length: 8 }, (_, i): Box2 => [-15 + i * 4, m, -13 + i * 4, m + 0.9]);
const PRINT: Box2[] = [
  ...digit4(-14),
  ...digit0(-4),
  ...digit4(6),
  ...dashes(25),
  [-14, 29, 8, 31],
  [-14, 33.5, 1, 35.5],
  ...dashes(40),
];

function inkOf(ps: Pose): Vec2[][] {
  const out: Vec2[][] = [];
  for (const [w0, m0, w1, m1Full] of PRINT) {
    const m1 = Math.min(m1Full, ps.len);
    if (m0 >= m1) continue;
    const pts: Vec3[] = [];
    for (const m of steps(m0, m1)) pts.push(at(ps, w0, m)!);
    for (const m of steps(m1, m0)) pts.push(at(ps, w1, m)!);
    out.push(pts.map(P));
  }
  return out;
}

const corners = (ps: Pose) =>
  [
    at(ps, -SHEET.hw, 0),
    at(ps, SHEET.hw, 0),
    at(ps, -SHEET.hw, ps.len),
    at(ps, SHEET.hw, ps.len),
  ].map((p) => P(p ?? PIVOT));

type Box3 = [number, number, number, number, number, number];
// Visible faces of an axis-aligned box: top (+z), front (−y), right (+x).
const boxFaces = ([x0, y0, z0, x1, y1, z1]: Box3): [Vec3[], string][] => [
  [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], s.paper],
  [[[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], s.g1],
  [[[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]], s.g2],
];

type SheetCopy = { g?: SVGGElement; sheet: SVGElement; ink: SVGElement };

export default function NotFoundPrinter() {
  const svgRef = useRef<SVGSVGElement>(null);
  const sceneRef = useRef<ReturnType<typeof runScene> | null>(null);
  const paused = useIsoPaused();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.replaceChildren();

    const blur = blurDefaults();
    const gPrinter = el("g", {}, svg);
    const gSheet = el("g", {}, svg);
    const drop = VB.w / 380;
    const { x0, x1, y0, y1, h } = BOX;
    const poly = (pts: Vec3[], cls: string, g: Element = gPrinter) =>
      el("path", { d: pathOf(pts.map(P)), class: cls }, g);

    // Printer: drawn once. Drop shadow, body, tear bar, slot, button, status light.
    el(
      "path",
      {
        d: pathOf(
          ([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]] as Vec3[])
            .map(P)
            .map(([x, y]) => [x - 9 * drop, y + 10 * drop]),
        ),
        class: s.drop,
      },
      gPrinter,
    );
    for (const [pts, cls] of boxFaces([x0, y0, 0, x1, y1, h])) poly(pts, `${s.o} ${cls}`);
    poly([[10, 11, h + 0.02], [50, 11, h + 0.02], [50, 13, h + 0.02], [10, 13, h + 0.02]], `${s.k} ${s.g3}`);
    poly([[10, 14, h + 0.02], [50, 14, h + 0.02], [50, 17, h + 0.02], [10, 17, h + 0.02]], s.ink);
    for (const [pts, cls] of boxFaces([44, 30, h, 52, 38, h + 2.5])) poly(pts, `${s.k} ${cls}`);
    const light = el(
      "path",
      {
        d: pathOf(
          Array.from({ length: 24 }, (_, i): Vec2 => {
            const a = (i / 24) * Math.PI * 2;
            return P([50 + 2.6 * Math.cos(a), 0, 14 + 2.6 * Math.sin(a)]);
          }),
        ),
      },
      gPrinter,
    );

    const fx = echo<SheetCopy>(
      gSheet,
      (g) => ({
        sheet: el("path", { class: `${s.o} ${s.paper}` }, g),
        ink: el("path", { class: s.ink }, g),
      }),
      blur,
    );

    function drawSheet(L: SheetCopy, ps: Pose) {
      if (ps.len < 0.5) {
        L.sheet.setAttribute("d", "");
        L.ink.setAttribute("d", "");
        return;
      }
      L.sheet.setAttribute("d", pathOf(outline(ps).map(P)));
      L.ink.setAttribute("d", pathMany(inkOf(ps)));
    }

    function render(t: number, dt: number, pxPerUnit: number) {
      const win = fx.open() * dt;
      // Blur samples stay inside the current phase, so the last frame of the tear-off
      // never mixes in the empty slot (or the next feed) as a streak.
      const u0 = wrap(t);
      const phase = PHASES.find(([from, to]) => u0 >= from && u0 < to) ?? PHASES[0];
      const sample = (off: number) => pose(Math.min(phase[1] - 1e-4, Math.max(phase[0], u0 + off)));
      const a = corners(sample(-win / 2));
      const b = corners(sample(win / 2));
      const streak = win && pose(u0).len > 0 ? travel(a, b, pxPerUnit) : 0;
      fx.paint((L, u) => drawSheet(L, sample(u * win)), streak);
      light.setAttribute("class", `${s.k} ${wrap(t) < FEED_END ? s.ink : s.g2}`);
    }

    const scene = runScene(svg, {
      paused: readIsoPaused(),
      viewBox: VB,
      loop: LOOP,
      // The printed receipt, curled and waiting to be torn off.
      stillAt: 0.9,
      blur,
      render,
    });
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <div className="relative size-full">
      <svg
        ref={svgRef}
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        className={s.scene}
        role="img"
        aria-label="A receipt printer prints a slip that reads 404, then the slip tears off and flies away."
      />
      <IsoMotionToggle paused={paused} />
    </div>
  );
}
