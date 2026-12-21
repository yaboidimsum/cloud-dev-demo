/** Springs, so a hover that comes and goes reverses from wherever the paper is. */
export const RISE = { type: "spring", duration: 0.45, bounce: 0.18 } as const;

/** The curve where a folder's tab meets its sheet. */
export function TabShoulder() {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 28" preserveAspectRatio="none" className="h-full w-9 shrink-0 fill-current">
      <path d="M0 0C10 0 12 5 16 14S26 28 36 28H0Z" />
    </svg>
  );
}

/** White paper: an edge, a contact shadow and a soft wide one. */
export const paper =
  "bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_2px_4px_rgb(0_0_0/0.08),0_10px_20px_-8px_rgb(0_0_0/0.28)] dark:bg-zinc-100";
