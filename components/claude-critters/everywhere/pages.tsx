"use client";

// What the Claudes do on particular pages: help with a search that finds nothing, read along with a
// project, cheer an art piece on, catch what you copy, notice you finished a post, take the year's
// photos, ride the truck. Decided in plans/claude-critters-decision.md ("Page touches").
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Critter } from "../critter";
import { SIZE, TALL } from "../engine";
import { claudes, direct, nearest, pick, react, rise, still, type C } from "../reactions";

const seen = (c: C) => c.cy > 70 && c.cy < innerHeight - 100;

/**
 * A Claude for something at `el`: one already in view, or else the nearest hops over to stand on it
 * first (on its top edge, or as high as it shows on screen) and goes home again a few seconds later.
 */
function summon(el: Element, then: (c: C) => void) {
  const r = el.getBoundingClientRect();
  const all = claudes();
  const here = nearest(all.filter(seen), r.left + r.width / 2, r.top);
  if (here) return then(here);
  const far = nearest(all, r.left + r.width / 2, r.top);
  if (!far) return;
  const to = { x: Math.min(r.left + 16, innerWidth - SIZE - 16) + scrollX, y: Math.max(r.top, 110) + scrollY - TALL + 2 };
  direct({ key: far.key, to, hop: 0.8, post: to });
  setTimeout(() => {
    const now = claudes().find((x) => x.key === far.key);
    if (now) then(now);
    setTimeout(() => direct({ key: far.key, home: "hop" }), 4500);
  }, 900);
}
/** Where a Claude stands after a heading's last line, in page coordinates. */
function after(h: Element) {
  const range = document.createRange();
  range.selectNodeContents(h);
  const r = [...range.getClientRects()].filter((q) => q.width > 4).at(-1);
  return r && { x: Math.min(r.right + 12, innerWidth - SIZE - 12) + scrollX, y: r.bottom + scrollY - TALL };
}

