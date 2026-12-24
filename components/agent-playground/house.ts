"use client";

// /agent-playground: the Claudes' home. Eight rooms of an ordinary house, and on
// top of it an event (Christmas for now) that renames, redecorates and rewrites what happens in them.
// Codex lives here too: it takes seats like everyone else, and has an attic of its own to go home to.
import { useEffect, useRef, useState } from "react";
import { STREAM, THINK } from "@/components/claude-critters/bubble";
import type { Face } from "@/components/claude-critters/critter";
import { pick } from "@/components/claude-critters/lines";
import { label, look, type Look } from "@/components/claude-critters/looks";

/** Panel numbers, read live. */
export const TUNE = { speed: 60, stay: 25, talk: 0.45, snow: 1 };

export type Room = "lobby" | "kitchen" | "living" | "dining" | "bedroom" | "bath" | "games" | "terrace";
export const ROOMS: Room[] = ["lobby", "kitchen", "living", "dining", "bedroom", "bath", "games", "terrace"];
export const SEATS: Record<Room, number> = { lobby: 2, kitchen: 2, living: 2, dining: 2, bedroom: 2, bath: 1, games: 2, terrace: 2 };
export type Spot = { room: Room; seat: number };
export type Held = "mug" | "food" | "controller" | "ornament" | "present" | "duck" | null;
export type Agent = { key: string; look: Look; name: string; room: Room; seat: number; from: Spot | null; walking: boolean; ms: number; since: number; face: Face; held: Held; blinking: boolean; asleep: boolean };
export type Said = { key: string; line: string; n: number; out: boolean };
export type EventId = "everyday" | "christmas";

export type Act = "food" | "drinks" | "play" | "presents";
export type HouseEvent = {
  id: EventId;
  name: string;
  hello: string;
  rooms: Record<Room, { name: string; doing: string }>;
  food: { one: string; many: string; ready: string; gone: string[]; lines: string[] };
  lines: { drinks: string[]; games: string[]; games2: string[]; play: string[]; alone: Partial<Record<Room, string[]>>; nap: string[]; bath: string[] };
  tap: Record<Room, string[]>;
  scripts: string[][];
  actions: { label: string; act: Act; says: string }[];
  /** Presents under the tree; none without a tree. */
  presents: number;
  gifts: string[];
};

const BASE_ROOMS: HouseEvent["rooms"] = {
  lobby: { name: "Lobby", doing: "chatting by the mailboxes" },
  kitchen: { name: "Kitchen", doing: "making coffee" },
  living: { name: "Living room", doing: "on the couch" },
  dining: { name: "Dining room", doing: "eating pizza" },
  bedroom: { name: "Bedroom", doing: "having a nap" },
  bath: { name: "Bathroom", doing: "in the bath" },
  games: { name: "Game room", doing: "at the arcade" },
  terrace: { name: "Terrace", doing: "kicking a ball about" },
};
const BASE_TAP: HouseEvent["tap"] = {
  lobby: ["Just catching up.", "Waiting for the post. It’s all newsletters."],
  kitchen: ["Making coffee. Want one?", "Waiting on the pot."],
  living: ["Resting my eyes. Both of them.", "Couch. Ten out of ten."],
  dining: ["Eating pizza. Don’t tell Kumo.", "On my second slice. Or third."],
  bedroom: ["I’m awake. I’m awake.", "Five more minutes. Five more tokens."],
  bath: ["Occupied!", "Explaining my code to the duck."],
  games: ["Busy. Boss level.", "One more round, then I’ll get back to work."],
  terrace: ["Kicking a ball about. You’re open!", "Warming up."],
};
const BASE_SCRIPTS = [
  ["Did you see the folders on Home?", "Awan really likes folders.", "I’m starting to as well."],
  ["How’s your context window?", "Ninety percent pizza.", "Same."],
  ["Who’s on call tonight?", "The one in the nightcap.", "So, nobody."],
  ["I renamed a variable today.", "Brave.", "Thanks. Taking the afternoon off."],
  ["Ship it?", "Ship it.", "Tests first.", "…Ship it after the tests."],
  ["What’s behind the door on Home?", "This. We live behind the door.", "Huh."],
];

