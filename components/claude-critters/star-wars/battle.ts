// The battle: the page turns to space, a title card, the moon and the destroyer drop in over the Claudes. The
// destroyer opens fire and lowers troopers on ropes, who talk; the nearest Claudes take up blades, the next
// join the rebels with blasters. The destroyer launches its interceptors, three fighters take them down in a
// dogfight, one runs the trench and the moon goes up, then the two left take the destroyer's engines. Then
// everyone cheers. `quietly` is the same story for reduced motion, without the flying.
import type { Point } from "@/components/claude-critters/hold";
import { react, type C } from "@/components/claude-critters/reactions";
import { BLADE, BOLT, cruiser, draw, fighter, INTERCEPTOR, REBEL, station } from "./art";
import { down as fall, type Hooks, type KillCfg } from "./kills";
import { craft, duel, fly, route, train, trail, where, type Craft } from "./sky";
import { TALL } from "@/components/claude-critters/engine";
import { EASE, feet, Stage, type Blade, type Gun, type Trooper } from "./stage";

export type Cfg = {
  ships: { scale: number; volleys: number; boltSpeed: number; miss: number };
  troopers: { count: number; drop: number; aim: number; chatter: number };
  jedi: { count: number; blade: "blue" | "green" | "both" };
  rebels: { count: number; aim: number };
  dogfight: { interceptors: number; pass: number; gap: number; bolt: number };
  finale: { flash: number; shake: number; ring: boolean; debris: number; apart: number };
  episode: { dim: number; bars: boolean; title: boolean; zoom: number };
  kills: KillCfg;
};

const LINES = {
  spot: ["Is that a moon? It has a dish.", "That ship is longer than the page."],
  hit: ["Ow!", "Hey!", "Not the hat!", "Rude."],
  jedi: ["Blades out.", "I’ll handle this.", "Stand behind me."],
  rebel: ["Rebels, with me!", "Cover the ones with blades!", "We brought blasters too."],
  deflect: ["Return to sender.", "Your aim, though.", "Missed."],
  fighters: ["Fighters, incoming!", "Here come the little ones.", "Heads down!"],
  ally: ["Air support!", "That’s our pilot!", "Who’s flying that?"],
  kill: ["Got one!", "Nice shot!", "Scratch one!"],
  run: ["Down the trench, go!", "Hit the little port!"],
  boom: ["WOOHOO!", "Did you see that?!", "Shipped it. Straight into the core."],
  back: ["It’s coming round again!", "The big one’s next!"],
  big: ["Two for two!", "Clean merge!", "And stay out!"],
  crash: ["That was close!", "Not on the lawn!", "Who parks like that?"],
  crashJedi: ["Saw that one coming.", "Blades are for bolts, not wrecks.", "Missed me."],
  crashRebel: ["Who’s cleaning that up?", "Shot down and dropped on us. Rude.", "Still counts as a kill."],
};
const TROOP = {
  land: ["Nobody move!", "Hands where we can see them!", "Stay right there, critters."],
  shoot: ["Hold still!", "Was that a hit?", "My visor’s fogging up.", "I had him, I swear."],
  blades: ["Nobody said they had blades!", "That’s not in the manual."],
  blasters: ["They brought blasters?!", "Since when do they shoot back?"],
  down: ["Ow, my armour!", "Tell my sergeant…", "Worth it."],
  flung: ["I’m filing a complaint!", "Not agaaain!"],
  flee: ["Fall back! Tactically!", "Every trooper for themselves!"],
};

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));

