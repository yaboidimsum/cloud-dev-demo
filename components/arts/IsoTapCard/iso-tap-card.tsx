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
  hull,
  pathMany,
  pathOf,
  projector,
  rot,
  travel,
  runScene,
} from "@/components/iso/iso";
import s from "@/components/iso/iso.module.css";

// One hero (the NFC card) and two props: the tray it lives in and the phone it taps. 2:1 dimetric, 2.0s loop, and the
// pose is a pure function of loop time, so motion blur samples it directly.
const LOOP = 2;
const HOP = 0.3; // each flight: short, so the loop reads as a quick tap
const OUT = 0.25; // card leaves its spot
const BACK = 1.25; // card leaves the phone
const LAND_ON = OUT + HOP;
const LAND_HOME = BACK + HOP;
const SETTLE = 0.14; // tiny rebound after each landing
const REBOUND = 2;
const ARC = 50; // peak height of the hop above the straight line

const VB = { x: -62, y: -124, w: 300, h: 168.75 };
const P = projector([0, 0], [0.894, 0.447], [0.894, -0.447]);
const Y_AXIS: Vec3 = [0, 1, 0];

const PHONE = { cx: 20, cy: 40, hw: 20, hh: 40, h: 6, r: 7 };
const CARD = { hw: 17, hh: 27, t: 1.25, r: 3 };
// Open card tray, far side of the phone. Larger x and smaller y are nearer the viewer.
const TRAY = { x0: 0, x1: 40, y0: 104, y1: 170, wall: 2, h: 6, floor: 1 };
const HOME: Vec3 = [20, 137, TRAY.floor + CARD.t];
const ON_PHONE: Vec3 = [20, 40, PHONE.h + CARD.t];
const PHONE_EDGE_Y = PHONE.cy + PHONE.hh; // card shadow falls on the phone below this y
const TRAY_EDGE_Y = TRAY.y0; // ...and on the tray floor above this one

const SHADOW_ALPHA = 0.38;

type Pose = { c: Vec3; th: number };

const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP;
const easeOutQuart = (p: number) => 1 - (1 - p) ** 4;

function flight(from: Vec3, to: Vec3, p: number, th0: number): Pose {
  // Ballistic: x,y linear in p (constant horizontal speed is real gravity), z on a parabola.
  const c: Vec3 = [
    from[0] + (to[0] - from[0]) * p,
    from[1] + (to[1] - from[1]) * p,
    from[2] + (to[2] - from[2]) * p + 4 * ARC * p * (1 - p),
  ];
  // Half a turn per hop, linear: out lands QR-side up, back lands front-side up.
  return { c, th: th0 + Math.PI * p };
}

function pose(t: number): Pose {
  const u = wrap(t);
  if (u >= OUT && u < LAND_ON) return flight(HOME, ON_PHONE, (u - OUT) / HOP, 0);
  if (u >= BACK && u < LAND_HOME) return flight(ON_PHONE, HOME, (u - BACK) / HOP, Math.PI);

  const onPhone = u >= LAND_ON && u < BACK;
  const base = onPhone ? ON_PHONE : HOME;
  const landed = onPhone ? LAND_ON : u >= LAND_HOME ? LAND_HOME : null;
  let dz = 0;
  if (landed !== null) {
    const q = (u - landed) / SETTLE;
    if (q < 1) dz = 4 * REBOUND * q * (1 - q);
  }
  return { c: [base[0], base[1], base[2] + dz], th: onPhone ? Math.PI : 0 };
}

// Flat rounded rectangle in the z = 0 plane of a local frame, as 3D points.
function roundRect(cx: number, cy: number, hw: number, hh: number, r: number, z: number, seg = 5) {
  const out: Vec3[] = [];
  const corners: [number, number, number][] = [
    [cx + hw - r, cy + hh - r, 0],
    [cx - hw + r, cy + hh - r, Math.PI / 2],
    [cx - hw + r, cy - hh + r, Math.PI],
    [cx + hw - r, cy - hh + r, (3 * Math.PI) / 2],
  ];
  for (const [x, y, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      out.push([x + r * Math.cos(a), y + r * Math.sin(a), z]);
    }
  }
  return out;
}

const rect = (u0: number, w0: number, u1: number, w1: number, z: number): Vec3[] => [
  [u0, w0, z],
  [u1, w0, z],
  [u1, w1, z],
  [u0, w1, z],
];