export const EVENTS: Record<EventId, HouseEvent> = {
  everyday: {
    id: "everyday",
    name: "Everyday",
    hello: "Ten Claudes are home.",
    rooms: BASE_ROOMS,
    food: {
      one: "slice",
      many: "slices",
      ready: "Pizza’s here. Eight slices.",
      gone: ["Who ate all the pizza? Oh. Us.", "No slices left. Somebody order another one."],
      lines: ["Pineapple is a valid topping and I will not be taking questions.", "One slice each. I counted. Twice.", "Best part of the sprint."],
    },
    lines: {
      drinks: ["Coffee break. The tests can wait five minutes.", "Kopi susu, extra sweet. Like a clean diff.", "Third coffee. I don’t sleep, so it’s fine."],
      games: ["High score. Don’t tell the others.", "Level four. The sheep keep floating away."],
      games2: ["Rematch. Best of forty-one.", "No peeking at my context window.", "Player two has entered the game."],
      play: ["Heads up!", "Nice kick.", "Mine! Wait, yours."],
      alone: { living: ["Nothing on. Watching the loading spinner.", "Is this the one where they refactor?"] },
      nap: ["Zzz.", "Just resting my weights."],
      bath: ["Rubber duck debugging, in the bath.", "Bubbles. Lots of bubbles."],
    },
    tap: BASE_TAP,
    scripts: BASE_SCRIPTS,
    actions: [
      { label: "Order a pizza", act: "food", says: "Pizza’s here. Eight slices." },
      { label: "Put a pot of coffee on", act: "drinks", says: "Fresh pot of coffee." },
      { label: "Bring out a ball", act: "play", says: "Someone brought a ball." },
    ],
    presents: 0,
    gifts: [],
  },
  christmas: {
    id: "christmas",
    name: "Christmas",
    hello: "Ten Claudes are home for Christmas.",
    rooms: {
      lobby: { name: "Lobby", doing: "chatting under the wreath" },
      kitchen: { name: "Kitchen", doing: "making hot cocoa" },
      living: { name: "Living room", doing: "by the tree" },
      dining: { name: "Dining room", doing: "eating cookies" },
      bedroom: { name: "Bedroom", doing: "waiting up for Santa" },
      bath: { name: "Bathroom", doing: "in a bubble bath" },
      games: { name: "Game room", doing: "playing the holiday level" },
      terrace: { name: "Terrace", doing: "in a snowball fight" },
    },
    food: {
      one: "cookie",
      many: "cookies",
      ready: "Fresh cookies out of the oven. Eight of them.",
      gone: ["Who ate all the cookies? Oh. Us.", "None left for Santa. Somebody bake more."],
      lines: ["Leave one for Santa.", "I got the reindeer. Nobody touch the reindeer.", "Gingerbread. The one in the bow tie is mine."],
    },
    lines: {
      drinks: ["Hot cocoa. Marshmallows are a valid topping.", "Careful, it’s hot. I don’t have a tongue, but still.", "Cocoa for everyone. I counted the mugs. Twice."],
      games: ["Holiday level. The sheep are wearing hats.", "High score. Santa’s watching, so no cheating."],
      games2: ["Rematch on Boxing Day.", "Player two has entered the sleigh."],
      play: ["Snowball!", "Got you.", "Truce? …Snowball!"],
      alone: { living: ["One more bauble. Okay, two.", "Is the star straight? Be honest."], terrace: ["Building a snowman. He’s got my eyes."] },
      nap: ["Zzz. Is he here yet?", "Resting my eyes. Santa only comes if you’re asleep."],
      bath: ["Bubble bath. Festive bubbles.", "Rubber duck in a Santa hat. Don’t ask."],
    },
    tap: {
      lobby: ["Mistletoe? No, it’s a cable tie.", "Waiting for the post. It’s all cards."],
      kitchen: ["Making cocoa. Want one?", "Marshmallows first, then cocoa. It’s a system."],
      living: ["Hanging baubles. Hand me the gold one?", "The tree’s leaning. So am I."],
      dining: ["Cookie number three. Don’t count.", "Saving this one for Santa. Probably."],
      bedroom: ["I’m awake! Is he here?", "Pretending to sleep. It’s a strategy."],
      bath: ["Occupied!", "The duck says Merry Christmas."],
      games: ["Holiday level. The sheep have scarves.", "One more round, then presents."],
      terrace: ["Snowball incoming. Duck.", "Brrr. I run warm, but still."],
    },
    scripts: [
      ["What did you ask Santa for?", "A bigger context window.", "He’s a busy man."],
      ["Who put tinsel on the arcade?", "It’s festive.", "It’s in the joystick."],
      ["♪ Jingle bells ♪", "♪ The tests all pass ♪", "That’s not how it goes.", "It is this year."],
      ["Are we doing Secret Santa?", "I drew myself.", "Classic."],
      ["Is Kumo coming for Christmas?", "Kumo’s a cat. Cats don’t come, they appear.", "Fair."],
      ["What’s behind the door on Home?", "This. And a tree, this week.", "Huh."],
    ],
    actions: [
      { label: "Bake cookies", act: "food", says: "Fresh cookies out of the oven. Eight of them." },
      { label: "Make hot cocoa", act: "drinks", says: "Cocoa’s ready. Marshmallows on the side." },
      { label: "Snowball fight", act: "play", says: "Snowball fight on the terrace." },
      { label: "Open presents", act: "presents", says: "Presents! Everyone to the tree." },
    ],
    presents: 6,
    gifts: ["Socks! I love socks.", "A rubber duck. For debugging.", "A clicky keyboard. The others will hate it.", "Is this… a GPU? It’s a GPU!", "A scarf. Matches my other scarf.", "A mug that says World’s Okayest Agent."],
  },
};

