"use client";

// /agent-playground: the house from the street. You see the Claudes
// through their windows, a window goes dark when its room empties, and tapping one takes you inside.
import { useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { reach } from "@/components/claude-critters/outfits";
import { CodexWalker } from "./codex";
import { Actions, climb, flight, section, STACK, Toy, where, type Section } from "./condo";
import { CozyFacade, headroom, plan as cozyPlan, type Front } from "./cozy";
import { Furniture, Lights, Sky, Snow, SEATS_AT, Sprite, Tree, WINDOW, Window } from "./decor";
import { clean, type HouseConfig } from "./house-config";
import { SAVED } from "./saved-house";
import { at, EVENTS, ROOMS, status, TUNE, upstairs, useHouse, type Act, type Agent, type EventId, type HouseEvent, type Room, type Said, type Spot } from "./house";
import { usePals } from "./pals";
import { Talk, type Speaker } from "./talk";
import { legs, RoomLabel, Walker, type Pt, type Route } from "./walker";

type Rect = { x: number; y: number; w: number; h: number };
/** Everything Codex and the swift (./pals.tsx) can see of the street. Positions in the building's box unless they say otherwise. */
export type Scene = {
  L: Section;
  F: Front;
  u: number;
  /** The whole stage's width, and where the building starts in it. */
  W: number;
  Wb: number;
  bx: number;
  height: number;
  E: HouseEvent;
  xmas: boolean;
  still: boolean;
  house: HouseConfig;
  agents: Agent[];
  said: Said[];
  act: (a: Act) => void;
  tap: (key: string) => void;
  look: string | null;
};
/** One room close up, to draw into. Positions in the panel. */
export type View = { room: Room; u: number; W: number; H: number; floor: number; cx: number; door: Pt; speed: number; still: boolean; seat: (r: Room, i: number) => { x: number; y: number; face: 1 | -1 } };
/** A place of their own to look into, like the rooms: Codex's attic. */
export type Extra = { id: string; rect: Rect; label: string; name: string; status: string; render: (v: { u: number; W: number; H: number; floor: number; cx: number; still: boolean }) => { node: ReactNode; speakers?: Speaker[]; bg?: string } };
export type Pals = {
  /** Behind the front wall, seen through the windows. */
  inside?: ReactNode;
  /** In front of the house: the roof, the porch, the street. */
  front?: ReactNode;
  said?: Said[];
  /** In the whole stage's coordinates. */
  speakers?: Speaker[];
  room?: (v: View) => { node?: ReactNode; speakers?: Speaker[] };
  extras?: Extra[];
};

/** The front of the house: a window for each room but the terrace, and the front door. */
function front(L: Section) {
  const u = L.u;
  const win = (room: Room) => {
    const { f } = where(room);
    const w = Math.min(L.UW - 14 * u, 64 * u);
    if (room === "lobby") return { x: L.unit(0) + 28 * u, y: L.feet(f) - 30 * u, w: L.UW - 34 * u, h: 27 * u };
    return { x: L.center(room) - w / 2, y: L.feet(f) - 30 * u, w, h: 27 * u };
  };
  const door = { x: L.unit(0) + 7 * u, y: L.feet(0) - 26 * u, w: 16 * u, h: 26 * u };
  const terrace = { x: L.unit(1), y: L.top(3), w: L.UW + L.T, h: L.H - L.slab };
  return { win, door, terrace };
}

/** The house the street shows unless it's handed one: the config last saved from the house lab. */
const HOUSE = clean(SAVED);

/**
 * The height the page holds for the house before the browser has measured it: .ap-room in playground.css, which
 * works the same out from the width with container units. Never less than the house needs; any extra is sky.
 */
function room(W: number) {
  const wb = W >= 600 ? Math.min(W - 144, 600) : W - 24;
  return Math.max(520, Math.floor((520 + (wb - 388) * 0.284) / 2) * 2);
}

/** Whether the site is in dark mode, following the class the theme toggle sets on <html>. */
function useDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setDark(el.classList.contains("dark"));
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);
  return dark;
}