// Card artwork in card-local coordinates. Front: the printed card (name, portrait).
// Back: label lines and a QR block. Details sit a hair above each face.
const FZ = CARD.t + 0.02;
const FRONT_INK = [rect(-12, -23, -9, 3, FZ), rect(-6, -23, -3.5, -7, FZ)];
const FRONT_TILE = [roundRect(7.5, 16.5, 5.5, 5.5, 1.5, FZ, 3)];

const QR = { u: -13, w: 6, cell: 2 };
const qrCell = (i: number, j: number, z: number, inset = 0) =>
  rect(
    QR.u + i * QR.cell + inset,
    QR.w + j * QR.cell + inset,
    QR.u + (i + 1) * QR.cell - inset,
    QR.w + (j + 1) * QR.cell - inset,
    z,
  );
const finder = (i: number, j: number) => [
  rect(QR.u + i * QR.cell, QR.w + j * QR.cell, QR.u + (i + 3) * QR.cell, QR.w + (j + 3) * QR.cell, -FZ),
];
const inFinder = (i: number, j: number) => (i < 3 && j < 3) || (i > 3 && j < 3) || (i < 3 && j > 3);
const BACK_INK = [
  rect(6, -23, 8.5, -4, -FZ),
  rect(11, -23, 13.5, -11, -FZ),
  ...finder(0, 0),
  ...finder(4, 0),
  ...finder(0, 4),
  ...Array.from({ length: 49 }, (_, n) => [n % 7, Math.floor(n / 7)] as const)
    .filter(([i, j]) => !inFinder(i, j) && (i * 3 + j * 5 + i * j) % 3 !== 1)
    .map(([i, j]) => qrCell(i, j, -FZ)),
];
const BACK_PAPER = [qrCell(1, 1, -FZ - 0.01), qrCell(5, 1, -FZ - 0.01), qrCell(1, 5, -FZ - 0.01)];

const CARD_TOP = roundRect(0, 0, CARD.hw, CARD.hh, CARD.r, CARD.t);
const CARD_BOTTOM = roundRect(0, 0, CARD.hw, CARD.hh, CARD.r, -CARD.t);
const CARD_KEYS: Vec3[] = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((y) => [-1, 1].map((z): Vec3 => [x * CARD.hw, y * CARD.hh, z * CARD.t])),
);

const place = (p: Vec3, ps: Pose) => add(ps.c, rot(p, Y_AXIS, ps.th));

// Sutherland–Hodgman against one horizontal line in world y.
function clipY(poly: Vec2[], y: number, keepBelow: boolean): Vec2[] {
  const inside = (p: Vec2) => (keepBelow ? p[1] <= y : p[1] >= y);
  const out: Vec2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const k = (y - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * k, y]);
    }
  }
  return out;
}

type CardCopy = {
  g?: SVGGElement;
  sil: SVGElement;
  face: SVGElement;
  ink: SVGElement;
  paper: SVGElement;
  tile: SVGElement;
};