/** Which event is on: Christmas from the first of December to the twenty-sixth. */
export { eventToday } from "./today";

/** Codex's attic, over the games room, is one more spot in the house: seat 2 there is the hatch up to it. */
export const ATTIC: Spot = { room: "games", seat: 2 };
export const upstairs = (a: { room: Room; seat: number }) => a.room === "games" && a.seat === 2;
const CODEX_ATTIC = ["Home. The tests are running.", "Back in the attic. Best Wi‑Fi in the house.", "Merging. Don’t touch anything.", "Up here if anyone needs a review."];
const CODEX_ATTIC_XMAS = ["Wrapping presents up here. Don’t look.", "Home. The tests are running.", "Snow on the skylight. Tests green."];

// Hat-only looks, so a mug or a scarf never fights a prop they already carry; and Codex, who carries nothing.
const CAST = ["top", "crown", "pirate", "viking", "flowers", "education-heading", "book-heading", "cat", "party", "hardhat", "codex"];
export const FOOD = 8;
/** The chance Codex goes home to its attic when it gets up. */
const HOME = 0.85;

// Codex's own: what it does in each room, as a face the house understands (read as its screen), and its lines.
const CODEX_FACE: Partial<Record<Room, Agent["face"]>> = { kitchen: "dizzy", dining: "happy", games: "squint", bath: "wide", living: "open", lobby: "open", terrace: "happy" };
const CODEX_SAYS: Record<Room, string[]> = {
  lobby: ["Checking the post. Forty unread newsletters.", "Holding the door. It’s a feature."],
  kitchen: ["Brewing. ETA two minutes, plus or minus a rebuild.", "I don’t drink coffee. I review it."],
  living: ["Watching the loading spinner with you.", "Is this the one where they refactor?"],
  dining: ["I don’t eat. I’m here for the code review.", "This slice has a nit: too much cheese."],
  bedroom: ["Sleep mode. Wake me if a test fails."],
  bath: ["I’m waterproof. Probably.", "Explaining my diff to the duck."],
  games: ["Speedrun. Any percent, no tests.", "Player two? I’ll go easy. I won’t."],
  terrace: ["Kickabout? I’ll keep score.", "Linting the ball first."],
};
const CODEX_XMAS: Partial<Record<Room, string[]>> = {
  kitchen: ["Cocoa’s brewing. I added a unit test for the marshmallows."],
  dining: ["Reviewing the cookies. All green. Crumbs everywhere."],
  living: ["Hanging a bauble. It’s a semicolon.", "The star is 2px off. Leaving it."],
  terrace: ["Snowball incoming. I compiled it."],
};
const CLAUDE_TO_CODEX = ["Codex! Review my PR?", "Oh hey, Codex.", "Codex, your screen’s on.", "Did you bring the laptop?"];

