// Illustrated portrait of Dina, in the same hand as Awan's: grey hijab draped over the
// shoulders, dark knit vest with crochet flowers, open smile, pink accents.
const INK = "#161616";
const SHADE = "#d4d4d4";
const FOLD = "#a3a3a3";
const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx={x + 3.2 * Math.cos((angle * Math.PI) / 180)}
          cy={y + 3.2 * Math.sin((angle * Math.PI) / 180)}
          r="2.6"
          fill="#fff"
        />
      ))}
      <circle cx={x} cy={y} r="1.6" fill="#f2a7b1" />
    </g>
  );
}

export function DinaPortrait({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Illustrated portrait of Dina"
    >
      <rect width="200" height="200" fill="#fff" />

      {/* Knit vest over a white blouse */}
      <path d="M6 200C10 174 40 160 70 156H130C160 160 190 174 194 200Z" fill={INK} />
      <path d="M88 168L100 197L112 168Z" fill="#fff" {...LINE} />
      <Flower x={50} y={191} />
      <Flower x={150} y={191} />

      {/* Hijab: frames the face and drapes over the shoulders */}
      <path
        d="M100 38C127 38 145 58 146 88C147 110 144 128 138 140C154 147 164 157 168 170C152 180 126 184 100 184C74 184 48 180 32 170C36 157 46 147 62 140C56 128 53 110 54 88C55 58 73 38 100 38Z"
        fill={SHADE}
        {...LINE}
      />
      <path
        d="M68 138C82 152 118 152 132 138M58 150C70 164 86 170 100 171M142 150C132 163 118 169 106 171"
        stroke={FOLD}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Face */}
      <path
        d="M100 60C120 60 131 74 131 94V100C131 122 118 135 100 135C82 135 69 122 69 100V94C69 74 80 60 100 60Z"
        fill="#fff"
        {...LINE}
      />

      {/* Brows */}
      <path d="M81 88C84.5 86 88.5 86 92 87.5M108 87.5C111.5 86 115.5 86 119 88" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* Eyes, open and bright */}
      <ellipse cx="87" cy="97" rx="3" ry="3.4" fill={INK} />
      <ellipse cx="113" cy="97" rx="3" ry="3.4" fill={INK} />
      <circle cx="88" cy="95.8" r="0.9" fill="#fff" />
      <circle cx="114" cy="95.8" r="0.9" fill="#fff" />
      {/* Blush */}
      <ellipse cx="80" cy="110" rx="5" ry="2.8" fill="#f7cdd3" />
      <ellipse cx="120" cy="110" rx="5" ry="2.8" fill="#f7cdd3" />
      {/* Nose */}
      <path d="M100 99C98.6 104 98.2 106.5 101.4 107" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Open smile: pink mouth, a band of top teeth */}
      <path d="M88 114C94.5 112.8 105.5 112.8 112 114C110.5 121.5 106 125 100 125C94 125 89.5 121.5 88 114Z" fill="#f2a7b1" {...LINE} />
      <path d="M90.2 115.1C95.5 114.3 104.5 114.3 109.8 115.1L109.1 118C103.5 117.3 96.5 117.3 90.9 118Z" fill="#fff" />
    </svg>
  );
}