export default function IsoTapCard() {
  const svgRef = useRef<SVGSVGElement>(null);
  const sceneRef = useRef<ReturnType<typeof runScene> | null>(null);
  const paused = useIsoPaused();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.replaceChildren();

    const blur = blurDefaults();
    let pxPerUnit = 1;

    // Back to front: floor marks, the tray (back walls, card while inside, front walls),
    // the phone, then the card once it is out of the tray.
    const gWaves = el("g", {}, svg);
    const gGroundShadow = el("g", {}, svg);
    const gTrayBack = el("g", {}, svg);
    const gTrayShadow = el("g", {}, svg);
    const gCardInTray = el("g", {}, svg);
    const gTrayFront = el("g", {}, svg);
    const gPhone = el("g", {}, svg);
    const gTopShadow = el("g", {}, svg);
    const gCard = el("g", {}, svg);

    // Phone: drawn once. Drop shadow, side wall (hull of both outlines), top, screen, pill.
    const phoneTop = roundRect(PHONE.cx, PHONE.cy, PHONE.hw, PHONE.hh, PHONE.r, PHONE.h);
    const phoneBottom = roundRect(PHONE.cx, PHONE.cy, PHONE.hw, PHONE.hh, PHONE.r, 0);
    const dropOffset = VB.w / 380;
    el(
      "path",
      {
        d: pathOf(hull(phoneBottom.map(P)).map(([x, y]) => [x - 9 * dropOffset, y + 10 * dropOffset])),
        class: s.drop,
      },
      gPhone,
    );
    el("path", { d: pathOf(hull([...phoneTop, ...phoneBottom].map(P))), class: `${s.o} ${s.g2}` }, gPhone);
    el("path", { d: pathOf(phoneTop.map(P)), class: `${s.o} ${s.paper}` }, gPhone);
    el(
      "path",
      { d: pathOf(roundRect(PHONE.cx, PHONE.cy, 16.5, 36.5, 4.5, PHONE.h + 0.01).map(P)), class: s.ink },
      gPhone,
    );
    el(
      "path",
      { d: pathOf(roundRect(PHONE.cx, 73.5, 1.6, 5, 1.6, PHONE.h + 0.02, 3).map(P)), class: s.g3 },
      gPhone,
    );

    // Tray: drop shadow, floor, the two inner walls you can see, then (in front of the card)
    // the two outer walls and the rim.
    const { x0, x1, y0, y1, wall, h, floor } = TRAY;
    const face = (pts: Vec3[], cls: string, g: Element) =>
      el("path", { d: pathOf(pts.map(P)), class: cls }, g);
    el(
      "path",
      {
        d: pathOf(rect(x0, y0, x1, y1, 0).map(P).map(([x, y]) => [x - 9 * dropOffset, y + 10 * dropOffset])),
        class: s.drop,
      },
      gTrayBack,
    );
    face(rect(x0 + wall, y0 + wall, x1 - wall, y1 - wall, floor), `${s.o} ${s.g1}`, gTrayBack);
    face([[x0 + wall, y1 - wall, floor], [x1 - wall, y1 - wall, floor], [x1 - wall, y1 - wall, h], [x0 + wall, y1 - wall, h]], `${s.o} ${s.g2}`, gTrayBack);
    face([[x0 + wall, y0 + wall, floor], [x0 + wall, y1 - wall, floor], [x0 + wall, y1 - wall, h], [x0 + wall, y0 + wall, h]], `${s.o} ${s.g3}`, gTrayBack);
    face([[x0, y0, h], [x1, y0, h], [x1, y0, 0], [x0, y0, 0]], `${s.o} ${s.g1}`, gTrayFront);
    face([[x1, y0, h], [x1, y1, h], [x1, y1, 0], [x1, y0, 0]], `${s.o} ${s.g2}`, gTrayFront);
    el(
      "path",
      {
        d: pathOf(rect(x0, y0, x1, y1, h).map(P)) + pathOf(rect(x0 + wall, y0 + wall, x1 - wall, y1 - wall, h).map(P)),
        class: `${s.o} ${s.paper}`,
        "fill-rule": "evenodd",
      },
      gTrayFront,
    );

    // Tap waves: rounded rings that ripple out on the floor from under the phone.
    const waves = [0, 1, 2].map(() => el("path", { class: s.wave }, gWaves));

    // Card shadow: one pair of paths per blur copy, normal alpha (plus-lighter would wash it out).
    const shadows = Array.from({ length: blur.copies }, () => ({
      ground: el("path", { class: s.cast }, gGroundShadow),
      top: el("path", { class: s.cast }, gTopShadow),
      tray: el("path", { class: s.cast }, gTrayShadow),
    }));

    const fx = echo<CardCopy>(
      gCard,
      (g) => ({
        sil: el("path", { class: `${s.o} ${s.g2}` }, g),
        face: el("path", { class: `${s.o} ${s.paper}` }, g),
        ink: el("path", { class: s.ink }, g),
        paper: el("path", { class: s.paper }, g),
        tile: el("path", { class: `${s.k} ${s.g1}` }, g),
      }),
      blur,
    );

    const proj = (pts: Vec3[], ps: Pose) => pts.map((p) => P(place(p, ps)));

    function drawCard(L: CardCopy, ps: Pose) {
      const top = proj(CARD_TOP, ps);
      const bottom = proj(CARD_BOTTOM, ps);
      L.sil.setAttribute("d", pathOf(hull([...top, ...bottom])));
      const frontUp = dot(rot([0, 0, 1], Y_AXIS, ps.th), P.V) > 0;
      L.face.setAttribute("d", pathOf(frontUp ? top : bottom));
      if (frontUp) {
        L.ink.setAttribute("d", pathMany(FRONT_INK.map((q) => proj(q, ps))));
        L.tile.setAttribute("d", pathMany(FRONT_TILE.map((q) => proj(q, ps))));
        L.paper.setAttribute("d", "");
      } else {
        L.ink.setAttribute("d", pathMany(BACK_INK.map((q) => proj(q, ps))));
        L.paper.setAttribute("d", pathMany(BACK_PAPER.map((q) => proj(q, ps))));
        L.tile.setAttribute("d", "");
      }
    }

    function drawShadow(i: number, count: number, ps: Pose) {
      const foot = hull([...CARD_TOP, ...CARD_BOTTOM].map((p) => {
        const w = place(p, ps);
        return [w[0], w[1]] as Vec2;
      }));
      const surface = ps.c[1] <= PHONE_EDGE_Y ? PHONE.h : ps.c[1] >= TRAY_EDGE_Y ? TRAY.floor : 0;
      const lift = ps.c[2] - CARD.t - surface;
      const alpha = (SHADOW_ALPHA / count ** 0.62) * Math.max(0.35, 1 - lift / 90);
      const onPhone = clipY(foot, PHONE_EDGE_Y, true);
      const onTray = clipY(foot, TRAY_EDGE_Y, false);
      const onGround = clipY(clipY(foot, PHONE_EDGE_Y, false), TRAY_EDGE_Y, true);
      const toPath = (poly: Vec2[], z: number) =>
        poly.length > 2 ? pathOf(poly.map(([x, y]) => P([x, y, z]))) : "";
      const sh = shadows[i];
      sh.top.setAttribute("d", toPath(onPhone, PHONE.h + 0.02));
      sh.ground.setAttribute("d", toPath(onGround, 0));
      sh.tray.setAttribute("d", toPath(onTray, TRAY.floor + 0.02));
      sh.top.style.opacity = sh.ground.style.opacity = sh.tray.style.opacity = String(alpha);
    }

    function drawWaves(t: number) {
      const u = wrap(t);
      waves.forEach((w, k) => {
        const p = (u - (LAND_ON + 0.1 * k)) / 0.45;
        if (p < 0 || p >= 1) {
          w.setAttribute("d", "");
          return;
        }
        const d = 3 + 16 * easeOutQuart(p);
        const ring = roundRect(PHONE.cx, PHONE.cy, PHONE.hw + d, PHONE.hh + d, PHONE.r + d, 0, 6);
        w.setAttribute("d", pathOf(ring.map(P)));
        w.style.opacity = String(0.9 * (1 - p) ** 1.5);
      });
    }

    function render(t: number, dt: number) {
      const win = fx.open() * dt;
      const a = CARD_KEYS.map((p) => P(place(p, pose(t - win / 2))));
      const b = CARD_KEYS.map((p) => P(place(p, pose(t + win / 2))));
      const streak = win ? travel(a, b, pxPerUnit) : 0;

      // Re-parent the card: inside the tray it sits behind the tray's front walls.
      const now = pose(t);
      const lowest = now.c[2] - CARD.hw * Math.abs(Math.sin(now.th)) - CARD.t * Math.abs(Math.cos(now.th));
      const parent = now.c[1] > TRAY_EDGE_Y && lowest < TRAY.h ? gCardInTray : gCard;
      if (fx.host.parentNode !== parent) parent.appendChild(fx.host);

      let i = 0;
      const samples: Pose[] = [];
      const count = fx.paint((L, u) => {
        const ps = pose(t + u * win);
        samples.push(ps);
        drawCard(L, ps);
      }, streak);
      samples.forEach((ps) => drawShadow(i++, count, ps));
      for (; i < shadows.length; i++) {
        shadows[i].top.setAttribute("d", "");
        shadows[i].ground.setAttribute("d", "");
        shadows[i].tray.setAttribute("d", "");
      }
      drawWaves(t);
    }

    const scene = runScene(svg, {
      paused: readIsoPaused(),
      viewBox: VB,
      loop: LOOP,
      // Card on the phone, QR side up, waves mid-ripple.
      stillAt: LAND_ON + 0.22,
      blur,
      render: (t, dt, ppu) => {
        pxPerUnit = ppu;
        render(t, dt);
      },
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
        aria-label="An NFC card hops onto a phone, flipping to its QR side, and the phone sends out tap waves before the card hops back."
      />
      <IsoMotionToggle paused={paused} />
    </div>
  );
}
