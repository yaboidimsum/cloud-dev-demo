// Type "Star Wars" into the notch, on its own, and the Claudes are attacked from orbit: a moon with a dish
// and the fleet's flagship drop out of hyperspace, troopers come down on ropes, the Claudes fight back with
// blades and blasters, three fighters win the sky, and both the moon and the flagship go up. About 50s.
// Decided in plans/star-wars-decision.md.
import { isOut, SUMMON } from "../summon";
import { battle, quietly, type Cfg } from "./battle";
import { Stage } from "./stage";
import "./star-wars.css";

/** The same seed draws the same station and plays the same battle: this one was tuned and checked. */
const SEED = 7;
const SPEED = 1.05;
const CFG: Cfg = {
  ships: { scale: 0.7, volleys: 8, boltSpeed: 900, miss: 0.35 },
  troopers: { count: 6, drop: 900, aim: 0.4, chatter: 0.6 },
  jedi: { count: 3, blade: "both" },
  rebels: { count: 4, aim: 0.5 },
  dogfight: { interceptors: 4, pass: 1700, gap: 0.14, bolt: 1400 },
  kills: { hitAt: 0.6, size: 1, spin: 900, drift: 1, fall: 1150, turns: 2, crash: 64 },
  finale: { flash: 0.7, shake: 5, ring: true, debris: 20, apart: 1600 },
  episode: { dim: 0.92, bars: true, title: true, zoom: 2.2 },
};

/** Lets the Claudes out if they aren't: Home's icon on Home, the troupe anywhere else. */
async function summon() {
  if (document.querySelector("[data-claude]")) return;
  const icon = document.querySelector<HTMLButtonElement>('button[aria-label^="Claude."]');
  if (icon) icon.click();
  else if (!isOut()) dispatchEvent(new CustomEvent(SUMMON, { detail: { x: scrollX + innerWidth / 2, y: scrollY + 120 } }));
  else return;
  await new Promise((r) => setTimeout(r, 1400));
}

let stage: Stage | null = null;
let runs = 0;
/** Asked again while it plays, it starts over. */
export async function starWars() {
  const my = ++runs;
  stage?.stop();
  stage = null;
  await summon();
  if (my !== runs) return;
  const s = new Stage(SEED, SPEED);
  stage = s;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    await (still ? quietly(s, CFG) : battle(s, CFG));
  } catch (e) {
    console.error(e);
    s.stop();
  }
}