export async function battle(s: Stage, cfg: Cfg) {
  const W = innerWidth;
  const H = innerHeight;
  const small = W < 640;
  const px = Math.max(2, Math.round((small ? 3 : 4) * cfg.ships.scale * 1.25));
  const fpx = Math.max(2, Math.round((small ? 2 : 3) * cfg.ships.scale * 1.2));
  const top = Math.max(small ? 118 : 132, H * 0.14);
  const chat = (t: Trooper | undefined, lines: string[], p = cfg.troopers.chatter) => {
    if (t && s.r() < p) s.talk(t, s.pick(lines));
  };
  const someone = () => s.pick(s.live());

  await openingOf(s, cfg);
  if (!s.alive) return;
  s.holdEggs();
  const mine = s.live();

  // ——— 1. Out of hyperspace: the moon, then the cruiser over wherever the Claudes are ———
  const st = station(s.r);
  const sw = st.W * px;
  const sx = W - sw - Math.max(4, W * 0.04);
  const sy = Math.max(60, top - 2 * px);
  const stationEl = s.ship(draw(st.rows, px), sx, sy);
  s.jumpIn(stationEl, sx, sy, 1);
  const moon = { x: sx + st.body.x * px, y: sy + st.body.y * px, d: st.D * px };
  const port = { x: sx + st.port.x * px, y: sy + st.port.y * px };
  await s.wait(300);
  const cr = cruiser(s.r);
  const cw = cr.L * px;
  const ch = cr.H * px;
  const mids = mine.map((c) => c.cx).sort((a, b) => a - b);
  const mid = mids.length ? mids[Math.floor(mids.length / 2)] : W * 0.4;
  // On a phone there's no room beside the moon, so the cruiser holds station under it.
  const cx = clamp(mid - cw / 2, 10, small ? W - cw - 10 : sx - cw - 12);
  const cy = small ? sy + st.H * px + 4 : top + 10;
  const cruiserSvg = draw(cr.rows, px);
  const cruiserEl = s.ship(cruiserSvg, cx, cy);
  s.jumpIn(cruiserEl, cx, cy, -1, 520);
  const on = (q: [number, number]) => ({ x: cx + (q[0] + 0.5) * px, y: cy + (q[1] + 0.5) * px });
  await s.wait(900);
  s.say(someone(), s.pick(LINES.spot), "wide");
  await s.wait(500);

  const blades = new Map<string, Blade>();
  const arms = new Map<string, Gun>();
  // ——— 2. The cruiser opens fire ———
  const guns = cr.emitters.map((q) => on(q));
  let said = 0;
  for (let i = 0; i < cfg.ships.volleys; i++) {
    s.later(i * 260 + s.rand(0, 90), () => {
      const live = s.live();
      const c = live.length ? live[i % live.length] : undefined;
      const miss = !c || s.r() < cfg.ships.miss;
      const aim = c
        ? { x: c.cx + (miss ? s.pick([-1, 1]) * s.rand(28, 60) : s.rand(-6, 6)), y: c.cy + (miss ? 12 : s.rand(-4, 4)) }
        : { x: s.rand(W * 0.1, W * 0.9), y: s.rand(H * 0.5, H * 0.85) };
      s.bolt(guns[i % guns.length], aim, "green", cfg.ships.boltSpeed).then(() => {
        s.spark(aim, BOLT.green);
        if (c && !miss) s.hit(c, said++ < 2 && s.r() < 0.7 ? s.pick(LINES.hit) : undefined);
      });
    });
  }
  await s.wait(cfg.ships.volleys * 260 + 700);
  if (!s.alive) return;

  // ——— 3. Troopers down the ropes, each over a Claude, and talking ———
  const troops: Trooper[] = [];
  const n = cfg.troopers.count;
  for (let i = 0; i < n; i++) {
    const c = mine.length ? mine[i % mine.length] : undefined;
    const x = cx + cw * (n === 1 ? 0.5 : 0.14 + (0.6 * i) / (n - 1));
    // Each rope hangs from the hull right above it: the wedge is deeper at the stern than at the nose.
    const belly = cy + (cr.keelAt((x - cx) / px) + 0.5) * px + scrollY;
    const ground = c ? feet(c) : scrollY + H * 0.72;
    s.later(i * 200, () => troops.push(s.drop(x + scrollX, belly, ground, cfg.troopers.drop, c?.key)));
  }
  await s.wait(n * 200 + cfg.troopers.drop + 450);
  if (!s.alive) return;
  chat(troops[0], TROOP.land, 1);
  for (const t of troops) {
    const c = s.find(t.target);
    if (!c) continue;
    // Keep to its side of the Claude unless that walks it off the screen.
    const gap = s.rand(84, 130);
    const fits = (d: number) => c.cx + d * gap > 24 && c.cx + d * gap < W - 24;
    const want = t.x < c.x + 24 ? -1 : 1;
    const side = fits(want) ? want : -want;
    s.walk(t, c.x + 24 + side * gap).then(() => s.face(t, side > 0 ? -1 : 1));
  }
  await s.wait(1500);
  if (!s.alive) return;
  troops.forEach((t, i) =>
    s.later(i * 180, () => {
      const c = s.find(t.target);
      if (!t.alive || !c) return;
      if (i === 1) chat(t, TROOP.shoot);
      const miss = s.r() > cfg.troopers.aim;
      const aim = { x: c.cx + (miss ? s.rand(-40, 40) : 0), y: c.cy + (miss ? s.rand(-30, -14) : 0) };
      s.bolt(s.muzzle(t), aim, "red", 760).then(() => {
        s.spark(aim, BOLT.red);
        if (!miss) s.hit(c);
      });
    }),
  );
  await s.wait(n * 180 + 800);
  if (!s.alive) return;

  // ——— 4. The Claudes fight back: the nearest take up blades, the next join the rebels ———
  const near = (c: C) => Math.min(1e9, ...troops.filter((t) => t.alive).map((t) => Math.abs(t.x - (c.x + 24)) + Math.abs(t.y - feet(c))));
  const order = s.live().sort((a, b) => near(a) - near(b));
  const jedi = order.slice(0, cfg.jedi.count);
  const here = order.slice(jedi.length, jedi.length + cfg.rebels.count);
  jedi.forEach((c, i) => {
    s.dress(c.key);
    const color = cfg.jedi.blade === "both" ? (i % 2 ? BLADE.green : BLADE.blue) : BLADE[cfg.jedi.blade];
    blades.set(c.key, s.blade(c.key, color));
  });
  here.forEach((c, i) =>
    s.later(120 + i * 90, () => {
      s.dress(c.key, REBEL);
      arms.set(c.key, s.gun(c.key));
    }),
  );
  s.say(jedi[0], s.pick(LINES.jedi));
  // Too few on the screen: the nearest of the rest run in from the edges, already in their gear.
  const seen = new Set(order.map((c) => c.key));
  const away = (c: C) => Math.max(0, 110 - c.cy, c.cy - (H - 90)) + Math.max(0, -c.cx, c.cx - W);
  const far = s
    .everyone()
    .filter((c) => !seen.has(c.key))
    .sort((a, b) => away(a) - away(b))
    .slice(0, Math.max(0, cfg.rebels.count - here.length));
  const spots = room(
    far.length,
    order.length ? order.map((c) => c.y) : [scrollY + H * 0.7 - TALL],
    [...order.map((c) => ({ x: c.x + 24, y: c.y })), ...troops.filter((t) => t.alive).map((t) => ({ x: t.x, y: t.y - TALL }))],
  );
  let arrived = 0;
  far.forEach((c, i) => {
    const to = spots[i];
    const left = to.x - scrollX < W / 2;
    const edge = { x: left ? scrollX - 64 : scrollX + W + 16, y: to.y };
    const ms = clamp((Math.abs(to.x - edge.x) / 340) * 1000, 700, 1500);
    s.later(250 + i * 160, () => {
      s.dress(c.key, REBEL, "happy");
      arms.set(c.key, s.gun(c.key));
      s.callIn(c, edge, to, ms);
    });
    arrived = Math.max(arrived, 250 + i * 160 + ms + 60);
  });
  const rebels = [...here, ...far];
  s.later(Math.max(500, arrived), () => s.say(s.find(rebels[0]?.key), s.pick(LINES.rebel)));
  await s.wait(jedi.length || rebels.length ? Math.max(1000, arrived) : 0);
  if (!s.alive) return;

  // The firefight: troopers at whoever's nearest; blades send it back, rebels fire at the troopers.
  const defenders = () => [...jedi, ...rebels].map((c) => s.find(c.key)).filter((c): c is C => !!c);
  const nearest = (t: Trooper) => defenders().sort((a, b) => Math.abs(a.x + 24 - t.x) - Math.abs(b.x + 24 - t.x))[0];
  let returned = 0;
  let saidBlades = false;
  let saidBlasters = false;
  troops.forEach((t, i) =>
    s.later(i * 420, async () => {
      const d = nearest(t);
      if (!t.alive || !d) return;
      s.face(t, d.x + 24 < t.x ? -1 : 1);
      const from = s.muzzle(t);
      const b = blades.get(d.key);
      if (b) {
        const to = { x: d.cx + (d.cx < from.x ? 12 : -12), y: d.cy - 6 };
        await s.bolt(from, to, "red", 720);
        if (!s.alive) return;
        b.swing();
        s.spark(to, BOLT.red, 4, 10);
        if (!saidBlades) {
          saidBlades = true;
          chat(t, TROOP.blades, 1);
        }
        if (i % 2 === 0) {
          await s.bolt(to, s.middle(t), "red", 900);
          if (!s.alive) return;
          s.spark(s.middle(t), BOLT.red);
          s.fall(t);
          if (returned++ === 0) s.say(d, s.pick(LINES.deflect));
        } else void s.bolt(to, { x: to.x + (to.x < from.x ? 1 : -1) * 70, y: to.y - 110 }, "red", 900);
      } else {
        const hit = s.r() < cfg.troopers.aim;
        const to = { x: d.cx + (hit ? 0 : s.rand(-34, 34)), y: d.cy + (hit ? 0 : s.rand(-30, -14)) };
        await s.bolt(from, to, "red", 760);
        if (!s.alive) return;
        s.spark(to, BOLT.red);
        if (hit) s.hit(d);
      }
    }),
  );
  rebels.forEach((c, k) => {
    for (let j = 0; j < 2; j++)
      s.later(250 + k * 260 + j * 700, async () => {
        const g = arms.get(c.key);
        const targets = troops.filter((t) => t.alive);
        if (!g || !targets.length) return;
        const t = s.pick(targets);
        const me = s.find(c.key);
        if (me) s.turn(c.key, t.x < me.x + 24 ? -1 : 1);
        await s.wait(40);
        if (!s.alive) return;
        const from = g.muzzle();
        const hit = s.r() < cfg.rebels.aim;
        const m = s.middle(t);
        const to = hit ? m : { x: m.x + s.rand(-30, 30), y: m.y - s.rand(12, 30) };
        await s.bolt(from, to, "red", 900);
        if (!s.alive) return;
        s.spark(to, BOLT.red);
        if (hit && t.alive) {
          s.fall(t);
          chat(t, saidBlasters ? TROOP.down : TROOP.blasters, saidBlasters ? cfg.troopers.chatter : 1);
          saidBlasters = true;
        }
      });
  });
  await s.wait(Math.max(troops.length * 420, 250 + rebels.length * 260 + 700) + 1300);
  if (!s.alive) return;

  // Then each blade goes for whoever's left.
  const left = troops.filter((t) => t.alive);
  const bladeList = [...blades.values()];
  await Promise.all(
    bladeList.map(async (b, k) => {
      for (const t of left.filter((_, i) => i % bladeList.length === k)) {
        const c = s.find(b.key);
        if (!c || !t.alive) continue;
        const dir: 1 | -1 = t.x < c.x + 24 ? -1 : 1;
        const to = { x: t.x - 24 - dir * 46, y: c.y };
        const ms = Math.max(240, (Math.abs(to.x - c.x) / 420) * 1000);
        s.send(b.key, to, ms, dir);
        await s.wait(ms);
        if (!s.alive || !t.alive) continue;
        b.swing();
        await s.wait(110);
        s.spark(s.middle(t), BLADE.blue, 8, 18);
        chat(t, TROOP.flung, 0.6);
        s.fling(t, dir);
        await s.wait(420);
      }
    }),
  );
  if (!s.alive) return;
  const stragglers = troops.filter((t) => t.alive);
  chat(stragglers[0], TROOP.flee, 1);
  stragglers.forEach((t, i) => s.later(i * 90, () => s.flee(t)));
  await s.wait(400);

  // ——— 5. The cruiser launches its interceptors: out of the hangar, a strafing run, away ———
  const N = cfg.dogfight.interceptors;
  const hangar = on(cr.hangar);
  const cys = s
    .live()
    .map((c) => c.cy)
    .sort((a, b) => a - b);
  const low = clamp((cys.length ? cys[Math.floor(cys.length / 2)] : H * 0.6) - 90, H * 0.35, H * 0.78);
  s.say(someone(), s.pick(LINES.fighters), "wide");
  const bandits: Craft[] = [];
  for (let i = 0; i < N; i++)
    s.later(i * 340, () => {
      const b = craft(s, draw(INTERCEPTOR, fpx), false);
      bandits.push(b);
      const dir = i % 2 ? -1 : 1;
      const out = dir > 0 ? W + 90 : -90;
      const r = route(
        s,
        `M ${hangar.x} ${hangar.y} C ${hangar.x + dir * 30} ${hangar.y + 90}, ${W * (dir > 0 ? 0.25 : 0.75)} ${low + 50}, ${W / 2 + dir * W * 0.08} ${low} S ${out - dir * 140} ${H * 0.24}, ${out} ${H * 0.2}`,
      );
      fly(s, b, r, 1900, 0, 1, { scale: [0.5, 1] });
      [0.42, 0.56].forEach((k) =>
        s.later(1900 * k, () => {
          const c = s.pick(s.live());
          if (!c || !b.alive) return;
          const miss = s.r() < 0.6;
          const aim = { x: c.cx + (miss ? s.rand(-50, 50) : 0), y: c.cy + (miss ? s.rand(-20, 20) : 0) };
          s.bolt(where(b), aim, "green", 1100).then(() => {
            s.spark(aim, BOLT.green);
            if (!miss) s.hit(c);
          });
        }),
      );
    });
  await s.wait(N * 340 + 2000);
  if (!s.alive) return;

  // ——— 6. The dogfight ———
  const { pass, gap, bolt } = cfg.dogfight;
  const hi: [number, number] = [H * 0.16, H * 0.42];
  const lo: [number, number] = [H * 0.4, H * 0.66];
  const lane = (dir: 1 | -1, band: [number, number]) => route(s, lanePath(s, W, dir, band, 0));
  const praise = () => s.r() < 0.6 && s.say(someone(), s.pick(LINES.kill), "happy");
  const hooks: Hooks = {
    px: fpx,
    // Down beside the Claude nearest where it was heading, if one is below it and ahead; one with a blade or a
    // blaster first.
    land: (from, dir) => {
      // Short of the Claude by enough that the fireball doesn't swallow it, and only ever ahead of where the
      // fighter was hit, the way it was going.
      const off = cfg.kills.crash * 0.65 + 34;
      const want = from.x + dir * 220;
      const ahead = (c: C) => (c.cx - dir * off - from.x) * dir;
      const score = (c: C) => Math.abs(c.cx - want) - (blades.has(c.key) || arms.has(c.key) ? 140 : 0);
      const c = s
        .live()
        .filter((c) => c.cy > from.y + 80 && ahead(c) >= 90 && ahead(c) <= Math.max(320, W * 0.4))
        .sort((a, b) => score(a) - score(b))[0];
      return c ? { x: c.cx - dir * off, y: c.cy + 12 } : { x: want, y: H * 0.84 };
    },
    landed: (at) => {
      const d = (c: C) => Math.hypot(c.cx - at.x, c.cy - at.y);
      const c = s.live().sort((a, b) => d(a) - d(b))[0];
      if (!c || d(c) > 160) return;
      const jedi = blades.get(c.key);
      if (jedi) {
        jedi.swing();
        s.say(c, s.pick(LINES.crashJedi), "happy");
        return;
      }
      const lines = arms.has(c.key) ? LINES.crashRebel : LINES.crash;
      react({ key: c.key, face: "wide", arms: true, move: "jump", ms: 1200, ...(s.r() < 0.8 && { say: s.pick(lines) }) });
    },
  };
  const down = (c: Craft, at: Point) => fall(s, c, at, cfg.kills, hooks);
  const at = () => clamp(cfg.kills.hitAt + s.rand(-0.07, 0.07), 0.25, 0.85);
  const allies = Array.from({ length: 3 }, () => craft(s, draw(fighter(), fpx)));
  const leader = allies[0];
  /** The fighters come in: a fly-by in formation. */
  const arrive = () => {
    s.say(someone(), s.pick(LINES.ally), "happy");
    const ys = [s.rand(hi[0], hi[1]), s.rand(hi[0], hi[1]), s.rand(hi[0], hi[1]), s.rand(hi[0], hi[1])];
    allies.forEach((a, i) =>
      s.later(i * 130, () => {
        const dy = [0, -30, 30][i];
        const [y0, y1, y2, y3] = ys.map((y) => y + dy);
        fly(s, a, route(s, `M -420 ${y0} L -40 ${y0} C ${W * 0.3} ${y1}, ${W * 0.62} ${y2}, ${W + 40} ${y3} L ${W + 420} ${y3}`), pass * 0.85);
      }),
    );
    return s.wait(pass * 0.85 + 260);
  };
  /** One pass: `hunter` behind `prey` across the screen, and the prey goes down. */
  const kill = async (hunter: Craft, prey: Craft, dir: 1 | -1, band: [number, number]) => {
    duel(s, hunter, prey, { shots: 2 + Math.floor(s.r() * 2), end: "kill", color: "red", speed: bolt, at: at(), down, killed: praise });
    train(s, [prey, hunter], lane(dir, band), pass, gap);
    await s.wait(pass + 200);
  };

  await arrive();
  const [, w1, w2] = allies;
  let dir: 1 | -1 = -1;
  let hurt = false;
  let i = 0;
  while (i < bandits.length && s.alive) {
    if (!hurt && i >= 2) {
      // One gets on a wingman's tail, and the leader gets on its.
      hurt = true;
      const b = bandits[i++];
      duel(s, b, w2, {
        shots: 2,
        end: "hurt",
        color: "green",
        speed: bolt,
        at: 0.32,
        hurt: () => {
          s.later(pass * 0.6, trail(s, w2));
          s.say(someone(), "They hit one! It’s peeling off.", "wide");
        },
      });
      duel(s, leader, b, { shots: 2, end: "kill", color: "red", speed: bolt, at: 0.66, down, killed: praise });
      train(s, [w2, b, leader], lane(dir, lo), pass, gap);
      await s.wait(pass + 200);
      dir = -dir as 1 | -1;
      continue;
    }
    const a = bandits[i++];
    const b = bandits[i++];
    const second = hurt ? leader : w2;
    const both = [kill(w1, a, dir, hi)];
    if (b) both.push(s.wait(260).then(() => kill(second, b, -dir as 1 | -1, lo)));
    await Promise.all(both);
    dir = -dir as 1 | -1;
  }

  // Let the last one finish going down before the run.
  await s.wait(cfg.kills.fall);
  if (!s.alive) return;

  // ——— 7. The run on the station: in low, smaller as it goes, into the trench, the camera pushing in ———
  s.say(someone(), s.pick(LINES.run), "wide");
  const runIn = { x: moon.x - moon.d * 0.56 - 6, y: port.y };
  fly(s, leader, route(s, `M -80 ${H * 0.7} C ${W * 0.3} ${H * 0.78}, ${runIn.x - 160} ${runIn.y + 40}, ${runIn.x} ${runIn.y}`), 1600, 0, 1, {
    easing: "cubic-bezier(0.3, 0, 0.6, 1)",
    scale: [1, 0.6],
  });
  // A phone has less room, so the push is gentler there.
  const zoom = Math.min(cfg.episode.zoom, small ? 1.6 : Infinity);
  if (zoom > 1) push(s, moon, zoom, 1500);
  await s.wait(1650);
  if (!s.alive) return;
  const nose = { x: runIn.x + 10, y: runIn.y };
  await torpedo(s, nose, port);
  if (!s.alive) return;
  const glow = glint(s, port);
  s.anim(stationEl.firstElementChild!, [0, 1.5, -1.5, 1, -1, 0].map((m) => ({ transform: `translate(${m}px, ${-m * 0.5}px)` })), { duration: 420, easing: "linear" });
  fly(s, leader, route(s, `M ${runIn.x} ${runIn.y} C ${runIn.x + moon.d * 0.6} ${runIn.y + 10}, ${moon.x + moon.d * 0.6} ${moon.y - moon.d * 0.2}, ${W + 80} ${Math.max(40, sy - 70)}`), 1000, 0, 1, {
    easing: "cubic-bezier(0.5, 0, 0.75, 0)",
    scale: [0.6, 0.9],
  });
  s.anim(leader.body, [{ scale: "1 1" }, { scale: "1 -1", offset: 0.5 }, { scale: "1 1" }], { duration: 700, delay: 350, easing: "ease-in-out" });
  await s.wait(460);
  if (!s.alive) return;
  glow.remove();
  s.boom(moon, moon.d, cfg.finale);
  s.later(110, () => stationEl.remove());
  s.live()
    .slice(0, 2)
    .forEach((c, i) => s.later(i * 200, () => s.say(c, s.pick(LINES.boom), "happy")));

  await s.wait(1000);
  if (!s.alive) return;
  pull(s, 900);
  await s.wait(700);
  if (!s.alive) return;

  // ——— 8. The cruiser goes up too ———
  // The two still flying take its engines from behind.
  s.say(someone(), s.pick(LINES.back), "wide");
  const stern = on(cr.stern);
  [leader, allies[1]].forEach((a, i) => {
    const dy = i ? 26 : -6;
    fly(s, a, route(s, `M -140 ${stern.y + dy} L -40 ${stern.y + dy} C ${stern.x - 150} ${stern.y + dy}, ${stern.x - 50} ${stern.y + dy - 20}, ${cx + cw * 0.3} ${cy - 60 + dy} S ${W * 0.8} ${H * 0.08}, ${W + 140} ${H * 0.05}`), 1800);
    [0.2, 0.27, 0.34].forEach((k) =>
      s.later(1800 * k + i * 60, () => {
        const to = { x: stern.x + s.rand(-4, 10), y: stern.y + s.rand(-10, 8) };
        s.bolt(where(a), to, "red", 1500).then(() => s.spark(to, BOLT.red, 7, 14));
      }),
    );
  });
  await s.wait(1800 * 0.38 + 200);
  if (!s.alive) return;
  await wreck(s, cfg, { el: cruiserEl, svg: cruiserSvg, x: cx, y: cy, w: cw, h: ch }, 0.06);
  if (!s.alive) return;

  // ——— 9. Everyone cheers. Codex and the swift come back for it ———
  await s.wait(500);
  if (!s.alive) return;
  s.release();
  s.live().forEach((c, i) =>
    s.later(i * 70, () => {
      const line = i < 3 ? s.pick(i ? LINES.boom : LINES.big) : undefined;
      react({ key: c.key, face: "happy", arms: true, move: "jump", ms: 1800, ...(line && { say: line }) });
    }),
  );
  await s.wait(3000);
  if (!s.alive) return;
  await closingOf(s);
  await s.finish();
}

