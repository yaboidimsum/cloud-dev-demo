// Illustrated portrait of Awan: flat black tee, flat hair, minimal ink features, pink accents.
const INK = "#161616";
const SHADE = "#d4d4d4";
const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Portrait({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Illustrated portrait of Awan"
    >
      <rect width="200" height="200" fill="#fff" />

      {/* Longer hair at the nape, showing either side of the neck */}
      <path d="M61 98C57 114 60 126 68 134L86 136V118Z" fill={INK} />
      <path d="M139 98C143 114 140 126 132 134L114 136V118Z" fill={INK} />

      {/* Neck, with the chin casting a shadow */}
      <path d="M85 122C85 138 84 150 79 158C89 167 111 167 121 158C116 150 115 138 115 122Z" fill="#fff" {...LINE} />
      <path d="M85.6 124H114.4V140C108 152 92 152 85.6 140Z" fill={SHADE} />

      {/* Plain black crew-neck tee */}
      <path
        d="M8 200C12 170 44 154 78 153C87 166 113 166 122 153C156 154 188 170 192 200Z"
        fill={INK}
      />

      {/* Ears */}
      <ellipse cx="65" cy="106" rx="6.5" ry="9" fill="#fff" {...LINE} />
      <ellipse cx="135" cy="106" rx="6.5" ry="9" fill="#fff" {...LINE} />

      {/* Face */}
      <path
        d="M66 90C66 66 82 56 100 56C118 56 134 66 134 90V104C134 127 119 141 100 141C81 141 66 127 66 104Z"
        fill="#fff"
        {...LINE}
      />

      {/* Hair: flat mop with a heavy straight fringe */}
      <path
        d="M60 104C52 84 53 60 66 47C80 32 120 30 136 46C148 59 148 84 140 104L135 101L134 93L130 86L124 92L118 85L110 92L102 86L94 92L86 86L78 91L71 86L66 93L65 101Z"
        fill={INK}
      />
      <path d="M96 42C104 40.5 112 41 118 43M110 50C116 50.5 121 52.5 125 56" stroke="#6b6b6b" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Brows */}
      <path d="M80 95C84 93.5 88 93.5 91 94.5M109 94.5C112 93.5 116 93.5 120 95" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* Eyes, squeezed shut from laughing */}
      <path d="M81 104C84 101 88 101 91 104M109 104C112 101 116 101 119 104" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* Blush */}
      <ellipse cx="78" cy="114" rx="5.5" ry="3" fill="#f7cdd3" />
      <ellipse cx="122" cy="114" rx="5.5" ry="3" fill="#f7cdd3" />
      {/* Nose */}
      <path d="M100 105C98.5 110 98 112.5 101.5 113" stroke={INK} strokeWidth="2.3" fill="none" strokeLinecap="round" />
      {/* Open laugh: pink mouth, a band of top teeth */}
      <path d="M88.5 120C95 118.5 105 118.5 111.5 120C110.5 129 106 133.5 100 133.5C94 133.5 89.5 129 88.5 120Z" fill="#f2a7b1" {...LINE} />
      <path d="M90.8 121.1C96 120.2 104 120.2 109.2 121.1L108.6 124.3C103 123.5 97 123.5 91.4 124.3Z" fill="#fff" />
    </svg>
  );
}