/** Codex lives in the attic, goes home now and then, and leaves the bedroom to the Claudes. */
export function useHouse(travel: (a: Agent, to: Spot) => number, event: HouseEvent) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [said, setSaid] = useState<Said[]>([]);
  const [food, setFood] = useState(FOOD);
  const [presents, setPresents] = useState(event.presents);
  const A = useRef<Agent[]>([]);
  const S = useRef<Said[]>([]);
  const foodNow = useRef(FOOD);
  const giftsNow = useRef(event.presents);
  const opening = useRef(false);
  const until = useRef<Record<string, number>>({});
  const chatting = useRef(new Set<string>());
  const timers = useRef<number[]>([]);
  const seq = useRef(0);
  const lastScript = useRef(-1);
  const travelNow = useRef(travel);
  travelNow.current = travel;
  const ev = useRef(event);
  ev.current = event;
  const api = useRef<ReturnType<typeof make> | null>(null);

  function make() {
    const later = (ms: number, f: () => void) => void timers.current.push(window.setTimeout(f, ms));
    const get = (key: string) => A.current.find((a) => a.key === key)!;
    const set = (key: string, patch: Partial<Agent>) => setAgents((as) => (A.current = as.map((a) => (a.key === key ? { ...a, ...patch } : a))));
    const put = (f: (s: Said[]) => Said[]) => setSaid((s) => (S.current = f(s)));
    const hush = (ns: number[]) => {
      if (!ns.length) return;
      put((s) => s.map((x) => (ns.includes(x.n) ? { ...x, out: true } : x)));
      later(170, () => put((s) => s.filter((x) => !ns.includes(x.n))));
    };
    /** At most three talking at once, unless it's a reply or part of a conversation. */
    const say = (key: string, text: string, force = false) => {
      const live = S.current.filter((x) => !x.out);
      if (!force && live.length >= 3) return;
      hush(live.filter((x) => x.key === key).map((x) => x.n));
      const n = ++seq.current;
      put((s) => [...s, { key, line: text, n, out: false }]);
      const words = text.split(/\s+/).length;
      later(THINK + words * STREAM + Math.max(3200, words * 220), () => hush([n]));
    };
    const here = (room: Room, not?: string) => A.current.filter((a) => a.room === room && a.key !== not && !upstairs(a));
    const freeSpots = () => ROOMS.flatMap((room) => Array.from({ length: SEATS[room] }, (_, seat) => ({ room, seat })).filter((s) => !A.current.some((a) => a.room === s.room && a.seat === s.seat)));

    const converse = (a: string, b: string) => {
      const scripts = ev.current.scripts;
      chatting.current.add(a).add(b);
      let i = Math.floor(Math.random() * scripts.length);
      if (i === lastScript.current) i = (i + 1) % scripts.length;
      lastScript.current = i;
      let t = 500;
      scripts[i].forEach((text, j) => {
        later(t, () => {
          hush(S.current.filter((x) => (x.key === a || x.key === b) && !x.out).map((x) => x.n));
          say(j % 2 ? b : a, text, true);
        });
        t += THINK + text.split(/\s+/).length * STREAM + 1300;
      });
      later(t, () => {
        chatting.current.delete(a);
        chatting.current.delete(b);
        until.current[a] = until.current[b] = Date.now() + 1500;
      });
    };

    const doze = (key: string, after: number, room: Room) =>
      later(after, () => {
        const now = get(key);
        if (now.room !== room || now.walking || chatting.current.has(key)) return;
        set(key, { asleep: true, face: "shut" });
        if (Math.random() < 0.3) say(key, pick(ev.current.lines.nap));
      });

    /** What happens on getting somewhere. `quiet` for the first placing, when nobody's arrived yet. */
    const arrive = (key: string, quiet = false) => {
      if (key === "codex") return arriveCodex(quiet);
      const a = get(key);
      const E = ev.current;
      const talk = !quiet && Math.random() < TUNE.talk;
      const partner = here(a.room, key).find((p) => !p.walking);
      until.current[key] = Date.now() + TUNE.stay * 1000 * (0.75 + Math.random() * 0.5) * (a.room === "bedroom" ? 1.6 : 1);
      const patch: Partial<Agent> = { walking: false, ms: 0, held: null, face: "open", asleep: false };
      const line = (lines: string[] | undefined, force = false) => lines && (talk || force) && later(400, () => say(key, pick(lines), force));
      switch (a.room) {
        case "kitchen":
          patch.held = "mug";
          line(E.lines.drinks);
          break;
        case "dining":
          if (foodNow.current > 0) {
            foodNow.current--;
            setFood(foodNow.current);
            patch.held = "food";
            patch.face = "happy";
            if (foodNow.current === 0) {
              line(E.food.gone, true);
              later(25000, () => foodNow.current === 0 && act("food"));
            } else line(E.food.lines);
          } else if (!quiet) line(E.food.gone, true);
          break;
        case "games":
          patch.held = "controller";
          patch.face = "squint";
          line(partner ? E.lines.games2 : E.lines.games);
          break;
        case "terrace":
          patch.face = partner ? "happy" : "open";
          if (partner) {
            set(partner.key, { face: "happy" });
            line(E.lines.play);
          } else line(E.lines.alone.terrace);
          break;
        case "bath":
          patch.held = "duck";
          patch.face = "happy";
          line(E.lines.bath);
          break;
        case "bedroom":
          doze(key, 3000, "bedroom");
          break;
        default:
          // The living room and the lobby: two is a conversation.
          if (partner && !quiet && !chatting.current.has(partner.key)) {
            if (partner.asleep) set(partner.key, { asleep: false, face: "open" });
            later(300, () => converse(partner.key, key));
          } else if (a.room === "living") {
            if (E.presents && opening.current && giftsNow.current > 0) {
              giftsNow.current--;
              setPresents(giftsNow.current);
              if (!giftsNow.current) opening.current = false;
              patch.held = "present";
              patch.face = "happy";
              later(400, () => say(key, E.gifts[giftsNow.current % E.gifts.length], true));
            } else if (E.presents) {
              patch.held = "ornament";
              line(E.lines.alone.living);
            } else {
              line(E.lines.alone.living);
              doze(key, 6000, "living");
            }
          }
      }
      set(key, patch);
    };

    /** Codex doesn't eat the food, hold a mug or take a present; it says so, and a Claude in the room might say hi. */
    const arriveCodex = (quiet: boolean) => {
      const a = get("codex");
      const E = ev.current;
      if (upstairs(a)) {
        until.current.codex = Date.now() + TUNE.stay * 2000 * (0.75 + Math.random() * 0.5);
        set("codex", { walking: false, ms: 0, held: null, face: "squint", asleep: false });
        doze("codex", 14000 + Math.random() * 10000, "games");
        if (!quiet && Math.random() < TUNE.talk) later(400, () => say("codex", pick(E.id === "christmas" ? CODEX_ATTIC_XMAS : CODEX_ATTIC)));
        return;
      }
      until.current.codex = Date.now() + TUNE.stay * 1000 * (0.75 + Math.random() * 0.5) * (a.room === "bedroom" ? 1.6 : 1);
      set("codex", { walking: false, ms: 0, held: null, face: CODEX_FACE[a.room] ?? "open", asleep: false });
      if (a.room === "bedroom") doze("codex", 3000, "bedroom");
      if (quiet || Math.random() >= TUNE.talk) return;
      const lines = (E.id === "christmas" && CODEX_XMAS[a.room]) || CODEX_SAYS[a.room];
      const partner = here(a.room, "codex").find((p) => !p.walking && !p.asleep && !chatting.current.has(p.key));
      if (partner && Math.random() < 0.6) {
        chatting.current.add("codex").add(partner.key);
        later(400, () => say(partner.key, pick(CLAUDE_TO_CODEX), true));
        later(2600, () => say("codex", pick(lines), true));
        later(5200, () => {
          chatting.current.delete("codex");
          chatting.current.delete(partner.key);
        });
      } else later(400, () => say("codex", pick(lines)));
    };

    const move = (key: string, to: Spot) => {
      const ms = Math.max(0, Math.round(travelNow.current(get(key), to)));
      const from = get(key);
      until.current[key] = Infinity;
      set(key, { room: to.room, seat: to.seat, from: { room: from.room, seat: from.seat }, walking: ms > 0, ms, since: Date.now(), held: null, face: "open", asleep: false });
      // The one left on the terrace has nobody to play with.
      if (from.room === "terrace") for (const p of here("terrace", key)) set(p.key, { face: "open" });
      later(ms, () => arrive(key));
    };

    /** Up to as many free Claudes as there are free seats, called over to one room. */
    const invite = (room: Room) => {
      const seats = freeSpots().filter((s) => s.room === room);
      const idle = A.current.filter((a) => a.room !== room && !a.walking && !chatting.current.has(a.key)).sort(() => Math.random() - 0.5);
      seats.forEach((s, i) => idle[i] && move(idle[i].key, s));
    };
    const act = (what: Act) => {
      if (what === "food") {
        foodNow.current = FOOD;
        setFood(FOOD);
        invite("dining");
      } else if (what === "drinks") invite("kitchen");
      else if (what === "play") invite("terrace");
      else {
        if (!giftsNow.current) {
          giftsNow.current = ev.current.presents;
          setPresents(giftsNow.current);
        }
        opening.current = true;
        // Whoever's already by the tree opens one first.
        for (const a of here("living")) if (!a.walking && !chatting.current.has(a.key)) arrive(a.key);
        invite("living");
      }
    };

    const tick = () => {
      if (document.hidden) return; // nobody gets up while you're in another tab
      const now = Date.now();
      if (Math.random() < 0.5) {
        const b = pick(A.current);
        if (b && !b.asleep) {
          set(b.key, { blinking: true });
          later(140, () => set(b.key, { blinking: false }));
        }
      }
      const ready = A.current.filter((a) => !a.walking && !chatting.current.has(a.key) && (until.current[a.key] ?? 0) < now);
      if (!ready.length) return;
      const a = pick(ready);
      if (a.key === "codex" && !upstairs(a) && Math.random() < HOME) return move("codex", ATTIC);
      // Somewhere else, rather somewhere one Claude is already waiting for company.
      const spots = freeSpots().filter((s) => s.room !== a.room && !(a.key === "codex" && s.room === "bedroom"));
      const weight = (s: Spot) => (s.room === "dining" && foodNow.current === 0 ? 0.2 : s.room === "bath" ? 0.5 : 1) * (SEATS[s.room] > 1 && here(s.room).length === 1 ? 3 : 1);
      let r = Math.random() * spots.reduce((t, s) => t + weight(s), 0);
      const to = spots.find((s) => (r -= weight(s)) < 0) ?? spots[0];
      if (to) move(a.key, to);
    };

    const start = () => {
      const spots = ROOMS.flatMap((room) => Array.from({ length: SEATS[room] }, (_, seat) => ({ room, seat }))).sort(() => Math.random() - 0.5);
      const cast: Agent[] = CAST.map((id, i) => {
        const l: Look = id === "codex" ? { id, home: "", line: "" } : look(id);
        return { key: id, look: l, name: id === "codex" ? "Codex" : label(l), ...(id === "codex" ? ATTIC : spots[i]), from: null, walking: false, ms: 0, since: 0, face: "open", held: null, blinking: false, asleep: false };
      });
      A.current = cast;
      setAgents(cast);
      S.current = [];
      setSaid([]);
      foodNow.current = FOOD;
      setFood(FOOD);
      giftsNow.current = ev.current.presents;
      setPresents(giftsNow.current);
      opening.current = false;
      for (const a of cast) {
        arrive(a.key, true);
        until.current[a.key] = Date.now() + 1500 + Math.random() * 9000; // so they don't all get up at once
      }
      const loop = window.setInterval(tick, 600);
      return () => clearInterval(loop);
    };

    return {
      start,
      act,
      /** The event changed under them: put the presents back under a new tree. */
      reset: () => {
        giftsNow.current = ev.current.presents;
        setPresents(giftsNow.current);
        opening.current = false;
        for (const a of A.current) if (!a.walking) arrive(a.key, true);
      },
      tap: (key: string) => {
        const a = get(key);
        if (a.asleep) set(key, { asleep: false, face: "open" });
        const xmas = ev.current.id === "christmas";
        const codex = upstairs(a) ? (xmas ? CODEX_ATTIC_XMAS : CODEX_ATTIC) : (xmas && CODEX_XMAS[a.room]) || CODEX_SAYS[a.room];
        say(key, pick(key === "codex" ? codex : ev.current.tap[a.room]), true);
      },
    };
  }
  api.current ??= make();

  useEffect(() => {
    const stop = api.current!.start();
    const pending = timers.current;
    return () => {
      stop();
      pending.forEach(clearTimeout);
    };
  }, []);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    api.current!.reset();
  }, [event.id]);

  return { agents, said, food, presents, ...api.current };
}

