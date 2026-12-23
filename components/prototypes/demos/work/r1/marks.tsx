import { P } from "./paths";

// The four projects' real logos. `ink` flattens a logo to one colour.
type M = { ink?: string; className?: string };
const e = "ease-(--ease-smooth-out) motion-reduce:transition-none";

export function HitchMark({ ink, className }: M) {
  return (
    <svg viewBox="80 80 280 280" className={className} aria-hidden="true">
      <circle cx="317" cy="124" r="36" fill={ink ?? "#ff785b"} />
      <path d="M266 174 101 251H189V340Z" fill={ink ?? "#fff"} stroke={ink ?? "#fff"} strokeWidth="23" strokeLinejoin="round" className={`transition-transform duration-400 ${e} group-hover:translate-x-[9px] group-hover:-translate-y-[9px]`} />
    </svg>
  );
}
export function StellaMark({ ink, a = "#00b0ba", b = "#fff", className }: M & { a?: string; b?: string }) {
  return (
    <svg viewBox="250 240 760 820" className={className} aria-hidden="true">
      <g fillRule="evenodd">
        <path d={P.stella_a} fill={ink ?? a} className={`origin-[630px_650px] transition-transform duration-400 ${e} group-hover:-rotate-12`} />
        <path d={P.stella_b} fill={ink ?? b} className={`origin-[630px_650px] transition-transform duration-400 ${e} group-hover:-rotate-12`} />
      </g>
    </svg>
  );
}
export function OatsMark({ ink, bowlOnly, className }: M & { bowlOnly?: boolean }) {
  const hop = `transition-transform duration-400 ${e} group-hover:-translate-y-[42px]`;
  const c = (v: string) => (ink ? "none" : v);
  return (
    <svg viewBox={bowlOnly ? "95 -20 1220 1150" : "95 40 1220 1740"} className={className} aria-hidden="true">
      <g fillRule="evenodd">
        <path d={P.oats_yellow} fill={c("#f3cc40")} />
        <g className={hop}>
          <path d={P.oats_pink} fill={c("#f07076")} />
          <path d={P.oats_red} fill={c("#e6212d")} />
          <path d={P.oats_blue} fill={c("#2d69b4")} />
          <path d={P.oats_dark} fill={ink ?? "#8c0a14"} />
          <path d={P.oats_navy} fill={ink ?? "#00146e"} />
        </g>
        <path d={P.oats_green} fill={ink ?? "#005f00"} />
      </g>
    </svg>
  );
}
const BARS = [[42, 0.5], [63, 0.75], [77, 1], [63, 0.75], [42, 0.5]];
export function AxenMark({ ink, className }: M) {
  return (
    <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
      {BARS.map(([w, o], i) => (
        <rect key={i} x="0" y={i * 14 + 1.5} width={w} height="5.5" rx="2.75" fill={ink ?? "#ff5c1f"} opacity={o} className={`origin-left transition-transform duration-400 ${e} ${i === 2 ? "" : i % 2 ? "group-hover:scale-x-[1.22]" : "group-hover:scale-x-[1.83]"}`} />
      ))}
    </svg>
  );
}
