import experience from "@/data/experience.json";

// Where the roles in experience.json were, as Home's "Previously at" shows them: a short name,
// a one-colour logo and the logo's own hue. In this order; places with a role that's still
// "Present" stay out by not being listed.
const PLACES: {
  /** The start of the company name in experience.json. */
  company: string;
  /** A newline is where it breaks on the card. */
  name: string;
  /** In public/experience/marks, with its width over its height. Without one, just the name. */
  mark?: { file: string; ratio: number };
  /** OKLCH hue, measured from the logo. Without one, the card stays grey. */
  hue?: number;
  /** A shorter title than the one in experience.json. */
  title?: string;
}[] = [
  { company: "Apple Developer Academy", name: "Apple Developer\nAcademy", mark: { file: "apple-developer-academy", ratio: 0.84 }, hue: 257, title: "Product Development Engineer, iOS" },
  { company: "Avalon AI", name: "Avalon AI", mark: { file: "avalon-ai", ratio: 1.36 }, hue: 225 },
  { company: "Engramind", name: "Engramind", hue: 300 },
  { company: "Astra Insurance", name: "Astra Insurance", mark: { file: "astra-insurance", ratio: 1.14 }, hue: 252, title: "UI/UX Designer, Design System" },
  { company: "Bangkit", name: "Bangkit", mark: { file: "bangkit", ratio: 1 }, hue: 28 },
  { company: "Software House TC", name: "Software\nHouse TC", mark: { file: "its", ratio: 1.84 }, hue: 262 },
  { company: "Alpha Academy", name: "Alpha Academy", mark: { file: "alpha-academy", ratio: 0.64 }, hue: 62 },
  { company: "COMPFEST", name: "COMPFEST", mark: { file: "compfest", ratio: 1.01 } },
  { company: "Smart City", name: "KCKS Lab, ITS", hue: 262 },
  { company: "Information Intelligent", name: "MCI Lab, ITS", hue: 262 },
  { company: "Skill Academy", name: "Skill Academy", mark: { file: "skill-academy", ratio: 1.23 }, hue: 195, title: "AI Mastery Bootcamp" },
  { company: "Himpunan Mahasiswa", name: "HMTC ITS", mark: { file: "hmtc-its", ratio: 1.13 }, hue: 215 },
];

export type Place = {
  name: string;
  mark?: { file: string; ratio: number };
  hue?: number;
  /** The latest role there. */
  title: string;
  /** Its dates, or how many roles there were and over which years. */
  when: string;
};

export const places: Place[] = PLACES.map(({ company, name, mark, hue, title }) => {
  const roles = experience.workHistory.filter((job) => job.company.startsWith(company));
  if (!roles.length) throw new Error(`No role at "${company}" in experience.json`);
  const latest = roles[0];
  const first = roles[roles.length - 1].period.match(/\d{4}/)?.[0];
  const last = latest.period.match(/\d{4}$/)?.[0];
  return {
    name,
    mark,
    hue,
    title: title ?? latest.title,
    when: roles.length > 1 ? `${roles.length} roles, ${first}–${last}` : latest.period.replace(" - ", " – "),
  };
});
