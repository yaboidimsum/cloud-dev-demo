"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";

// Decided in plans/card-echo-decision.md.
const REVEAL_MS = 1300;
const HOLD_MS = 2600;
const ARRIVAL_DELAY_MS = 450;
const RING_DEPTH = 0.3; // of the card's short side
const PITCH = 5; // px between dots
const DOT = 0.6; // dot size, as a fraction of the pitch

// The contactless mark's centre on the front, as a fraction of the card.
const ORIGIN_X = 0.911;
const ORIGIN_Y = 0.149;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16,
);
const easeOut = (p: number) => 1 - (1 - p) ** 3;

type Face = "blank" | "card" | "saved";

const SaveEchoContext = createContext<{ saves: number; confirm: () => void } | null>(
  null,
);

function useSaveEcho() {
  const context = use(SaveEchoContext);
  if (!context) throw new Error("SaveEcho parts must be used within SaveEcho");
  return context;
}

export function SaveEcho({ children }: { children: ReactNode }) {
  const [saves, setSaves] = useState(0);
  return (
    <SaveEchoContext value={{ saves, confirm: () => setSaves((n) => n + 1) }}>
      {children}
    </SaveEchoContext>
  );
}

// The page can't see the Contacts app, so the click stands in for the save. When the
// download kept the page in front (desktop) it counts at once; when the contact sheet took the
// page away (iOS) the echo waits until the visitor is back.
export function SaveContactLink({ onClick, ...props }: ComponentProps<"a">) {
  const { confirm } = useSaveEcho();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    let left = false;
    let settled = false;
    const leave = () => {
      left = true;
    };
    const back = () => {
      if (left && document.visibilityState === "visible") finish(250);
    };
    const onVisibility = () => (document.visibilityState === "hidden" ? leave() : back());
    const finish = (delay: number) => {
      if (settled) return;
      settled = true;
      removeEventListener("blur", leave);
      removeEventListener("focus", back);
      removeEventListener("pageshow", back);
      document.removeEventListener("visibilitychange", onVisibility);
      setTimeout(confirm, delay);
    };
    addEventListener("blur", leave);
    addEventListener("focus", back);
    addEventListener("pageshow", back);
    document.addEventListener("visibilitychange", onVisibility);
    setTimeout(() => {
      if (!left) finish(0);
    }, 300);
  };

  return <a {...props} onClick={handleClick} />;
}

const blank = (
  <div
    aria-hidden="true"
    className="size-full rounded-[3.7cqw] bg-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
  />
);

