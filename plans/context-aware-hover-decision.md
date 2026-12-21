# Context-aware hover, for a LinkedIn post — decided at /context-aware-hover

One cursor drives two panels, so the only thing that differs is how each side reacts.

## Kept: Trace
- The Axen cover from Selected work on both sides, running the same Bloom reveal. Plain always
  starts in the middle; context-aware starts where the cursor crossed the edge.
- The working is drawn on top: the cursor's last 90 positions (blue), the entry point, the
  reveal's circle and the gap between the two (orange). A large live number gives the gap in px.
- Moves by itself on a six-leg path until someone points at it, and again 0.9s after they leave.
  Never by itself with reduced motion.
- Speeds: 1×, ½×, ¼×. For recording: H hides the controls, F cycles fill / 4:5 / 1:1 / 16:9,
  R restarts the cursor.
- No dock or footer on the page. Not indexed and not linked from the site.

## Rejected
- **Twin**: the bare covers. The difference was easy to miss at full speed.
- **Set**: a button, a menu and a cover. Three small demos split the attention.
- **Wall**: a grid of tiles that keeps the cursor's path. Striking, but not a real interface.