/** In the lab, `onHouse` makes the whole house one button (a new seed) and hides the street's own controls. */
/** The house's geometry, with the hatch under the middle of the main gable. */
function withHatch(L: Section, house: HouseConfig): Section {
  // Under the middle of the main gable, kept inside the games room.
  const g = L.center("games");
  const x = Math.min(g + L.UW / 2 - 6 * L.u, Math.max(g - L.UW / 2 + 6 * L.u, cozyPlan(house, L).main.cx));
  return { ...L, seat: (room: Room, i: number) => (room === "games" && i === 2 ? { x, y: L.feet(3), f: 3, up: 0, face: 1 as const } : L.seat(room, i)) };
}

export default function Street({ event: id, house = HOUSE, onHouse }: { event: EventId; house?: HouseConfig; onHouse?: () => void }) {
  const E = EVENTS[id];
  const xmas = id === "christmas";
  const still = !!useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const wide = W >= 600;
  const side = wide ? 72 : 12;
  const Wb = Math.max(0, Math.min(W - 2 * side, 600));
  const u = 2;
  const dark = useDark();
  // The sky grows to fit whatever roof the house has.
  const fit = Math.max((wide ? 40 : 34) * u, Math.ceil(headroom(house, section(Wb, u, 0, 40)) / u) * u + 10 * u);
  const sky = Math.max(fit, room(W) - section(Wb, u, 0, 40).bottom - 28 * u);
  const L = useMemo(() => withHatch(section(Wb, u, sky, 40), house), [Wb, sky, house]);
  const F = useMemo(() => front(L), [L]);
  const bx = (W - Wb) / 2;
  const height = L.bottom + 28 * u;
  const now = useRef(L);
  now.current = L;
  const life = useHouse((a, to) => (still ? 0 : climb(now.current, { room: a.room, seat: a.seat }, to).ms), E);
  const { agents, said, food, presents } = life;
  // Everyone the house can see: Codex up in its attic isn't in any room.
  const down = agents.filter((a) => !upstairs(a));

  // Looking in at one room. `look` holds it through the closing animation; `shown` is whether it's open.
  const [look, setLook] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  const shut = useRef<number>(0);
  const open = (room: string, el: HTMLButtonElement) => {
    clearTimeout(shut.current);
    opener.current = el;
    setLook(room);
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  };
  const close = () => {
    setShown(false);
    // Focus goes back to the window it came from, once the street is no longer inert.
    shut.current = window.setTimeout(() => {
      setLook(null);
      requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
    }, still ? 0 : 220);
  };
  useEffect(() => {
    if (!look) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  useLayoutEffect(() => {
    const el = box.current!;
    const read = () => setW(el.clientWidth);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const pals = usePals({ L, F, u, W, Wb, bx, height, E, xmas, still, house, agents, said, act: life.act, tap: life.tap, look });
  const extra = pals.extras?.find((x) => x.id === look) ?? null;
  const rect = (room: string) => pals.extras?.find((x) => x.id === room)?.rect ?? (room === "terrace" ? F.terrace : F.win(room as Room));
  const origin = look ? rect(look) : null;
  return (
    <div>
      <div ref={box} className="ap-street w-full">
        {W === 0 && <div aria-hidden="true" className="ap-room" />}
        {W > 0 && (
          <div className="ap-house relative isolate w-full overflow-hidden rounded-2xl shadow-[var(--elevation-raised)] select-none" style={{ height }}>
            <div inert={!!look}>
              <Sky event={id} snow={TUNE.snow} className="inset-0">
                <span className={`absolute rounded-full ${xmas ? "bg-[oklch(0.95_0.04_95)] shadow-[0_0_24px_oklch(0.95_0.04_95/0.5)]" : "bg-[oklch(0.93_0.12_95)] dark:bg-[oklch(0.95_0.04_95)]"}`} style={{ right: wide ? 40 : 24, top: 16, width: 22, height: 22 }} />
              </Sky>

              {/* The street */}
              <div aria-hidden="true" className="absolute inset-x-0 bg-[var(--pavement)]" style={{ top: L.bottom, height: 8 * u }} />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-[var(--street)]" style={{ top: L.bottom + 8 * u }} />
              <div aria-hidden="true" className="absolute inset-x-0 bg-[repeating-linear-gradient(to_right,oklch(0.85_0.12_90)_0_24px,transparent_24px_48px)]" style={{ top: L.bottom + 18 * u, height: u }} />
              {xmas && <div aria-hidden="true" className="absolute inset-x-0 bg-[oklch(0.98_0.008_250)]" style={{ top: L.bottom, height: 3 * u, borderRadius: "2px 2px 0 0" }} />}
              {wide && (
                <>
                  <Lamp x={bx - 40} y={L.bottom + 4 * u} night={xmas} />
                  <div aria-hidden="true" className="absolute" style={{ left: bx + Wb + 4, top: L.bottom + 5 * u - 17 * 4 }}>
                    {xmas ? <Tree unit={4} /> : <Sprite rows={BUSH} unit={4} />}
                  </div>
                </>
              )}

              <div data-building className="absolute top-0" style={{ left: bx, width: Wb, height: L.bottom }}>
                {/* Inside, behind the front wall: every room, the stairs, the Claudes */}
                <Inside L={L} E={E} agents={down} food={food} presents={presents} />
                {agents.map((a) => {
                  const s = L.seat(a.room, a.seat);
                  return (
                    // Up the hatch: Codex fades out at the top of the games room and back in when it comes down.
                    <div key={a.key} data-agent={a.key} className={a.key === "codex" ? "transition-opacity duration-200 ease-out" : "contents"} style={a.key === "codex" ? { opacity: upstairs(a) && !a.walking ? 0 : 1 } : undefined}>
                      {a.key === "codex" ? (
                        <CodexWalker a={a} u={u} spot={s} face={s.face} plan={(from, to) => climb(now.current, from, to)} event={id} label={a.name} />
                      ) : (
                        <Walker a={a} u={u} spot={s} face={s.face} plan={(from, to) => climb(now.current, from, to)} event={id} said={said} width={Wb} bubbles={false} label={a.name} />
                      )}
                    </div>
                  );
                })}
                <div className="pointer-events-none absolute inset-0" style={{ zIndex: 805 }}>
                  {pals.inside}
                </div>
                <Toy L={L} snow={xmas} players={at(down, "terrace").map((p) => p.seat)} />
                <CozyFacade cfg={house} L={L} F={F} xmas={xmas} dark={dark} lit={Object.fromEntries(ROOMS.map((r) => [r, at(down, r).length > 0]))} />
                <div className="pointer-events-none absolute inset-0" style={{ zIndex: 930 }}>
                  {pals.front}
                </div>
                {pals.extras?.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    aria-label={x.label}
                    onClick={(e) => open(x.id, e.currentTarget)}
                    className="absolute cursor-pointer rounded-[2px] transition-[background-color] duration-150 ease-out before:absolute before:-inset-2 hover:bg-[oklch(0.95_0.08_90/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{ left: x.rect.x, top: x.rect.y, width: x.rect.w, height: x.rect.h, zIndex: 950 }}
                  />
                ))}
                {onHouse ? (
                  <button type="button" aria-label="Draw a new house" onClick={onHouse} className="absolute -inset-x-24 inset-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ zIndex: 950 }} />
                ) : (
                  ROOMS.map((room) => {
                  const r = rect(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      aria-label={`Look in the ${E.rooms[room].name.toLowerCase()}: ${status(room, down, food, presents, E)}`}
                      onClick={(e) => open(room, e.currentTarget)}
                      className="absolute cursor-pointer rounded-[2px] transition-[background-color] duration-150 ease-out before:absolute before:inset-y-0 before:left-1/2 before:w-11 before:-translate-x-1/2 hover:bg-[oklch(0.95_0.08_90/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      style={{ left: r.x, top: r.y, width: r.w, height: r.h, zIndex: 950 }}
                    />
                  );
                  })
                )}
              </div>
              <Talk
                said={[...said, ...(pals.said ?? [])]}
                width={W}
                speakers={[
                  ...down.filter((a) => !a.walking).map((a) => {
                    const p = L.seat(a.room, a.seat);
                    const codex = a.key === "codex";
                    return { key: a.key, name: a.name, x: bx + p.x, top: p.y - 10 * u - (codex ? 0 : reach(a.look.outfit)) * u, dir: SEATS_AT[a.room][a.seat].x < 0 ? (-1 as const) : (1 as const), codex };
                  }),
                  ...(pals.speakers ?? []),
                ]}
              />
              {xmas && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ zIndex: 940 }}>
                  <Snow amount={TUNE.snow * 0.5} />
                </div>
              )}
            </div>

            {look && origin && extra && (
              <Extra1 x={extra} W={W} H={height} close={close} shown={shown} still={still} said={[...said, ...(pals.said ?? [])]} origin={{ x: bx + origin.x + origin.w / 2, y: origin.y + origin.h / 2, scale: origin.w / W }} />
            )}
            {look && origin && !extra && (
              <Inside1
                pals={pals}
                room={look as Room}
                E={E}
                W={W}
                H={height}
                agents={down}
                said={said}
                food={food}
                presents={presents}
                tap={life.tap}
                close={close}
                shown={shown}
                still={still}
                origin={{ x: bx + origin.x + origin.w / 2, y: origin.y + origin.h / 2, scale: origin.w / W }}
                step={(d) => {
                  const i = (ROOMS.indexOf(look as Room) + d + ROOMS.length) % ROOMS.length;
                  setLook(ROOMS[i]);
                }}
              />
            )}
          </div>
        )}
      </div>
      {!onHouse && (
        <>
          <Actions E={E} act={life.act} />
          <p className="mt-3 text-sm text-muted-foreground">Tap a window to look in.</p>
        </>
      )}
    </div>
  );
}