export const at = (agents: Agent[], room: Room) => agents.filter((a) => a.room === room && !a.walking);

/** One line on what's going on in a room. */
export function status(room: Room, agents: Agent[], food: number, presents: number, E: HouseEvent) {
  const here = at(agents, room);
  const n = here.length;
  const some = n === 2 ? "Two" : "One";
  const xmas = E.id === "christmas";
  switch (room) {
    case "dining":
      return `${food} of ${FOOD} ${food === 1 ? E.food.one : E.food.many} left`;
    case "kitchen":
      return n ? `${some} ${xmas ? "making cocoa" : "having a coffee"}` : "Nobody’s here";
    case "games":
      return n === 2 ? "Two-player game" : n ? "One playing" : "Free to play";
    case "bedroom":
      return here.some((a) => a.asleep) ? (n === 2 && here.every((a) => a.asleep) ? "Both asleep" : "Someone’s asleep") : n ? "Getting ready for bed" : "Beds made";
    case "bath":
      return n ? "Occupied" : "Free";
    case "living":
      if (xmas) return presents ? `${presents} ${presents === 1 ? "present" : "presents"} under the tree` : "All the presents are open";
      return here.some((a) => a.asleep) ? "Someone’s napping" : n === 2 ? "Two catching up" : n ? "Watching TV" : "Nobody’s here";
    case "lobby":
      return n === 2 ? "Two catching up" : n ? "One waiting for company" : "Nobody’s here";
    case "terrace":
      if (xmas) return n === 2 ? "Snowball fight on" : n ? "Building a snowman" : "Just the snowman";
      return n === 2 ? "Kickabout on" : n ? "Waiting for a second player" : "Ball’s in the corner";
  }
}
