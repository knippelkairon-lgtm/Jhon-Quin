// Ilustrações em traço dourado usadas nos cartões da home.
const S = { stroke: "url(#gold-g)", strokeWidth: 2.4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const F = { fill: "rgba(217,179,108,.08)" };

export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <linearGradient id="gold-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dca4" /><stop offset=".5" stopColor="#d9b36c" /><stop offset="1" stopColor="#a8803a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ArtCorte() {
  return (
    <svg viewBox="0 0 220 170" className="art" aria-hidden>
      {/* tesoura */}
      <g {...S}>
        <path d="M70 92 L112 16" /><path d="M100 92 L58 16" />
        <circle cx="58" cy="118" r="17" {...F} /><circle cx="112" cy="118" r="17" {...F} />
        <path d="M64 103 L84 66" /><path d="M106 103 L86 66" />
        <circle cx="85" cy="74" r="3.2" fill="url(#gold-g)" />
      </g>
      {/* pente */}
      <g {...S} transform="rotate(-18 165 110)">
        <rect x="128" y="96" width="76" height="22" rx="5" {...F} />
        <path d="M138 118v18M148 118v18M158 118v18M168 118v18M178 118v18M188 118v18M198 118v18" />
      </g>
      {/* brilho */}
      <g {...S} strokeWidth={1.6}><path d="M176 28 v18 M167 37 h18" /><path d="M24 60 v10 M19 65 h10" /></g>
    </svg>
  );
}

export function ArtRoupa() {
  return (
    <svg viewBox="0 0 220 170" className="art" aria-hidden>
      <g {...S}>
        {/* cabide */}
        <path d="M110 22 c0-9 14-9 14 1 c0 7-8 8-14 14 L38 70 h144 L110 37" />
        {/* camisa */}
        <path d="M82 78 L56 92 L68 116 L80 108 V152 H140 V108 L152 116 L164 92 L138 78 L124 90 H96 Z" {...F} />
        <path d="M96 90 L110 108 L124 90" />
        <path d="M110 108 V150" strokeWidth={1.6} />
        {[120, 132, 144].map((y) => (<circle key={y} cx="110" cy={y} r="2" fill="url(#gold-g)" stroke="none" />))}
      </g>
      <g {...S} strokeWidth={1.6}><path d="M184 34 v16 M176 42 h16" /><path d="M26 100 v10 M21 105 h10" /></g>
    </svg>
  );
}

export function ArtProduto() {
  return (
    <svg viewBox="0 0 220 170" className="art" aria-hidden>
      <g {...S}>
        {/* perfume */}
        <rect x="42" y="74" width="68" height="74" rx="10" {...F} />
        <rect x="64" y="58" width="24" height="16" rx="2" />
        <rect x="56" y="34" width="40" height="24" rx="4" {...F} />
        <path d="M54 100 h44" strokeWidth={1.6} /><path d="M54 112 h44" strokeWidth={1.6} />
        {/* shampoo com pump */}
        <rect x="132" y="84" width="44" height="64" rx="12" {...F} />
        <rect x="146" y="70" width="16" height="14" rx="2" />
        <path d="M142 70 h24 M154 70 V54 h24" />
        <path d="M178 54 v8" />
        <path d="M140 110 h28" strokeWidth={1.6} />
      </g>
      <g {...S} strokeWidth={1.6}><path d="M118 36 v16 M110 44 h16" /><path d="M190 100 v10 M185 105 h10" /></g>
    </svg>
  );
}