const BUSH = ["...gggg...", ".gggggggg.", "gggggggggg", "gggggGgggg", ".gggggggg.", "...mmmm...", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "....mm....", "...mmmm..."];

function Lamp({ x, y, night }: { x: number; y: number; night: boolean }) {
  return (
    <div aria-hidden="true" className="absolute" style={{ left: x, top: y - 46 * 2 }}>
      {night && <div className="absolute -top-6 -left-10 h-24 w-28 rounded-full bg-[radial-gradient(closest-side,oklch(0.9_0.12_85/0.45),transparent)]" />}
      <Sprite rows={["kkkkkk", "kLLLLk", "kLLLLk", ".kkkk.", "..kk..", ...Array(40).fill("..kk.."), ".kkkk."]} unit={2} className="relative" />
    </div>
  );
}

/** The rooms behind the front wall: walls, stairs and furniture, drawn as in the cut-away. */
function Inside({ L, E, agents, food, presents }: { L: Section; E: HouseEvent; agents: Agent[]; food: number; presents: number }) {
  const u = L.u;
  return (
    <div aria-hidden="true">
      {STACK.map((pair, f) => (
        <div key={f}>
          <div className="absolute bg-[var(--wall-stairs)]" style={{ left: L.tower, top: L.top(f), width: L.S, height: L.H - L.slab }} />
          <Sprite rows={flight(Math.round((L.S - 10 * u) / u), Math.round(L.H / 2 / u))} unit={u} className="absolute -scale-x-100" style={{ left: L.tower + 5 * u, top: L.feet(f) - L.H / 2 }} />
          {f < STACK.length - 1 && <Sprite rows={flight(Math.round((L.S - 10 * u) / u), Math.round(L.H / 2 / u))} unit={u} className="absolute" style={{ left: L.tower + 5 * u, top: L.feet(f) - L.H }} />}
          {pair.map((room) =>
            room === "terrace" ? null : (
              <div key={room}>
                <div className="absolute" style={{ left: L.unit(pair.indexOf(room) as 0 | 1), top: L.top(f), width: L.UW, height: L.H - L.slab, background: `var(--wall-${room})` }} />
                {WINDOW[room] && (
                  // Kept inside its own room: on a phone the rooms are narrower than the cells it was placed in.
                  <div className="absolute" style={{ left: Math.min(Math.max(L.center(room) + WINDOW[room]!.x * u, L.unit(pair.indexOf(room) as 0 | 1) + u), L.unit(pair.indexOf(room) as 0 | 1) + L.UW - 15 * u), top: L.feet(f) - (WINDOW[room]!.y + 11) * u }}>
                    <Window event={E.id} u={u} snow={TUNE.snow} />
                  </div>
                )}
              </div>
            ),
          )}
          <div className="absolute bg-[var(--slab)]" style={{ left: 0, top: L.feet(f), width: L.W, height: L.slab }} />
        </div>
      ))}
      {ROOMS.map((room) => (
        <div key={room} className="absolute" style={{ left: L.center(room), top: L.feet(where(room).f) }}>
          <Furniture room={room} event={E.id} u={u} food={food} presents={presents} busy={at(agents, room).length > 0} />
        </div>
      ))}
    </div>
  );
}