// The card front, revealed by a dotted ring from the contactless mark on arrival, and turned
// into `saved` (then back) after each save. Elements with [data-echo] get [data-hit] when the
// ring reaches them.
export function EchoFront({ card, saved }: { card: ReactNode; saved: ReactNode }) {
  const { saves } = useSaveEcho();
  // Bottom to top. Two entries means the top one is echoing in over the other.
  const [layers, setLayers] = useState<Face[]>(["blank", "card"]);
  const host = useRef<HTMLDivElement>(null);
  const incoming = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (saves === 0) return;
    setLayers((now) => (now.length === 1 && now[0] === "card" ? ["card", "saved"] : now));
  }, [saves]);

  useEffect(() => {
    if (layers.length !== 1 || layers[0] !== "saved") return;
    const id = setTimeout(() => setLayers(["saved", "card"]), HOLD_MS);
    return () => clearTimeout(id);
  }, [layers]);

  useEffect(() => {
    if (layers.length !== 2) return;
    const [from, to] = layers;
    const el = incoming.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const targets = [...el.querySelectorAll<HTMLElement>("[data-echo]")];
    const done = () => setLayers([to]);
    let raf = 0;
    let timer = 0;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((t) => (t.dataset.hit = ""));
      el.style.clipPath = "none";
      el.style.opacity = "0";
      el.style.transition = "opacity 200ms ease-out";
      raf = requestAnimationFrame(() => (el.style.opacity = "1"));
      timer = window.setTimeout(done, 220);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }

    const begin = () => {
      // offsetWidth ignores the arrival transform, so the geometry is the card's own.
      const w = host.current!.offsetWidth;
      const h = host.current!.offsetHeight;
      const dpr = devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ox = w * ORIGIN_X;
      const oy = h * ORIGIN_Y;
      const diag = Math.hypot(w, h);
      const box = host.current!.getBoundingClientRect();
      const scale = w / box.width;
      const hits = targets.map((t) => {
        const r = t.getBoundingClientRect();
        const x = (r.left + r.width / 2 - box.left) * scale;
        const y = (r.top + r.height / 2 - box.top) * scale;
        return { t, d: Math.hypot(x - ox, y - oy) };
      });

      const width = Math.min(w, h) * RING_DEPTH * 0.55;
      // Either side of the mask edge, dots of card white thin out, so the old face breaks up
      // into dots and the new one assembles from them.
      const lead = width * 1.6;
      const rMax = Math.hypot(ox, h - oy) + 2 * lead + width;
      const size = PITCH * DOT;
      const cols = Math.ceil(w / PITCH);
      const rows = Math.ceil(h / PITCH);
      const start = performance.now();

      const frame = (now: number) => {
        const p = Math.min(1, (now - start) / REVEAL_MS);
        const R = easeOut(p) * rMax;
        const edge = R + lead;
        el.style.clipPath = `circle(${edge}px at ${ox}px ${oy}px)`;
        for (const { t, d } of hits) {
          if (!("hit" in t.dataset) && R - lead * 0.5 >= d) t.dataset.hit = "";
        }

        ctx.clearRect(0, 0, w, h);
        const fade = (1 - p) ** 1.1;
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const cx = (i + 0.5) * PITCH;
            const cy = (j + 0.5) * PITCH;
            const r = Math.hypot(cx - ox, cy - oy);
            const threshold = BAYER[(j % 4) * 4 + (i % 4)];
            if (1 - Math.abs(r - edge) / lead > threshold) {
              ctx.fillStyle = "#fff";
              ctx.fillRect(i * PITCH, j * PITCH, PITCH, PITCH);
            }
            if (Math.exp(-(((r - R) / width) ** 2)) * fade > threshold) {
              ctx.fillStyle = `oklch(0.7 0.16 ${Math.round(360 * ((r / diag + p * 0.3) % 1))})`;
              ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
            }
          }
        }

        if (p < 1) raf = requestAnimationFrame(frame);
        else {
          ctx.clearRect(0, 0, w, h);
          done();
        }
      };
      raf = requestAnimationFrame(frame);
    };

    if (from === "blank") timer = window.setTimeout(begin, ARRIVAL_DELAY_MS);
    else begin();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [layers]);

  const render = (face: Face) =>
    face === "blank" ? blank : face === "card" ? card : saved;

  return (
    <div ref={host} className="relative size-full">
      {layers.map((face, i) => {
        const top = layers.length === 2 && i === 1;
        return (
          <div
            key={face}
            ref={top ? incoming : undefined}
            data-echo-incoming={top || undefined}
            className="absolute inset-0"
            // Masked in the server HTML too, so the arrival never flashes the front first.
            style={
              top
                ? { clipPath: `circle(0px at ${ORIGIN_X * 100}% ${ORIGIN_Y * 100}%)` }
                : undefined
            }
            aria-hidden={top || undefined}
          >
            {render(face)}
          </div>
        );
      })}
      <noscript
        dangerouslySetInnerHTML={{
          __html: "<style>[data-echo-incoming]{clip-path:none!important}</style>",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full rounded-[3.7cqw] select-none"
      />
      <span className="sr-only" aria-live="polite">
        {layers[layers.length - 1] === "saved" ? "Contact saved" : ""}
      </span>
    </div>
  );
}
