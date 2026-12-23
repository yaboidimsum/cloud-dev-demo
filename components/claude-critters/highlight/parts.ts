// Home's components as React knows them, for React's highlighting: the root, each component on the page,
// and the things inside them.
const sec = (id: string) => `section[aria-labelledby="${id}"]`;

export const ROOT = "HomeView";

/** Each component on the page, with the name it has in the code. */
export const TOP: [selector: string, name: string][] = [
  ["main header > div:nth-child(1)", "Profile"],
  ["main header > div:nth-child(2)", "Intro"],
  ["main header > p", "ContactSheet"],
  [sec("press-heading"), "PressCards"],
  [sec("work-heading"), "SelectedWork"],
  [sec("craft-heading"), "HomeCraft"],
  [sec("games-heading"), "SelectedWork"],
  [sec("testimonials-heading"), "Testimonials"],
  [sec("places-heading"), "Folders"],
  [sec("education-heading"), "Passes"],
  [sec("activity-heading"), "HomeContributions"],
  [sec("book-heading"), "BookCall"],
  ["body footer:not(main footer)", "SiteFooter"],
  ["[data-dock]", "Dock"],
  ["[data-notch-shape]", "Notch"],
];

/** What's inside them: outlined, not named. */
export const KIDS = [
  "main header nav > a",
  `${sec("press-heading")} button`,
  `${sec("work-heading")} ul > li`,
  `${sec("craft-heading")} > div > div:first-child > *`,
  `${sec("games-heading")} ul > li`,
  `${sec("testimonials-heading")} ul > li`,
  `${sec("places-heading")} ul > li`,
  `${sec("education-heading")} ul > li`,
  `${sec("book-heading")} > div > div:first-child > div > *`,
];

/** The swift, when it's out. */
export const BIRD = "[data-swift-layer] > div";
/** Where the page's components are fixed to the screen instead of scrolling with it. */
export const FIXED = "[data-dock], [data-notch], [data-swift-layer]";
/** Layers drawn over the page by the eggs: what they change isn't a render of the page. */
export const OURS = "[data-overlay], [data-critters], [data-swift-layer]";
