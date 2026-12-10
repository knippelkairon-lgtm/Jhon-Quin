// Ícones 2D minimalistas (traço fino) usados nos cartões da home.
const P = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "ic", "aria-hidden": true };

export function IcTesoura() {
  return (
    <svg {...P}>
      <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.12 15.88" /><path d="M14.8 14.8 20 20" /><path d="M8.12 8.12 12 12" />
    </svg>
  );
}
export function IcCamisa() {
  return (
    <svg {...P}>
      <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
    </svg>
  );
}
export function IcPerfume() {
  return (
    <svg {...P}>
      <rect x="5" y="10" width="14" height="11" rx="2.5" />
      <rect x="9" y="6.5" width="6" height="3.5" rx=".8" />
      <rect x="8.5" y="2.5" width="7" height="4" rx="1" />
      <path d="M9 15.5h6" />
    </svg>
  );
}
