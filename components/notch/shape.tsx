import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import type { Assistant } from "./use-assistant";

const HEIGHT = 36;
const RADIUS = 32; // an 18px tile and the 14px around it
const spring = (velocity: number) => ({ type: "spring", visualDuration: 0.42, bounce: 0.3, velocity }) as const;

type Fit = (width: number, height: number, radius: number) => void;

/** The black notch. It springs to the size of whichever view is showing, and can turn around halfway. */
export default function Shape({
  assistant: { phase, button, toggle },
  label,
  views,
  view,
}: {
  assistant: Assistant;
  label: string;
  /** The first is the closed notch. It's the one in the flow, so the server sends it at its full width. */
  views: Record<string, ReactNode>;
  view: string;
}) {
  const still = useReducedMotion();
  const width = useMotionValue(0); // zero until measured
  const height = useMotionValue(HEIGHT);
  const radius = useMotionValue(HEIGHT / 2);
  const shapeWidth = useTransform(width, (w) => w || "auto");
  const corner = useTransform([height, radius], ([h, r]: number[]) => {
    const px = Math.min(h / 2, Math.max(0, r));
    return `0px 0px ${px}px ${px}px`;
  });
  const measured = useRef(false);
  const fit = useCallback<Fit>(
    (w, h, r) => {
      const ends = [[width, w], [height, h], [radius, r]] as const;
      if (measured.current && !still) ends.forEach(([value, end]) => animate(value, end, spring(value.getVelocity())));
      // After this commit: until then, what's derived from these isn't listening yet.
      else queueMicrotask(() => ends.forEach(([value, end]) => value.jump(end)));
      measured.current = true;
    },
    [still, width, height, radius],
  );
  const open = phase !== "closed";
  return (
    <motion.div
      data-notch-shape
      style={{ width: shapeWidth, height, borderRadius: corner }}
      // Drop shadows, as its shoulders curve out past its box into the edge of the screen.
      // Closed, it grows a little under the pointer, to say it opens. Tailwind's hover: is mouse only.
      className={`pointer-events-auto absolute top-0 origin-top drop-shadow-[0_6px_10px_rgb(0_0_0/0.16)] transition-[scale] duration-200 ease-[var(--ease-smooth-out)] ${open ? "" : "hover:scale-[1.04]"} before:absolute before:top-0 before:-left-2.5 before:size-2.5 before:bg-[radial-gradient(circle_at_0_100%,transparent_9.5px,#000_10px)] after:absolute after:top-0 after:-right-2.5 after:size-2.5 after:bg-[radial-gradient(circle_at_100%_100%,transparent_9.5px,#000_10px)] has-[>button:active]:scale-[0.98] dark:drop-shadow-[0_0_0.75px_rgb(255_255_255/0.55)]`}
    >
      {/* Under the status bar, where the page runs up behind it. */}
      <span aria-hidden="true" className="absolute -inset-x-2.5 bottom-[calc(100%-0.5px)] h-[env(safe-area-inset-top,0px)] bg-black" />
      {/* 44px to touch, 36px to look at. */}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close" : label}
        onClick={toggle}
        className={`peer absolute inset-x-0 top-0 cursor-pointer touch-manipulation rounded-[inherit] outline-none ${phase === "closed" || phase === "menu" ? "-bottom-2" : "h-9"}`}
      />
      <div className="pointer-events-none relative h-full overflow-hidden rounded-[inherit] bg-black text-white peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-white/80">
        {Object.entries(views).map(([name, children], i) => (
          <View key={name} on={name === view} base={i === 0} radius={name === "menu" || name === "answer" ? RADIUS : HEIGHT / 2} width={width} fit={fit}>
            {children}
          </View>
        ))}
      </div>
    </motion.div>
  );
}

function View({ on, base, radius, width, fit, children }: { on: boolean; base: boolean; radius: number; width: MotionValue<number>; fit: Fit; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const own = useMotionValue(0);
  // What's inside grows with the shape, so its edge never cuts through a button.
  const scale = useTransform([width, own], ([w, o]: number[]) => (on && w && o ? Math.min(1.04, w / o) : 1));
  useLayoutEffect(() => {
    if (!on) return;
    const node = el.current!;
    const read = () => {
      own.set(node.offsetWidth);
      fit(node.offsetWidth, node.offsetHeight, radius);
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(node);
    return () => watch.disconnect();
  }, [on, radius, fit, own]);
  return (
    <motion.div
      ref={el}
      inert={!on}
      data-live={on || undefined}
      style={{ scale }}
      className={`${base ? "relative" : "absolute top-0"} left-1/2 w-max origin-top -translate-x-1/2 transition-[opacity,filter] ease-out motion-reduce:blur-none ${on ? "opacity-100 blur-none delay-70 duration-300 [&_:is(a,button,input,label)]:pointer-events-auto" : "opacity-0 blur-[10px] duration-140"}`}
    >
      {children}
    </motion.div>
  );
}
