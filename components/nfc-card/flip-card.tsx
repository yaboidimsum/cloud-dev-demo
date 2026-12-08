"use client";

import {
  createContext,
  use,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import styles from "./nfc-card.module.css";

const FLICK_VELOCITY = 500;
const COMMIT_FRACTION = 0.25;
const CHANGED_MIND_PX = 10;
const STILL_MS = 90;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// Edge slices, back to front, kept just inside the faces so they never z-fight them.
const SLICES = Array.from({ length: 7 }, (_, i) => {
  const z = (i / 6 - 0.5) * 0.92;
  return { z, l: 0.9 - 0.1 * (1 - Math.abs(z) * 2) };
});

type Turn = { velocity?: number; instant?: boolean };

type FlipCardContextValue = {
  rotation: MotionValue<number>;
  side: "front" | "back";
  // The angle the card is resting at or heading to.
  restAngle: () => number;
  turnTo: (angle: number, turn?: Turn) => void;
};

const FlipCardContext = createContext<FlipCardContextValue | null>(null);

function useFlipCard() {
  const context = use(FlipCardContext);
  if (!context) {
    throw new Error("FlipCard parts must be used within FlipCard");
  }
  return context;
}

export function FlipCard({ children }: { children: ReactNode }) {
  const rotation = useMotionValue(0);
  const rest = useRef(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const reduceMotion = useReducedMotion();

  const turnTo = (angle: number, { velocity, instant }: Turn = {}) => {
    rest.current = angle;
    setSide(angle % 360 === 0 ? "front" : "back");

    if (instant || reduceMotion) {
      rotation.jump(angle);
      return;
    }

    animate(rotation, angle, {
      type: "spring",
      stiffness: 190,
      damping: velocity === undefined ? 27 : 21,
      velocity,
    });
  };

  return (
    <FlipCardContext
      value={{ rotation, side, restAngle: () => rest.current, turnTo }}
    >
      {children}
    </FlipCardContext>
  );
}

export function FlipCardBody({
  front,
  back,
}: {
  front: ReactNode;
  back: ReactNode;
}) {
  const { rotation, side, restAngle, turnTo } = useFlipCard();
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef({ from: 0, anchor: 0, width: 1, furthest: 0, movedAt: 0 });
  const dragged = useRef(false);

  const shadowScale = useTransform(rotation, (angle) =>
    Math.max(Math.abs(Math.cos(toRadians(angle))), 0.1),
  );
  const sheen = useTransform(
    rotation,
    (angle) => Math.abs(Math.sin(toRadians(angle))),
  );

  const sheenShift = useTransform(
    rotation,
    (angle) => `${Math.cos(toRadians(angle)) * 60}%`,
  );

  const handlePan = (_: PointerEvent, { offset }: PanInfo) => {
    // Motion defers onPanStart past the first onPan, so the drag begins here.
    if (!dragged.current) {
      rotation.stop();
      dragged.current = true;
      drag.current = {
        from: rotation.get(),
        anchor: offset.x,
        width: stage.current!.offsetWidth,
        furthest: 0,
        movedAt: 0,
      };
    }

    const { from, anchor, width, furthest } = drag.current;
    const travel = offset.x - anchor;
    rotation.set(from + (travel / width) * 180);
    drag.current.furthest = Math.max(furthest, Math.abs(travel));
    drag.current.movedAt = performance.now();
  };

  const handlePanEnd = (event: PointerEvent, { offset, velocity }: PanInfo) => {
    const { anchor, width, furthest, movedAt } = drag.current;
    const travel = offset.x - anchor;
    const direction = Math.sign(travel);
    const cancelled = event.type === "pointercancel";
    const changedMind = furthest - Math.abs(travel) >= CHANGED_MIND_PX;
    const placed = performance.now() - movedAt > STILL_MS;
    const speed = placed ? 0 : velocity.x;

    const flicked =
      Math.abs(speed) > FLICK_VELOCITY && Math.sign(speed) === direction;
    const farEnough = Math.abs(travel) > width * COMMIT_FRACTION;
    const commits = !cancelled && !changedMind && (flicked || farEnough);

    const halfTurns = Math.max(1, Math.round(Math.abs(travel) / width));
    turnTo(restAngle() + (commits ? direction * halfTurns * 180 : 0), {
      velocity: (speed / width) * 180,
    });
  };

  const handleClick = () => {
    if (dragged.current) return;
    turnTo(restAngle() + 180);
  };

  return (
    <div className={cn("@container", styles.arrive)}>
      {/* FlipCardToggle is the keyboard and screen reader path to the same action. */}
      <motion.div
        ref={stage}
        className={styles.stage}
        data-held={held || undefined}
        onPointerDown={() => {
          dragged.current = false;
          setHeld(true);
        }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        onClick={handleClick}
      >
        <motion.div className={styles.shadow} style={{ scaleX: shadowScale }} />
        <motion.div className={styles.body} style={{ rotateY: rotation }}>
          {SLICES.map(({ z, l }) => (
            <div
              key={z}
              aria-hidden="true"
              className={styles.slice}
              style={{ "--z": z, "--l": l } as CSSProperties}
            />
          ))}
          <div className={styles.face} aria-hidden={side !== "front"}>
            {front}
            <motion.div className={styles.sheen} style={{ opacity: sheen, x: sheenShift }} />
          </div>
          <div
            className={cn(styles.face, styles.back)}
            aria-hidden={side !== "back"}
          >
            {back}
            <motion.div className={styles.sheen} style={{ opacity: sheen, x: sheenShift }} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function FlipCardToggle({
  className,
  onClick,
  ...props
}: ComponentProps<typeof Button>) {
  const { side, restAngle, turnTo } = useFlipCard();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    // A click with no detail came from the keyboard.
    turnTo(restAngle() + 180, { instant: event.detail === 0 });
  };

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={side === "back"}
      className={cn("aria-pressed:bg-accent", className)}
      onClick={handleClick}
      {...props}
    />
  );
}
