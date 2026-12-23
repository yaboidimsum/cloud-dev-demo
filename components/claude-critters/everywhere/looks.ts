// What the Claudes wear and say on each page off Home. None of it is copied from anywhere.
import type { IndexEntry } from "@/lib/search-index";
import { look } from "../looks";
import { OUTFITS, type Outfit } from "../outfits";

// New looks for pages that had none, on the same 16×10 grid.
const WIZARD: Outfit = {
  name: "in a wizard hat",
  layers: [
    { at: [4, -7], px: ["....nn..", "...nnn..", "...nny..", "..nnnnn.", "..nynnnn", ".nnnnnnn"] },
    { at: [1, -1], px: ["nnnnnnnnnnnnnn"] },
    { at: [15, 1], px: ["y", "s", "s"] },
  ],
};
const PHONE: Outfit = { name: "with a phone", layers: [{ at: [14, 1], px: ["kkk", "kck", "kck", "kkk"] }] };
const LAPTOP: Outfit = {
  name: "with a laptop",
  layers: [
    { at: [5, -1], px: ["kkkkkk"] },
    { at: [-3, 2], px: ["ssss", "scss", "sccs", "ssss", "dddd"] },
  ],
};

const fit = (id: string) => look(id).outfit!;
const FITS = {
  hardhat: fit("hardhat"),
  beret: OUTFITS["work-heading"],
  controller: OUTFITS["games-heading"],
  glasses: OUTFITS["testimonials-heading"],
  tie: OUTFITS["places-heading"],
  mortarboard: OUTFITS["education-heading"],
  headset: OUTFITS["book-heading"],
  cap: OUTFITS.press,
  nightcap: OUTFITS.footer,
  camera: fit("camera"),
  coffee: fit("coffee"),
  detective: fit("detective"),
  flowers: fit("flowers"),
  umbrella: fit("umbrella"),
  wizard: WIZARD,
  phone: PHONE,
  laptop: LAPTOP,
};

export type Theme = { name: string; fits: Outfit[]; lines: string[] };

const BY_CATEGORY: Record<string, Outfit> = { game: FITS.controller, mobile: FITS.phone, web: FITS.laptop, "software-engineer": FITS.headset };

const ASK = "Ask Kumo up top about this page. If it points somewhere, one of us goes and stands on it.";

/** The page's look and lines. The first fit is the page's own; the rest are its neighbors. */
export function themeOf(path: string, entries: IndexEntry[]): Theme {
  const [first, second] = path.split("/").filter(Boolean);
  const count = (group: IndexEntry["group"]) => entries.filter((e) => e.group === group).length;
  if (first === "projects" && second) {
    const e = entries.find((x) => x.href === path);
    const name = (e?.title ?? second).split(/[:!–—(]/)[0].trim();
    const stack = e?.stack?.slice(0, 3).join(", ");
    return {
      name,
      fits: [BY_CATEGORY[e?.category ?? ""] ?? FITS.hardhat, FITS.hardhat, FITS.coffee],
      lines: [
        `This one’s ${name}${e?.year ? `, from ${e.year}` : ""}.`,
        ...(stack ? [`Built with ${stack}. I can tell, I read the whole page.`] : []),
        ASK,
      ],
    };
  }
  switch (first) {
    case "projects":
      return {
        name: "Projects",
        fits: [FITS.hardhat, FITS.coffee, FITS.headset],
        lines: [
          `${count("Projects")} projects, newest first. Hard hats on, it’s a building site.`,
          "Mobile, Games, Web, Software: the chips filter the list, the search narrows it as you type.",
          ASK,
        ],
      };
    case "art":
      return {
        name: "Arts",
        fits: [FITS.beret, FITS.flowers, FITS.camera],
        lines: ["Every piece here is live code, not a video. Poke one and it moves.", `${count("Art")} so far, newest on top.`, ASK],
      };
    case "blogs":
      return {
        name: "Blogs",
        fits: [FITS.glasses, FITS.cap, FITS.nightcap],
        lines: ["A retrospective every December, since 2021.", "2024 calls itself the bluest year. The cover agrees.", ASK],
      };
    case "resources":
      return {
        name: "Resources",
        fits: [FITS.detective, FITS.mortarboard, FITS.coffee],
        lines: [
          "Every link here is sorted by what it’s for. I went looking with a magnifying glass.",
          "The agent skills Awan keeps installed have a page of their own. I know most of them personally.",
          ASK,
        ],
      };
    case "apple-dev":
      return {
        name: "Apple Developer Academy",
        fits: [FITS.mortarboard, FITS.phone, FITS.coffee],
        lines: ["Apple Developer Academy, cohort 2026. The details are still on their way.", "That little truck is on its way too.", ASK],
      };
    case "kaleidoscope":
      return {
        name: "Kaleidoscope",
        fits: [FITS.camera, FITS.umbrella, FITS.flowers],
        lines: ["Every photo here is Awan’s. I just hold the camera for the bit.", "2021 to 2026, a year a row.", ASK],
      };
    case "agent-skills":
      return {
        name: "Agent skills",
        fits: [FITS.wizard, FITS.hardhat, FITS.headset],
        lines: ["These are the skills I get loaded with. Hence the hat.", "Motion, Design, Engineering. This site uses all three.", ASK],
      };
    default:
      return { name: "this page", fits: [FITS.tie, FITS.coffee, FITS.cap], lines: ["New page, same Claude.", ASK] };
  }
}

/** What a Claude says when Kumo points at something. */
export function comment(target: Element, count: number, n: number) {
  const name = labelOf(target);
  const lead = [`Here! ${name}.`, `Kumo means this one: ${name}.`, `Found it. ${name}, right here.`][n % 3];
  return count > 1 ? `${lead} And ${count - 1} more, Kumo lit those up too.` : lead;
}

/** What to call a place: a card's title, or the start of what it says. */
export function labelOf(el: Element) {
  const t = ((el.querySelector("h1, h2, h3, a") ?? el) as HTMLElement).innerText
    ?.replace(/\(opens in new tab\)/g, "")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim() ?? "";
  // "SpaceSheep! An Accessible Co-op Game…" is SpaceSheep.
  const short = t.split(/[:!–—(]/)[0].trim() || t;
  return short.length > 34 ? `${short.slice(0, 33).replace(/\s+\S*$/, "")}…` : short || "this";
}
