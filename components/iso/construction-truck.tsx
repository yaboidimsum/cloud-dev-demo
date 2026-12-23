"use client";

import { useEffect, useRef } from "react";
import { IsoMotionToggle, readIsoPaused, useIsoPaused } from "@/components/iso/iso-motion";
import {
  type Vec2,
  type Vec3,
  add,
  blurDefaults,
  dot,
  echo,
  el,
  pathOf,
  projector,
  rot,
  runScene,
  travel,
} from "@/components/iso/iso";
import s from "@/components/iso/iso.module.css";

// Under construction: a truck pulls in, three blocks hop from the pallet into its bed, the
// truck drives off, and the next three blocks drop onto the pallet. Same positions at both
// ends of the loop, no fades.
const LOOP = 3.4;
const ARRIVE = 0.45; // truck pulls in, decelerating
const LEAVE = 1.75; // truck pulls out, accelerating
const LEAVE_END = 2.25;
const HOP = 0.3;
const FALL = 0.25;
const SETTLE = 0.1;
const REBOUND = 1.4;
const ARC = 30;
const DRIVE = 200; // truck travel, off frame at both ends

const VB = { x: -67, y: -76, w: 213.33, h: 120 };
const P = projector([0, 0], [0.894, 0.447], [0.894, -0.447]);
const Z_AXIS: Vec3 = [0, 0, 1];
const AXIS_SHIFT: Vec2 = [P([1, 0, 0])[0] - P([0, 0, 0])[0], P([1, 0, 0])[1] - P([0, 0, 0])[1]];

const BLOCK = { hw: 6.5, h: 10 };
const PALLET = { cx: 2, cy: 66, hw: 10, h: 3 };
const BED = { x0: 0, x1: 46, y0: 0, y1: 30, z0: 10, floor: 11, top: 24, wall: 2 };
const SLOTS = [9.5, 23, 36.5]; // bed slot centres along x, rear to front
const WHEEL_R = 6;

// Block 0 sits on top of the pallet. Top block loads first, into the front slot.
const SCHEDULE = [
  { level: 2, slot: 2, hop: 0.55, fall: 2.8 },
  { level: 1, slot: 1, hop: 0.95, fall: 2.55 },
  { level: 0, slot: 0, hop: 1.35, fall: 2.3 },
];

type Where = "pallet" | "fly" | "bed";
type BlockPose = { c: Vec3; yaw: number; where: Where; rank: number };

const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP;

function truckX(t: number) {
  const u = wrap(t);
  if (u < ARRIVE) return -DRIVE * (1 - u / ARRIVE) ** 3; // ease-out arrival
  if (u < LEAVE) return 0;
  if (u < LEAVE_END) return DRIVE * ((u - LEAVE) / (LEAVE_END - LEAVE)) ** 3; // power2.in exit
  return DRIVE;
}

const onPallet = (level: number): Vec3 => [PALLET.cx, PALLET.cy, PALLET.h + level * BLOCK.h];
const inBed = (slot: number): Vec3 => [SLOTS[slot], (BED.y0 + BED.y1) / 2, BED.floor];

function rebound(c: Vec3, since: number): Vec3 {
  const q = since / SETTLE;
  return q >= 0 && q < 1 ? [c[0], c[1], c[2] + 4 * REBOUND * q * (1 - q)] : c;
}

function blockPose(i: number, t: number): BlockPose {
  const u = wrap(t);
  const { level, slot, hop, fall } = SCHEDULE[i];

  if (u >= fall) {
    if (u < fall + FALL) {
      // Dropped in from above the frame: gravity, so power2.in.
      const p = (u - fall) / FALL;
      const end = onPallet(level);
      return { c: [end[0], end[1], 150 - (150 - end[2]) * p ** 3], yaw: 0, where: "pallet", rank: 9 };
    }
    return { c: rebound(onPallet(level), u - fall - FALL), yaw: 0, where: "pallet", rank: level };
  }
  if (u < hop) return { c: onPallet(level), yaw: 0, where: "pallet", rank: level };
  if (u < hop + HOP) {
    const p = (u - hop) / HOP;
    const a = onPallet(level);
    const b = inBed(slot);
    const c: Vec3 = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p + 4 * ARC * p * (1 - p)];
    // Once it has dropped below the rim it is inside the bed, behind the bed's front walls.
    const where: Where = p > 0.5 && c[2] < BED.top ? "bed" : "fly";
    return { c, yaw: (Math.PI / 2) * p, where, rank: slot };
  }
  return { c: rebound(inBed(slot), u - hop - HOP), yaw: 0, where: "bed", rank: slot };
}

const LOCAL_TOP: Vec3[] = [
  [-BLOCK.hw, -BLOCK.hw, BLOCK.h],
  [BLOCK.hw, -BLOCK.hw, BLOCK.h],
  [BLOCK.hw, BLOCK.hw, BLOCK.h],
  [-BLOCK.hw, BLOCK.hw, BLOCK.h],
];
const LOCAL_BOTTOM = LOCAL_TOP.map(([x, y]): Vec3 => [x, y, 0]);
const SIDES: [Vec3, number, number][] = [
  [[0, -1, 0], 0, 1],
  [[1, 0, 0], 1, 2],
  [[0, 1, 0], 2, 3],
  [[-1, 0, 0], 3, 0],
];