/** `n` spots on the rows the Claudes stand on, each as far as it can be from everyone already there. */
function room(n: number, rows: number[], taken: Point[]) {
  const W = innerWidth;
  const out: Point[] = [];
  const at = [...taken];
  const ys = [...new Set(rows.map((y) => Math.round(y)))];
  for (let i = 0; i < n; i++) {
    let best = { x: scrollX + W / 2 - 24, y: ys[0] };
    let score = -1;
    for (const y of ys)
      for (let x = scrollX + Math.max(24, W * 0.07); x <= scrollX + W - 48 - Math.max(24, W * 0.07); x += 32) {
        const d = Math.min(1e6, ...at.map((p) => Math.abs(p.x - (x + 24)) + Math.abs(p.y - y) * 2));
        if (d > score) {
          score = d;
          best = { x, y };
        }
      }
    out.push(best);
    at.push({ x: best.x + 24, y: best.y });
  }
  return out;
}

/** Across the screen from off one side to off the other, wandering in `band`, with straight run-ins off
 * screen so a craft can start or end a chase out of sight. */
function lanePath(s: Stage, W: number, dir: 1 | -1, band: [number, number], dy: number) {
  const y = () => s.rand(band[0], band[1]) + dy;
  const [a, e0, e1, b] = dir > 0 ? [-420, -40, W + 40, W + 420] : [W + 420, W + 40, -40, -420];
  const ya = y();
  const yd = y();
  return `M ${a} ${ya} L ${e0} ${ya} C ${W * (dir > 0 ? 0.3 : 0.7)} ${y()}, ${W * (dir > 0 ? 0.62 : 0.38)} ${y()}, ${e1} ${yd} L ${b} ${yd}`;
}

