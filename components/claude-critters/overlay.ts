// Layers the eggs on Home draw on, over everything and letting every click through. They're marked, so
// React's highlighting can tell what they change from what the page changes.

/** A layer as tall as the page, which scrolls with it. */
export function pageLayer() {
  const el = document.createElement("div");
  el.dataset.overlay = "";
  el.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${document.documentElement.scrollHeight}px;pointer-events:none;z-index:32;overflow:clip`;
  document.body.append(el);
  return el;
}

/** A layer over the screen, which doesn't. */
export function screenLayer() {
  const el = document.createElement("div");
  el.dataset.overlay = "";
  el.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:45;overflow:clip";
  document.body.append(el);
  return el;
}
