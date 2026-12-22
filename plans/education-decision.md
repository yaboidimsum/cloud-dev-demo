# Education: decided from /proto/education

Home's Education is two Wallet passes, the Apple Developer Academy and ITS, turning over like /card
and growing to fit their back. Skills and Certificates stay as the line of links underneath.

## The pass

- Front: the logo (a mask, white), the short name, the years, then the one fact that matters as the
  headline ("1 of 100 scholars, first cohort", "Cum Laude, GPA 3.73"), and the degree. 208px tall.
  Graphite for the Academy, ITS blue for ITS.
- Back: the full degree, where and when, and every line of the description. Nothing is cut: the
  pass grows to fit it.

## The turn, as on /card

- A 3D turn on the same spring as /card (stiffness 190, damping 27), with a 4px edge (card-shaped
  slices through the thickness), a sheen that peaks edge-on, and a shadow that narrows as it turns.
- The height follows the turn: halfway round, halfway between the front's height and the back's.
- Each face has its own translateZ, or WebKit shows the front through the back, mirrored; and the
  pass is a div with role="button", because WebKit flattens 3D inside a <button>.
- Keyboard (Enter, Space) turns it straight over; reduced motion too.

## Rejected

- First round: Widgets (3.73 and 1/100 as big numbers, Activity rings that were simply full) and a
  Settings-style list (clear, but an app screen more than a portfolio).
- Second round, for the cut-off back: a Drawer that slides details out from under the pass (the
  degree twice, the page moves), and a Sheet over the page (out of place for two passes). The first
  2D squash-and-swap flip worked everywhere but didn't feel like /card.