/** Pushes the camera in on `at`, keeping it a little above the middle of the screen. */
function push(s: Stage, at: Point, zoom: number, ms: number) {
  s.cam.style.transformOrigin = `${at.x}px ${at.y}px`;
  const to = `translate(${innerWidth / 2 - at.x}px, ${innerHeight * 0.42 - at.y}px) scale(${zoom})`;
  s.anim(s.cam, [{ transform: "none" }, { transform: to }], { duration: ms, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
}
function pull(s: Stage, ms: number) {
  const m = getComputedStyle(s.cam).transform;
  if (m === "none") return;
  s.cam.getAnimations().forEach((a) => a.cancel());
  s.anim(s.cam, [{ transform: m }, { transform: "none" }], { duration: ms, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
}

function torpedo(s: Stage, from: Point, to: Point) {
  const el = document.createElement("div");
  el.className = "sw-torpedo";
  s.cam.append(el);
  const a = s.anim(el, [
    { transform: `translate(${from.x}px, ${from.y}px) scale(1)` },
    { transform: `translate(${to.x}px, ${to.y}px) scale(0.6)` },
  ], { duration: 420, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" });
  return a.finished.then(
    () => void el.remove(),
    () => void el.remove(),
  );
}

/** The weak spot catching the light. */
function glint(s: Stage, at: Point, ms = 420) {
  const el = document.createElement("div");
  el.className = "sw-glint";
  el.style.translate = `${at.x}px ${at.y}px`;
  s.cam.append(el);
  s.anim(el, [{ opacity: 0, scale: "0.4" }, { opacity: 1, scale: "1.3", offset: 0.4 }, { opacity: 0, scale: "0.8" }], { duration: ms, easing: "ease-out", fill: "forwards" });
  return el;
}

/** Blasts running along the hull from `from` (0 at the stern, 1 at the nose), then it breaks in two and the
 * halves fall apart as the big one goes off. */
async function wreck(s: Stage, cfg: Cfg, ship: { el: HTMLElement; svg: string; x: number; y: number; w: number; h: number }, from: number) {
  for (let i = 0; i < 6 && s.alive; i++) {
    const k = clamp(from + (i % 2 ? 1 : -1) * (0.04 + i * 0.07), 0.05, 0.95);
    s.boom({ x: ship.x + ship.w * k, y: ship.y + ship.h * s.rand(0.35, 0.72) }, s.rand(26, 44), { flash: 0, shake: 3, ring: false, debris: 4 });
    s.shudder(ship.el);
    await s.wait(s.rand(170, 260));
  }
  if (!s.alive) return;
  const cut = ship.w * s.rand(0.42, 0.58);
  ship.el.remove();
  for (const side of [-1, 1]) {
    const half = s.ship(ship.svg, ship.x, ship.y);
    (half.firstElementChild as HTMLElement).style.clipPath = side < 0 ? `inset(0 ${ship.w - cut}px 0 0)` : `inset(0 0 0 ${cut}px)`;
    half.style.transformOrigin = `${cut}px ${ship.h / 2}px`;
    s.anim(half, [
      { transform: `translate(${ship.x}px, ${ship.y}px) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${ship.x + side * s.rand(40, 70)}px, ${ship.y + s.rand(70, 120)}px) rotate(${side * s.rand(10, 18)}deg)`, opacity: 0 },
    ], { duration: cfg.finale.apart, easing: "cubic-bezier(0.3, 0, 0.6, 1)", fill: "forwards" }).finished.then(() => half.remove(), () => {});
  }
  s.boom({ x: ship.x + cut, y: ship.y + ship.h / 2 }, ship.w * 0.5, { ...cfg.finale, flash: cfg.finale.flash * 0.6 });
  s.live()
    .slice(0, 2)
    .forEach((c, i) => s.later(250 + i * 200, () => s.say(c, s.pick(LINES.big), "happy")));
}

/** The page goes to space, the bars come in, and the title holds a moment. */
async function openingOf(s: Stage, cfg: Cfg) {
  const space = document.createElement("div");
  space.className = "sw-space";
  for (let i = 0; i < 140; i++) {
    const star = document.createElement("div");
    star.className = "sw-stars";
    const big = s.r() < 0.12 ? 2 : 1;
    star.style.cssText += `;width:${big}px;height:${big}px;transform:translate(${s.rand(0, innerWidth)}px, ${s.rand(0, innerHeight)}px);background:oklch(${s.rand(0.75, 1)} 0.02 ${s.rand(200, 280)})`;
    space.append(star);
  }
  s.sky.prepend(space);
  s.anim(space, [{ opacity: 0 }, { opacity: cfg.episode.dim }], { duration: 700, easing: "ease-out", fill: "forwards" });
  if (cfg.episode.bars)
    for (const at of ["top", "bottom"]) {
      const bar = document.createElement("div");
      bar.className = "sw-bar";
      bar.dataset.at = at;
      s.front.append(bar);
      s.anim(bar, [{ translate: at === "top" ? "0 -100%" : "0 100%" }, { translate: "0 0" }], { duration: 600, easing: EASE, fill: "forwards" });
    }
  await s.wait(700);
  if (cfg.episode.title && s.alive) {
    const title = document.createElement("div");
    title.className = "sw-title";
    title.textContent = "Meanwhile, high above the homepage…";
    s.front.append(title);
    s.anim(title, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3000, easing: "ease-in-out", fill: "forwards" });
    await s.wait(3100);
    title.remove();
  }
}
async function closingOf(s: Stage) {
  const space = s.sky.querySelector(".sw-space");
  if (space) s.anim(space, [{ opacity: getComputedStyle(space).opacity }, { opacity: 0 }], { duration: 700, easing: "ease-out", fill: "forwards" });
  s.front.querySelectorAll<HTMLElement>(".sw-bar").forEach((bar) =>
    s.anim(bar, [{ translate: "0 0" }, { translate: bar.dataset.at === "top" ? "0 -100%" : "0 100%" }], { duration: 500, easing: "ease-in", fill: "forwards" }),
  );
  await s.wait(600);
}

/** Reduced motion: the same story told in fades. Nothing flies, nothing flashes, nobody jumps. */
export async function quietly(s: Stage, cfg: Cfg) {
  const W = innerWidth;
  const px = W < 640 ? 3 : 4;
  const st = station(s.r);
  const sx = W - st.W * px - Math.max(4, W * 0.04);
  const fade = (el: Element, to: number, ms = 500) => s.anim(el, [{ opacity: to ? 0 : 1 }, { opacity: to }], { duration: ms, easing: "ease-out", fill: "forwards" });
  s.holdEggs();
  const stationEl = s.ship(draw(st.rows, px), sx, 70);
  const cr = cruiser(s.r);
  const cruiserEl = s.ship(draw(cr.rows, px), 12, 96);
  fade(stationEl, 1);
  fade(cruiserEl, 1);
  const mine = s.live();
  s.say(mine[0], s.pick(LINES.spot));
  await s.wait(1400);
  const troops = mine.slice(0, cfg.troopers.count).map((c, i) => {
    const t = s.trooper(c.x + 24 + (i % 2 ? -110 : 110), feet(c), i % 2 ? 1 : -1);
    fade(t.el, 1);
    return t;
  });
  if (troops[0]) s.talk(troops[0], s.pick(TROOP.land));
  await s.wait(1600);
  mine.slice(0, cfg.jedi.count).forEach((c, i) => {
    s.dress(c.key);
    s.blade(c.key, i % 2 ? BLADE.green : BLADE.blue);
  });
  const here = mine.slice(cfg.jedi.count, cfg.jedi.count + cfg.rebels.count);
  const seen = new Set(mine.map((c) => c.key));
  const far = s
    .everyone()
    .filter((c) => !seen.has(c.key))
    .slice(0, Math.max(0, cfg.rebels.count - here.length));
  const spots = room(far.length, mine.length ? mine.map((c) => c.y) : [scrollY + innerHeight * 0.7 - TALL], mine.map((c) => ({ x: c.x + 24, y: c.y })));
  here.forEach((c) => {
    s.dress(c.key, REBEL);
    s.gun(c.key);
  });
  // The rest are simply there: no walking in.
  far.forEach((c, i) => {
    const edge = { x: spots[i].x, y: spots[i].y };
    s.dress(c.key, REBEL);
    s.gun(c.key);
    s.callIn(c, edge, spots[i], 0);
  });
  s.say(mine[0], s.pick(LINES.jedi));
  await s.wait(1600);
  troops.forEach((t) => fade(t.el, 0));
  fade(stationEl, 0, 900);
  await s.wait(900);
  fade(cruiserEl, 0, 900);
  await s.wait(900);
  s.release();
  mine.slice(0, 3).forEach((c, i) => s.say(c, s.pick(i ? LINES.boom : LINES.big), "happy"));
  await s.wait(2200);
  await s.finish();
}
