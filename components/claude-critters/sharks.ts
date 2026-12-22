import { live } from "@/components/ascii-ocean/live";

// The sharks swim on a canvas fixed to the top left of the viewport, so their spines are already in
// viewport px. None while the dock has the background effects off: a Claude can't see a hidden shark.
function swimming() {
  const { engine, canvas } = live;
  return engine && canvas && !canvas.hidden ? engine.world.sharks : [];
}

export const sharksOn = () => swimming().length > 0;

/** The nearest shark to a point on screen: how far its body is, and which side it's on. */
export function nearestShark(x: number, y: number) {
  let d = Infinity;
  let at = x;
  for (const sh of swimming())
    for (let i = 0; i < sh.nodes.length; i += 4) {
      const e = Math.hypot(sh.nodes[i] - x, sh.nodes[i + 1] - y);
      if (e < d) [d, at] = [e, sh.nodes[i]];
    }
  return { d, x: at };
}

/**
 * Where a shark has eaten since the last call. The library doesn't keep its "eat" events for long
 * (the renderer clears them every frame), but each meal drops that shark's hunger by 0.16, and
 * nothing else lowers it.
 */
export function watchMeals() {
  const hunger = new Map<number, number>();
  return () => {
    const meals: { x: number; y: number }[] = [];
    for (const sh of swimming()) {
      const was = hunger.get(sh.id);
      if (was !== undefined && was - sh.hunger > 0.1) meals.push({ x: sh.nodes[0], y: sh.nodes[1] });
      hunger.set(sh.id, sh.hunger);
    }
    return meals;
  };
}