export function PageTouches({ path }: { path: string }) {
  // /projects, a search that finds nothing: the title's Claude comes down to the empty line and helps.
  useEffect(() => {
    if (path !== "/projects") return;
    let shown: Element | null = null;
    const check = () => {
      const p = [...document.querySelectorAll("main p")].find((x) => /^No projects match/.test(x.textContent ?? "")) ?? null;
      if (p === shown) return;
      shown = p;
      if (!p) return direct({ key: "top", home: "hop" });
      const r = p.getBoundingClientRect();
      const q = (document.querySelector("main input[type=search], main input[type=text]") as HTMLInputElement | null)?.value.toLowerCase() ?? "";
      const tip = pick(["game", "iOS", "web", "Swift"].filter((t) => !q.includes(t.toLowerCase())));
      const to = { x: Math.min(r.right + 12, innerWidth - SIZE - 12) + scrollX, y: r.bottom + scrollY - TALL + 2 };
      direct({ key: "top", to, hop: 0.6, post: to, arms: true, say: `Nothing by that name. Try ‘${tip}’?` });
      setTimeout(() => rise("ask", { cx: to.x - scrollX + SIZE / 2, cy: to.y - scrollY + TALL / 2 }, 6), 650);
    };
    const watch = new MutationObserver(check);
    watch.observe(document.querySelector("main")!, { subtree: true, childList: true, characterData: true });
    return () => {
      watch.disconnect();
      if (shown) direct({ key: "top", home: "hop" });
    };
  }, [path]);

  // Project pages: the title's Claude reads along, hopping to each heading you reach, and claps at the team.
  useEffect(() => {
    if (!/^\/projects\/./.test(path)) return;
    let at: Element | null = null;
    let clapped = false;
    const team = document.getElementById("-team-and-credits");
    const scroll = () => {
      const h = [...document.querySelectorAll("main h2")].filter((x) => x.getBoundingClientRect().top < innerHeight * 0.4).at(-1);
      if (h && h !== at) {
        at = h;
        const to = after(h);
        if (to) direct({ key: "top", to, hop: 0.7, post: to });
      }
      if (!clapped && team && team.getBoundingClientRect().top < innerHeight * 0.6) {
        clapped = true;
        setTimeout(() => react({ key: "top", face: "happy", arms: true, move: "jump", say: "That’s the team. Say hi to them.", ms: 2600 }), 750);
      }
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("scroll", scroll);
      if (at) direct({ key: "top", home: "hop" });
    };
  }, [path]);

  // /art: a piece played with, then left to settle: "Again!" Once a piece.
  useEffect(() => {
    if (path !== "/art") return;
    const done = new Set<Element>();
    let t: ReturnType<typeof setTimeout> | undefined;
    const up = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.("main article");
      if (!card || done.has(card) || (e.target as Element).closest("button[aria-label='Copy prompt']")) return;
      clearTimeout(t);
      t = setTimeout(() => {
        done.add(card);
        summon(card, (c) => {
          react({ key: c.key, face: "happy", arms: true, move: "jump", say: "Again!", ms: 2200 });
          rise("spark", c);
        });
      }, 1800);
    };
    addEventListener("pointerup", up, true);
    return () => {
      removeEventListener("pointerup", up, true);
      clearTimeout(t);
    };
  }, [path]);

  // A prompt or an install command copied: caught, with sparks.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const b = (e.target as Element).closest?.("button[aria-label='Copy prompt'], button[aria-label^='Copy install command']");
      if (!b) return;
      const skills = b.getAttribute("aria-label")!.startsWith("Copy install");
      const spot = b.closest("li, article, section > div") ?? b;
      setTimeout(
        () =>
          summon(spot, (c) => {
            react({ key: c.key, face: "happy", arms: true, move: "jump", say: skills ? "Installed? I felt that." : "Prompt copied. Make something weird with it.", ms: 2400 });
            [-12, 0, 12].forEach((dx, i) => rise("spark", c, dx, i * 110, 18));
          }),
        200,
      );
    };
    addEventListener("click", click, true);
    return () => removeEventListener("click", click, true);
  }, []);

  // A blog post read to the end: a Claude comes to the last thing you read. Once a post.
  useEffect(() => {
    if (!/^\/blogs\/./.test(path)) return;
    let deepest = 0;
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      deepest = Math.max(deepest, scrollY / Math.max(1, max));
      if (scrollY < max - 260 || deepest < 0.6 || sessionStorage.getItem(`claude-read:${path}`)) return;
      const last =
        [...document.querySelectorAll("main p, main h2, main h3, main li, main img, main canvas, main hr")]
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return r.height > 0 && r.bottom > 140 && r.top < innerHeight - 160;
          })
          .at(-1) ?? document.querySelector("main article");
      if (!last) return;
      sessionStorage.setItem(`claude-read:${path}`, "1");
      summon(last, (c) => {
        react({ key: c.key, face: "happy", move: "wriggle", say: "You read all of it. Respect.", ms: 2600 });
        rise("heart", c);
      });
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, [path]);

  // /kaleidoscope: each year, the first time it's reached, gets its photo taken.
  useEffect(() => {
    if (path !== "/kaleidoscope") return;
    const shot = new Set<Element>();
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting || shot.has(e.target)) continue;
          shot.add(e.target);
          const sec = e.target.closest("section");
          if (!sec) continue;
          if (!still())
            for (const img of [...sec.querySelectorAll("img")].filter((i) => i.getBoundingClientRect().top < innerHeight).slice(0, 4)) {
              const r = img.getBoundingClientRect();
              const f = document.createElement("div");
              f.setAttribute("aria-hidden", "true");
              f.style.cssText = `position:absolute;left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${r.width}px;height:${r.height}px;background:#fff;pointer-events:none;z-index:31`;
              document.body.appendChild(f);
              f.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }).onfinish = () => f.remove();
            }
          const h = e.target.getBoundingClientRect();
          const c = nearest(claudes().filter(seen), h.left, h.top);
          if (!c) continue;
          react({ key: c.key, face: "squint", ms: 500 });
          rise("flash", c, 14, 0, 14);
        }
      },
      { rootMargin: "0px 0px -45% 0px" },
    );
    document.querySelectorAll("main h2[id^=year-]").forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [path]);

  return path === "/apple-dev" ? <TruckRide /> : null;
}

/** /apple-dev: a Claude rides on the truck's cab, wherever the truck goes. */
function TruckRide() {
  const [holder, setHolder] = useState<HTMLElement | null>(null);
  const rider = useRef<HTMLDivElement>(null);
  const size = 44;
  useEffect(() => {
    const cabOf = () => document.querySelector("[data-cab]");
    // Outside React's tree, pinned over the scene: the truck draws itself, and clips at its edges.
    const box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:absolute;overflow:hidden;pointer-events:none;z-index:1";
    document.body.appendChild(box);
    setHolder(box);
    let f = 0;
    const tick = () => {
      const cab = cabOf();
      const scene = cab?.closest("svg")?.parentElement;
      const el = rider.current;
      if (cab && scene && el) {
        const h = scene.getBoundingClientRect();
        const r = cab.getBoundingClientRect();
        Object.assign(box.style, { left: `${h.left + scrollX}px`, top: `${h.top + scrollY}px`, width: `${h.width}px`, height: `${h.height}px` });
        // The roof is the top of the cab's box, a little toward the front in this view.
        el.style.transform = `translate3d(${r.left - h.left + r.width * 0.55 - size / 2}px, ${r.top - h.top + r.height * 0.12 - (size * 10) / 16 + 12}px, 0)`;
        el.style.opacity = r.width ? "1" : "0";
      }
      f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(f);
      box.remove();
    };
  }, []);
  return holder
    ? createPortal(
        <div ref={rider} className="absolute top-0 left-0 opacity-0">
          <Critter size={size} walking={false} blinking={false} flip />
        </div>,
        holder,
      )
    : null;
}