/** One room, close up, grown out of its window. */
function Inside1({
  pals,
  room,
  E,
  W,
  H,
  agents,
  said,
  food,
  presents,
  tap,
  close,
  shown,
  still,
  origin,
  step,
}: {
  pals: Pals;
  room: Room;
  E: HouseEvent;
  W: number;
  H: number;
  agents: Agent[];
  said: Said[];
  food: number;
  presents: number;
  tap: (key: string) => void;
  close: () => void;
  shown: boolean;
  still: boolean;
  origin: { x: number; y: number; scale: number };
  step: (d: 1 | -1) => void;
}) {
  // As big as the panel allows: a room is about 68 cells wide and needs about 56 of height.
  const u = Math.max(3, Math.floor(Math.min(W / 68, H / 56)));
  const back = useRef<HTMLButtonElement>(null);
  const floor = H - 12 * u;
  const cx = W / 2;
  const open = room === "terrace";
  const xmas = E.id === "christmas";
  const w = WINDOW[room];
  const here = at(agents, room);
  useEffect(() => {
    if (shown) back.current?.focus({ preventScroll: true });
  }, [shown]);
  const seat = (r: Room, i: number) => {
    const s = SEATS_AT[r][i];
    return { x: cx + s.x * u, y: floor - s.up * u, face: s.face };
  };

  // The door is off the left edge, toward the stairs. Close up, everyone walks at the scale of the room.
  const speed = TUNE.speed * (u / 2);
  const door: Pt = { x: -9 * u, y: floor };
  /** Across the floor, in through the door or out of it; the rest of a trip happens beyond the door. */
  const plan =
    (ms: number) =>
    (from: Spot, to: Spot): Route => {
      const s0 = from.room === room ? seat(from.room, from.seat) : null;
      const s1 = to.room === room ? seat(to.room, to.seat) : null;
      const pts: Pt[] = s0 && s1 ? [s0, { x: s0.x, y: floor }, { x: s1.x, y: floor }, s1] : s1 ? [door, { x: s1.x, y: floor }, s1] : s0 ? [s0, { x: s0.x, y: floor }, door] : [door];
      const seen = legs(pts, speed);
      const rest = (Math.max(0, ms - seen.ms) * speed) / 1000;
      if (rest < 1 || (s0 && s1)) return seen;
      const far = { x: door.x - rest, y: floor };
      return legs(s1 ? [far, ...pts] : [...pts, far], speed);
    };

  const inView = agents.flatMap((a) => {
    // On its way down from the attic, Codex is still above the ceiling.
    if (a.walking && a.from && upstairs(a.from)) return [];
    const coming = a.room === room;
    const going = a.walking && a.from?.room === room && !coming;
    if (!coming && !going) return [];
    return [a];
  });
  const mine = pals.room?.({ room, u, W, H, floor, cx, door, speed, still, seat }) ?? {};
  const speakers: Speaker[] = [
    ...inView
      .filter((a) => !a.walking)
      .map((a) => {
        const p = seat(a.room, a.seat);
        const codex = a.key === "codex";
        return { key: a.key, name: a.name, x: p.x, top: p.y - 10 * u - (codex ? 0 : reach(a.look.outfit)) * u, dir: SEATS_AT[a.room][a.seat].x < 0 ? (-1 as const) : (1 as const), codex };
      }),
    ...(mine.speakers ?? []),
  ];
  const style: CSSProperties = still
    ? { opacity: shown ? 1 : 0, transition: "opacity 150ms ease-out" }
    : {
        transformOrigin: `${origin.x}px ${origin.y}px`,
        transform: shown ? "none" : `scale(${Math.max(0.2, origin.scale)})`,
        opacity: shown ? 1 : 0,
        transition: shown ? "transform 320ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms ease-out" : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms ease-in",
      };
  return (
    <div role="dialog" aria-label={E.rooms[room].name} className="absolute inset-0 z-[1000] overflow-hidden" style={{ ...style, background: open ? undefined : `var(--wall-${room})` }}>
      {open && <Sky event={E.id} snow={TUNE.snow} className="inset-0" />}
      {xmas && !open && <Lights cells={Math.ceil(W / u)} unit={u} />}
      {w && (
        <div className="absolute" style={{ left: cx + w.x * u, top: floor - (w.y + 11) * u }}>
          <Window event={E.id} u={u} snow={TUNE.snow} />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-[var(--slab)] shadow-[inset_0_4px_0_var(--slab-top)]" style={{ top: floor }} />
      <div className="absolute" style={{ left: cx, top: floor }}>
        <Furniture room={room} event={E.id} u={u} food={food} presents={presents} busy={here.length > 0} />
      </div>
      {open && (
        <Toy L={{ u, seat }} snow={xmas} players={here.map((p) => p.seat)} />
      )}
      {inView.map((a) => {
        const s = a.room === room ? seat(a.room, a.seat) : { ...door, face: -1 as const };
        return (
          <div key={a.key} data-agent={a.key} className="contents">
            {a.key === "codex" ? (
              <CodexWalker a={a} u={u} spot={s} face={s.face} plan={plan(a.ms)} event={E.id} onTap={() => tap(a.key)} label={`${a.name}, ${E.rooms[a.room].doing}`} />
            ) : (
              <Walker a={a} u={u} spot={s} face={s.face} plan={plan(a.ms)} event={E.id} said={said} width={W} bubbles={false} onTap={() => tap(a.key)} label={`${a.name}, ${E.rooms[a.room].doing}`} />
            )}
          </div>
        );
      })}
      {mine.node}
      <Talk said={[...said, ...(pals.said ?? [])]} speakers={speakers} width={W} />
      <RoomLabel night={open && xmas} name={E.rooms[room].name} status={status(room, agents, food, presents, E)} className="text-[13px]" style={{ left: 16, top: xmas && !open ? 14 + 3 * u : 16, maxWidth: W - 168 }} />
      <div className="absolute right-3 flex gap-1.5" style={{ top: floor + (12 * u - 40) / 2 }}>
        {([-1, 1] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-label={d < 0 ? "Previous room" : "Next room"}
            onClick={() => step(d)}
            className="relative grid size-10 cursor-pointer place-items-center rounded-full before:absolute before:-inset-0.5 bg-background/90 text-foreground shadow-[var(--elevation-raised)] transition-[scale,background-color] duration-150 ease-out hover:bg-background active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span aria-hidden="true">{d < 0 ? "‹" : "›"}</span>
          </button>
        ))}
      </div>
      <div className="absolute top-3 right-3">
        <button
          ref={back}
          type="button"
          onClick={close}
          className="relative inline-flex h-10 cursor-pointer items-center rounded-full bg-background/90 px-4 before:absolute before:inset-x-0 before:-inset-y-0.5 text-sm font-medium text-foreground shadow-[var(--elevation-raised)] transition-[scale,background-color] duration-150 ease-out hover:bg-background active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Back outside
        </button>
      </div>
    </div>
  );
}

/** Codex's attic, close up: grown out of its window on the house, like a room. */
function Extra1({ x, W, H, close, shown, still, said, origin }: { x: Extra; W: number; H: number; close: () => void; shown: boolean; still: boolean; said: Said[]; origin: { x: number; y: number; scale: number } }) {
  const u = Math.max(3, Math.floor(Math.min(W / 68, H / 56)));
  const floor = H - 12 * u;
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (shown) back.current?.focus({ preventScroll: true });
  }, [shown]);
  const r = x.render({ u, W, H, floor, cx: W / 2, still });
  const style: CSSProperties = still
    ? { opacity: shown ? 1 : 0, transition: "opacity 150ms ease-out" }
    : {
        transformOrigin: `${origin.x}px ${origin.y}px`,
        transform: shown ? "none" : `scale(${Math.max(0.2, origin.scale)})`,
        opacity: shown ? 1 : 0,
        transition: shown ? "transform 320ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms ease-out" : "transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms ease-in",
      };
  return (
    <div role="dialog" aria-label={x.name} className="absolute inset-0 z-[1000] overflow-hidden" style={{ ...style, background: r.bg }}>
      {r.node}
      <Talk said={said} speakers={r.speakers ?? []} width={W} />
      <RoomLabel night name={x.name} status={x.status} className="text-[13px]" style={{ left: 16, top: 16, maxWidth: W - 168 }} />
      <div className="absolute top-3 right-3">
        <button
          ref={back}
          type="button"
          onClick={close}
          className="relative inline-flex h-10 cursor-pointer items-center rounded-full bg-background/90 px-4 before:absolute before:inset-x-0 before:-inset-y-0.5 text-sm font-medium text-foreground shadow-[var(--elevation-raised)] transition-[scale,background-color] duration-150 ease-out hover:bg-background active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Back outside
        </button>
      </div>
    </div>
  );
}