type Box = [number, number, number, number, number, number];
// Visible faces of an axis-aligned box: top (+z), front (−y), right (+x).
const boxFaces = ([x0, y0, z0, x1, y1, z1]: Box, tones: [string, string, string]): [Vec3[], string][] => [
  [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], tones[0]],
  [[[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], tones[1]],
  [[[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]], tones[2]],
];

type BlockCopy = { g?: SVGGElement; faces: SVGElement[] };

export default function ConstructionTruck() {
  const svgRef = useRef<SVGSVGElement>(null);
  const sceneRef = useRef<ReturnType<typeof runScene> | null>(null);
  const paused = useIsoPaused();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.replaceChildren();

    const blur = blurDefaults();
    const drop = VB.w / 380;
    const quad = (pts: Vec3[], cls: string, g: Element) =>
      el("path", { d: pathOf(pts.map(P)), class: cls }, g);
    const dropShadow = (pts: Vec3[], g: Element) =>
      el("path", { d: pathOf(pts.map(P).map(([x, y]) => [x - 9 * drop, y + 10 * drop])), class: s.drop }, g);

    // Back to front: road, pallet and its stack, then the truck (which carries its own layers).
    const gRoad = el("g", {}, svg);
    const gPallet = el("g", {}, svg);
    const gPalletItems = el("g", {}, svg);
    const gTruck = el("g", {}, svg);
    const tBody = el("g", {}, gTruck);
    const tBedItems = el("g", {}, gTruck);
    const tBedFront = el("g", {}, gTruck);
    const tFly = el("g", {}, gTruck); // the hop happens while the truck is parked at x = 0
    const tCab = el("g", { "data-cab": "" }, gTruck); // a Claude rides on this (claude-critters/everywhere/pages.tsx)
    const tWheels = el("g", {}, gTruck);

    el("path", { d: pathOf([P([-160, -12, 0]), P([260, -12, 0])], false), class: s.dash }, gRoad);

    // Pallet.
    const { cx, cy, hw, h } = PALLET;
    const pallet: Box = [cx - hw, cy - hw, 0, cx + hw, cy + hw, h];
    dropShadow([[pallet[0], pallet[1], 0], [pallet[3], pallet[1], 0], [pallet[3], pallet[4], 0], [pallet[0], pallet[4], 0]], gPallet);
    for (const [pts, cls] of boxFaces(pallet, [s.g1, s.g2, s.g3])) quad(pts, `${s.o} ${cls}`, gPallet);

    // Truck, in its own coordinates (parked at x = 0). Chassis, bed, cab, wheels.
    dropShadow([[0, 2, 0], [70, 2, 0], [70, 28, 0], [0, 28, 0]], tBody);
    for (const [pts, cls] of boxFaces([0, 2, 4, 70, 28, BED.z0], [s.g2, s.g3, s.g3])) quad(pts, `${s.o} ${cls}`, tBody);

    const { x0, x1, y0, y1, floor, top, wall } = BED;
    quad([[x0 + wall, y0 + wall, floor], [x1 - wall, y0 + wall, floor], [x1 - wall, y1 - wall, floor], [x0 + wall, y1 - wall, floor]], `${s.o} ${s.g1}`, tBody);
    quad([[x0 + wall, y1 - wall, floor], [x1 - wall, y1 - wall, floor], [x1 - wall, y1 - wall, top], [x0 + wall, y1 - wall, top]], `${s.o} ${s.g2}`, tBody);
    quad([[x0 + wall, y0 + wall, floor], [x0 + wall, y1 - wall, floor], [x0 + wall, y1 - wall, top], [x0 + wall, y0 + wall, top]], `${s.o} ${s.g3}`, tBody);
    quad([[x0, y0, top], [x1, y0, top], [x1, y0, BED.z0], [x0, y0, BED.z0]], `${s.o} ${s.g1}`, tBedFront);
    quad([[x1, y0, top], [x1, y1, top], [x1, y1, BED.z0], [x1, y0, BED.z0]], `${s.o} ${s.g2}`, tBedFront);
    el(
      "path",
      {
        d:
          pathOf(([[x0, y0, top], [x1, y0, top], [x1, y1, top], [x0, y1, top]] as Vec3[]).map(P)) +
          pathOf(([[x0 + wall, y0 + wall, top], [x1 - wall, y0 + wall, top], [x1 - wall, y1 - wall, top], [x0 + wall, y1 - wall, top]] as Vec3[]).map(P)),
        class: `${s.o} ${s.paper}`,
        "fill-rule": "evenodd",
      },
      tBedFront,
    );

    for (const [pts, cls] of boxFaces([48, 0, BED.z0, 70, 30, 32], [s.paper, s.g1, s.g2])) quad(pts, `${s.o} ${cls}`, tCab);
    quad([[70.02, 4, 29], [70.02, 26, 29], [70.02, 26, 22], [70.02, 4, 22]], s.ink, tCab); // windscreen
    quad([[56, -0.02, 29], [67, -0.02, 29], [67, -0.02, 22], [56, -0.02, 22]], s.ink, tCab); // side window
    for (const [ya, yb] of [[3, 8], [22, 27]]) {
      quad([[70.02, ya, 16], [70.02, yb, 16], [70.02, yb, 13], [70.02, ya, 13]], `${s.k} ${s.paper}`, tCab); // lights
    }

    // Near-side wheels; the spoke turns with distance travelled.
    const ring = (wx: number, r: number) =>
      Array.from({ length: 28 }, (_, i): Vec3 => {
        const a = (i / 28) * Math.PI * 2;
        return [wx + r * Math.cos(a), -0.6, WHEEL_R + r * Math.sin(a)];
      });
    const spokes = [12, 58].map((wx) => {
      quad(ring(wx, WHEEL_R), s.ink, tWheels);
      quad(ring(wx, 2.6), `${s.k} ${s.g2}`, tWheels);
      return { wx, path: el("path", { class: s.d }, tWheels) };
    });

    // Blocks: one echo host each, moved between pallet, flight and bed layers.
    const fxs = SCHEDULE.map(() =>
      echo<BlockCopy>(gPalletItems, (g) => ({ faces: Array.from({ length: 3 }, () => el("path", {}, g)) }), blur),
    );
    const world = (p: Vec3, ps: BlockPose) => add(ps.c, rot(p, Z_AXIS, ps.yaw));
    const keys = (ps: BlockPose) => [...LOCAL_TOP, ...LOCAL_BOTTOM].map((p) => P(world(p, ps)));

    function drawBlock(L: BlockCopy, ps: BlockPose) {
      const t = LOCAL_TOP.map((p) => P(world(p, ps)));
      const b = LOCAL_BOTTOM.map((p) => P(world(p, ps)));
      const shapes: [string, string][] = [[pathOf(t), s.paper]];
      for (const [n0, i, j] of SIDES) {
        const n = rot(n0, Z_AXIS, ps.yaw);
        if (dot(n, P.V) <= 0) continue;
        shapes.push([pathOf([t[i], t[j], b[j], b[i]]), -n[1] >= n[0] ? s.g1 : s.g2]);
      }
      L.faces.forEach((f, k) => {
        f.setAttribute("d", shapes[k]?.[0] ?? "");
        if (shapes[k]) f.setAttribute("class", `${s.o} ${shapes[k][1]}`);
      });
    }

    const layer: Record<Where, Element> = { pallet: gPalletItems, fly: tFly, bed: tBedItems };
    let order = "";

    function render(t: number, dt: number, pxPerUnit: number) {
      // The truck only translates, so it moves as one rigid group and never blurs.
      const dx = truckX(t);
      gTruck.setAttribute("transform", `translate(${AXIS_SHIFT[0] * dx} ${AXIS_SHIFT[1] * dx})`);
      for (const { wx, path } of spokes) {
        const a = -dx / WHEEL_R;
        const tip: Vec3 = [wx + 2.4 * Math.cos(a), -0.7, WHEEL_R + 2.4 * Math.sin(a)];
        path.setAttribute("d", pathOf([P([wx, -0.7, WHEEL_R]), P(tip)], false));
      }

      const poses = SCHEDULE.map((_, i) => blockPose(i, t));
      const key = poses.map((p) => `${p.where}${p.rank}`).join();
      if (key !== order) {
        order = key;
        [...poses.keys()]
          .sort((a, b) => poses[a].rank - poses[b].rank)
          .forEach((i) => layer[poses[i].where].appendChild(fxs[i].host));
      }

      const win = fxs[0].open() * dt;
      const u0 = wrap(t);
      fxs.forEach((fx, i) => {
        // Blur samples stay inside this block's current phase: crossing from riding in the
        // bed (off frame) to dropping in would otherwise smear across the whole scene.
        const { hop, fall } = SCHEDULE[i];
        const cuts = [0, hop, hop + HOP, fall, fall + FALL, LOOP];
        const k = cuts.findIndex((c, j) => u0 >= c && u0 < cuts[j + 1]);
        const sample = (off: number) =>
          blockPose(i, Math.min(cuts[k + 1] - 1e-4, Math.max(cuts[k], u0 + off)));
        const a = keys(sample(-win / 2));
        const b = keys(sample(win / 2));
        const streak = win ? travel(a, b, pxPerUnit) : 0;
        fx.paint((L, u) => drawBlock(L, sample(u * win)), streak);
      });
    }

    const scene = runScene(svg, {
      paused: readIsoPaused(),
      viewBox: VB,
      loop: LOOP,
      // Parked, two blocks loaded, one left on the pallet.
      stillAt: 1.32,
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
        aria-label="A truck pulls in, three blocks hop from a pallet into its bed, and the truck drives off as the next blocks drop onto the pallet."
      />
      <IsoMotionToggle paused={paused} />
    </div>
  );
}
