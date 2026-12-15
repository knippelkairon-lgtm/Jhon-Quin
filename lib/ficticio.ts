// Imagens ilustradas (SVG) só para apresentação do catálogo de exemplo. Troque por fotos reais no painel quando quiser.
export const TIPOS = ["camiseta", "calca", "bone", "camisa", "pomada", "shampoo", "perfume", "oleo"] as const;
export type Tipo = (typeof TIPOS)[number];

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
function rgb(h0: string): [number, number, number] { const h = h0.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function mix(h: string, to: number, a: number) { const [r, g, b] = rgb(h); const f = (c: number) => clamp(c + (to - c) * a); return `#${[f(r), f(g), f(b)].map((x) => x.toString(16).padStart(2, "0")).join("")}`; }
const claro = (h: string) => mix(h, 255, 0.28);
const escuro = (h: string) => mix(h, 0, 0.35);
const lum = (h: string) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const tinta = (h: string) => (lum(h) > 0.55 ? "#1b1710" : "#f3e7c6");
const esc = (s: string) => s.replace(/[^A-Za-z0-9ÁÀÂÃÉÊÍÓÔÕÚÇáàâãéêíóôõúç .\-]/g, "").slice(0, 16);

const BASE = (corpo: string, id: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000">
<defs>
<radialGradient id="bg${id}" cx="50%" cy="36%" r="80%"><stop offset="0" stop-color="#342f22"/><stop offset=".6" stop-color="#181510"/><stop offset="1" stop-color="#0a0907"/></radialGradient>
<filter id="bl${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
<linearGradient id="sh${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
<linearGradient id="gd${id}" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2c"/><stop offset=".35" stop-color="#f3dca4"/><stop offset=".7" stop-color="#c79a45"/><stop offset="1" stop-color="#6e5220"/></linearGradient>
</defs>
<rect width="400" height="500" fill="url(#bg${id})"/>
<ellipse cx="200" cy="462" rx="130" ry="13" fill="#000" opacity=".55" filter="url(#bl${id})"/>
${corpo}
</svg>`;

function camiseta(c: string, v: number, t: string, id: string) {
  const f = c, k = escuro(c), ink = tinta(c);
  const corpo = (costas: boolean) => `
<path d="M140 70Q170 ${costas ? 84 : 98} 200 ${costas ? 84 : 98}Q230 ${costas ? 84 : 98} 260 70L335 105L375 185L322 210L305 175V428Q305 440 293 440H107Q95 440 95 428V175L78 210L25 185L65 105Z" fill="${f}" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>
<path d="M140 70Q170 ${costas ? 84 : 98} 200 ${costas ? 84 : 98}Q230 ${costas ? 84 : 98} 260 70L335 105L375 185L322 210L305 175V428Q305 440 293 440H107Q95 440 95 428V175L78 210L25 185L65 105Z" fill="url(#sh${id})"/>
<path d="M146 72Q200 ${costas ? 100 : 128} 254 72" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round" opacity=".9"/>
<path d="M146 72Q200 ${costas ? 100 : 128} 254 72" fill="none" stroke="${claro(f)}" stroke-width="2" stroke-linecap="round" opacity=".5" transform="translate(0 4)"/>
<path d="M95 176Q108 168 120 176M305 176Q292 168 280 176" stroke="${k}" stroke-width="1.5" fill="none" opacity=".6"/>
<path d="M150 260Q180 300 160 400M250 250Q225 310 245 405M200 200Q210 230 195 280" stroke="#000" stroke-opacity=".12" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M95 424H305" stroke="${k}" stroke-width="1.4" stroke-dasharray="4 3" opacity=".7"/>`;
  if (v === 1) return BASE(`${corpo(false)}<text x="248" y="150" font-family="Georgia,serif" font-style="italic" font-size="20" fill="${ink}" opacity=".9" text-anchor="middle">JQ</text>`, id);
  if (v === 2) return BASE(`${corpo(true)}<text x="200" y="190" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 26 : 34}" fill="${ink}" text-anchor="middle" letter-spacing="3">${t || "COUNTRY"}</text><path d="M120 206H280M150 216H250" stroke="${ink}" stroke-width="2" opacity=".7"/><text x="200" y="240" font-family="Georgia,serif" font-size="12" fill="${ink}" text-anchor="middle" letter-spacing="5" opacity=".8">JHON QUIN</text>`, id);
  return BASE(`<g transform="translate(36 40) rotate(-6 200 250) scale(.84)">${corpo(false)}<text x="200" y="230" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 28 : 38}" fill="${ink}" text-anchor="middle" letter-spacing="3">${t || "COUNTRY"}</text><rect x="168" y="244" width="64" height="3" fill="${ink}" opacity=".7"/></g>
<g transform="rotate(8 330 420)"><rect x="295" y="395" width="70" height="42" rx="4" fill="#efe3c4"/><circle cx="305" cy="405" r="3" fill="#222"/><text x="332" y="421" font-family="Georgia,serif" font-size="10" text-anchor="middle" fill="#2a2114">JQ</text><text x="332" y="431" font-family="Georgia,serif" font-size="7" text-anchor="middle" fill="#6b5a35">ORIGINAL</text></g>`, id);
}

function calca(c: string, v: number, t: string, id: string) {
  const k = escuro(c), cl = claro(c);
  const pernas = `<path d="M118 52H282L294 96L302 440H214L204 176H196L186 440H98L106 96Z" fill="${c}" stroke="${k}" stroke-width="2" stroke-linejoin="round"/>
<path d="M118 52H282L294 96L302 440H214L204 176H196L186 440H98L106 96Z" fill="url(#sh${id})"/>
<rect x="116" y="42" width="168" height="26" rx="3" fill="${c}" stroke="${k}" stroke-width="2"/><rect x="116" y="42" width="168" height="26" rx="3" fill="url(#sh${id})"/>
<path d="M104 436H190M210 436H298" stroke="${cl}" stroke-width="3" opacity=".55"/>
<path d="M150 260Q170 330 160 420M250 260Q232 330 242 420" stroke="#000" stroke-opacity=".1" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const frente = `${pernas}
<path d="M200 68V172Q205 182 200 182" stroke="${cl}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
<path d="M124 70Q130 128 188 120M276 70Q270 128 212 120" stroke="${cl}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
<circle cx="200" cy="55" r="6.5" fill="url(#gd${id})"/><circle cx="122" cy="102" r="3.4" fill="url(#gd${id})"/><circle cx="278" cy="102" r="3.4" fill="url(#gd${id})"/>
<path d="M142 42v26M178 42v26M222 42v26M258 42v26" stroke="${k}" stroke-width="5" opacity=".55"/>`;
  const costas = `${pernas}
<path d="M120 70Q200 112 280 70" stroke="${cl}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
<path d="M200 112V176" stroke="${cl}" stroke-width="1.6" stroke-dasharray="4 3"/>
<path d="M128 124H184V176L156 192L128 176Z M216 124H272V176L244 192L216 176Z" fill="none" stroke="${cl}" stroke-width="1.8" stroke-dasharray="4 3"/>
<path d="M134 134Q156 168 178 134M222 134Q244 168 266 134" stroke="${cl}" stroke-width="1.4" fill="none"/>
<rect x="228" y="76" width="34" height="18" rx="2" fill="#c79a45"/><text x="245" y="89" font-family="Georgia,serif" font-size="9" text-anchor="middle" fill="#2a2114">${t.slice(0, 6) || "JQ"}</text>`;
  if (v === 1) return BASE(frente, id);
  if (v === 2) return BASE(costas, id);
  return BASE(`<g transform="translate(-95 -20) scale(1.45)">${frente}</g><circle cx="338" cy="150" r="5" fill="url(#gd${id})"/>`, id);
}

function bone(c: string, v: number, t: string, id: string) {
  const k = escuro(c), cl = claro(c), ink = tinta(c);
  const cupula = `<path d="M82 290Q80 128 200 124Q320 128 318 290Q200 312 82 290Z" fill="${c}" stroke="${k}" stroke-width="2"/><path d="M82 290Q80 128 200 124Q320 128 318 290Q200 312 82 290Z" fill="url(#sh${id})"/>`;
  if (v === 1) return BASE(`${cupula}
<path d="M200 126Q150 200 150 296M200 126Q250 200 250 296M200 126V303" stroke="${k}" stroke-width="1.6" fill="none" opacity=".7"/>
<circle cx="200" cy="127" r="7" fill="${k}"/><path d="M70 294Q200 336 330 294Q352 346 200 374Q48 346 70 294Z" fill="${k}" stroke="${escuro(k)}" stroke-width="2"/><path d="M84 306Q200 342 316 306" stroke="${cl}" stroke-width="1.5" stroke-dasharray="4 3" fill="none" opacity=".6"/>
<rect x="166" y="190" width="68" height="52" rx="8" fill="${tinta(c)}" opacity=".95"/><text x="200" y="224" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 6 ? 14 : 22}" fill="${c}" text-anchor="middle" letter-spacing="1">${t || "JQ"}</text>`, id);
  if (v === 2) return BASE(`<g transform="translate(0 20)"><path d="M70 300Q66 150 190 140Q300 142 312 296Z" fill="${c}" stroke="${k}" stroke-width="2"/><path d="M70 300Q66 150 190 140Q300 142 312 296Z" fill="url(#sh${id})"/>
<path d="M300 292Q372 296 394 328Q330 346 262 312Z" fill="${k}" stroke="${escuro(k)}" stroke-width="2"/><path d="M190 142Q130 210 120 300M190 142Q215 220 212 302" stroke="${k}" stroke-width="1.6" fill="none" opacity=".7"/><circle cx="190" cy="143" r="7" fill="${k}"/>
<path d="M70 300Q190 322 312 296" stroke="${k}" stroke-width="10" fill="none"/><path d="M80 303Q190 322 302 299" stroke="${cl}" stroke-width="1.5" stroke-dasharray="4 3" fill="none" opacity=".6"/></g>`, id);
  return BASE(`<g transform="translate(0 10)"><path d="M82 290Q80 128 200 124Q320 128 318 290Z" fill="${c}" stroke="${k}" stroke-width="2"/><path d="M82 290Q80 128 200 124Q320 128 318 290Z" fill="url(#sh${id})"/>
<path d="M200 126V290M200 126Q150 200 150 290M200 126Q250 200 250 290" stroke="${k}" stroke-width="1.6" fill="none" opacity=".7"/><circle cx="200" cy="127" r="7" fill="${k}"/>
<rect x="104" y="290" width="192" height="46" rx="6" fill="${k}" stroke="${escuro(k)}" stroke-width="2"/><path d="M104 313H296" stroke="${c}" stroke-width="12" opacity=".55"/>
${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<circle cx="${128 + i * 18}" cy="313" r="3.6" fill="#0a0907"/>`).join("")}
<rect x="176" y="318" width="48" height="12" rx="2" fill="url(#gd${id})"/><text x="200" y="327" font-family="Georgia,serif" font-size="8" text-anchor="middle" fill="#2a2114">JQ</text></g>`, id);
}

function camisa(c: string, v: number, t: string, id: string) {
  const k = escuro(c), cl = claro(c);
  const xadrez = `<pattern id="xz${id}" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="${c}"/><rect x="0" width="10" height="26" fill="#000" opacity=".28"/><rect y="0" width="26" height="10" fill="#000" opacity=".28"/><rect x="16" width="2" height="26" fill="#fff" opacity=".16"/><rect y="16" width="26" height="2" fill="#fff" opacity=".16"/></pattern>`;
  const forma = `M140 70L65 105L40 330L92 336L102 190V440H298V190L308 336L360 330L335 105L260 70Q200 100 140 70Z`;
  const corpo = (costas: boolean) => `<defs>${xadrez}</defs>
<path d="${forma}" fill="url(#xz${id})" stroke="${k}" stroke-width="2" stroke-linejoin="round"/><path d="${forma}" fill="url(#sh${id})"/>
<path d="M140 70L172 108L200 82L228 108L260 70Q200 102 140 70Z" fill="${cl}" stroke="${k}" stroke-width="2" stroke-linejoin="round" opacity="${costas ? 0.6 : 1}"/>
${costas ? `<path d="M110 150Q200 170 290 150" stroke="${k}" stroke-width="1.6" fill="none" opacity=".7"/>` : `<path d="M200 100V440" stroke="${k}" stroke-width="2"/><rect x="186" y="104" width="28" height="336" fill="#000" opacity=".1"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="200" cy="${140 + i * 55}" r="4" fill="${tinta(c)}" opacity=".85"/>`).join("")}<rect x="236" y="160" width="40" height="44" rx="3" fill="none" stroke="${k}" stroke-width="1.6"/><path d="M236 176H276" stroke="${k}" stroke-width="1.4"/>`}
<rect x="40" y="326" width="52" height="12" rx="2" fill="${k}" transform="rotate(-5 66 332)"/><rect x="308" y="326" width="52" height="12" rx="2" fill="${k}" transform="rotate(5 334 332)"/>`;
  if (v === 1) return BASE(corpo(false), id);
  if (v === 2) return BASE(corpo(true), id);
  return BASE(`<g transform="translate(-85 -20) scale(1.42)">${corpo(false)}</g>`, id);
}

function pomada(c: string, v: number, t: string, id: string) {
  const k = escuro(c), ink = tinta(c);
  const lata = (aberta: boolean) => `
<rect x="118" y="268" width="164" height="112" fill="${c}"/><rect x="118" y="268" width="164" height="112" fill="url(#sh${id})"/>
<ellipse cx="200" cy="380" rx="82" ry="16" fill="${k}"/><rect x="118" y="268" width="164" height="112" fill="${c}"/><rect x="118" y="268" width="164" height="112" fill="url(#sh${id})"/>
<path d="M118 380Q200 410 282 380V372Q200 402 118 372Z" fill="${k}"/>
<rect x="118" y="298" width="164" height="54" fill="#13110c"/><rect x="118" y="298" width="164" height="2" fill="url(#gd${id})"/><rect x="118" y="350" width="164" height="2" fill="url(#gd${id})"/>
<text x="200" y="322" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 15 : 19}" fill="#f3dca4" text-anchor="middle" letter-spacing="2">${t || "POMADA"}</text><text x="200" y="341" font-family="Georgia,serif" font-size="9" fill="#c79a45" text-anchor="middle" letter-spacing="4">JHON QUIN</text>
${aberta ? `<ellipse cx="200" cy="268" rx="82" ry="16" fill="${k}"/><ellipse cx="200" cy="268" rx="72" ry="12" fill="#d9c9a3"/><ellipse cx="200" cy="266" rx="72" ry="11" fill="#e8dcc0"/><path d="M150 266Q175 258 200 266T250 266" stroke="#bfae86" stroke-width="2" fill="none"/><path d="M165 270Q195 262 232 270" stroke="#f4ecd6" stroke-width="2" fill="none" opacity=".8"/>` : `<ellipse cx="200" cy="268" rx="82" ry="16" fill="${c}"/><ellipse cx="200" cy="268" rx="82" ry="16" fill="url(#sh${id})"/><ellipse cx="200" cy="266" rx="68" ry="11" fill="none" stroke="${k}" stroke-width="1.6" opacity=".7"/><text x="200" y="271" font-family="Georgia,serif" font-style="italic" font-size="14" fill="${ink}" text-anchor="middle" opacity=".9">JQ</text>`}`;
  if (v === 1) return BASE(lata(false), id);
  if (v === 2) return BASE(`${lata(true)}<g transform="rotate(14 330 390)"><rect x="288" y="366" width="86" height="34" rx="4" fill="${c}"/><rect x="288" y="366" width="86" height="34" rx="4" fill="url(#sh${id})"/><ellipse cx="331" cy="366" rx="43" ry="8" fill="${k}"/></g>`, id);
  return BASE(`<g transform="translate(-130 -250) scale(1.65)">${lata(false)}</g>`, id);
}

function shampoo(c: string, v: number, t: string, id: string) {
  const k = escuro(c), ink = tinta(c);
  const frasco = (verso: boolean) => `
<rect x="176" y="96" width="48" height="26" rx="4" fill="#1d1a14" stroke="#000" stroke-width="1.5"/><path d="M200 96V70Q200 56 216 56H252V70H224V96Z" fill="#1d1a14"/><rect x="164" y="122" width="72" height="16" rx="3" fill="url(#gd${id})"/>
<path d="M150 150Q150 138 164 138H236Q250 138 250 150V418Q250 438 230 438H170Q150 438 150 418Z" fill="${c}" stroke="${k}" stroke-width="2"/><path d="M150 150Q150 138 164 138H236Q250 138 250 150V418Q250 438 230 438H170Q150 438 150 418Z" fill="url(#sh${id})"/>
<rect x="150" y="200" width="100" height="170" fill="#efe5cb" opacity=".96"/><rect x="150" y="200" width="100" height="170" fill="url(#sh${id})" opacity=".5"/><rect x="150" y="200" width="100" height="4" fill="url(#gd${id})"/><rect x="150" y="366" width="100" height="4" fill="url(#gd${id})"/>
${verso ? `<path d="M164 226H236M164 242H226M164 258H236M164 274H214M164 300H236M164 316H228" stroke="#2a2114" stroke-width="2.2" opacity=".6"/><rect x="170" y="336" width="60" height="20" fill="#2a2114" opacity=".85"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<rect x="${174 + i * 5}" y="339" width="${i % 3 ? 2 : 3}" height="14" fill="#efe5cb"/>`).join("")}` : `<text x="200" y="242" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#2a2114" text-anchor="middle">JQ</text><text x="200" y="270" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 11 : 14}" fill="#2a2114" text-anchor="middle" letter-spacing="1">${t || "SHAMPOO"}</text><path d="M170 282H230" stroke="#b78a37" stroke-width="2"/><text x="200" y="302" font-family="Georgia,serif" font-size="8" fill="#6b5a35" text-anchor="middle" letter-spacing="3">BARBEARIA</text><text x="200" y="352" font-family="Georgia,serif" font-size="9" fill="#6b5a35" text-anchor="middle">250 ml</text>`}`;
  if (v === 1) return BASE(frasco(false), id);
  if (v === 2) return BASE(frasco(true), id);
  return BASE(`${frasco(false)}<g opacity=".92">${[[300, 150, 18], [330, 190, 11], [292, 215, 8], [342, 240, 16], [312, 275, 12], [90, 300, 15], [64, 340, 9], [100, 380, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".13" stroke="#fff" stroke-opacity=".5" stroke-width="1.3"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff" opacity=".6"/>`).join("")}</g>`, id);
}

function perfume(c: string, v: number, t: string, id: string) {
  const k = escuro(c), cl = claro(c);
  const frasco = `
<rect x="168" y="132" width="64" height="52" rx="5" fill="url(#gd${id})" stroke="#4d3a15" stroke-width="1.5"/><path d="M180 140V178M200 140V178M220 140V178" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
<rect x="182" y="184" width="36" height="22" fill="#cfd2d6" opacity=".7"/>
<rect x="118" y="206" width="164" height="226" rx="14" fill="${c}" opacity=".9" stroke="${cl}" stroke-width="2"/><rect x="118" y="206" width="164" height="226" rx="14" fill="url(#sh${id})"/>
<rect x="128" y="226" width="144" height="196" rx="8" fill="${k}" opacity=".5"/><rect x="132" y="232" width="14" height="184" rx="6" fill="#fff" opacity=".22"/>
<rect x="148" y="278" width="104" height="82" rx="3" fill="#f0e5c8"/><rect x="148" y="278" width="104" height="3" fill="url(#gd${id})"/><rect x="148" y="357" width="104" height="3" fill="url(#gd${id})"/>
<text x="200" y="312" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 13 : 17}" fill="#2a2114" text-anchor="middle" letter-spacing="2">${t || "PERFUME"}</text><text x="200" y="332" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#6b5a35" text-anchor="middle">Eau de Parfum</text><text x="200" y="350" font-family="Georgia,serif" font-size="8" fill="#6b5a35" text-anchor="middle" letter-spacing="3">100 ml · JQ</text>`;
  if (v === 1) return BASE(frasco, id);
  if (v === 2) return BASE(`<rect x="60" y="150" width="180" height="300" rx="4" fill="#15120d" stroke="url(#gd${id})" stroke-width="3"/><text x="150" y="250" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 9 ? 17 : 22}" fill="#f3dca4" text-anchor="middle" letter-spacing="3">${t || "PERFUME"}</text><path d="M96 268H204" stroke="#c79a45" stroke-width="2"/><text x="150" y="292" font-family="Georgia,serif" font-style="italic" font-size="12" fill="#c79a45" text-anchor="middle">Eau de Parfum</text><text x="150" y="420" font-family="Georgia,serif" font-size="10" fill="#c79a45" text-anchor="middle" letter-spacing="4">JHON QUIN</text><g transform="translate(110 20) scale(.82)">${frasco}</g>`, id);
  return BASE(`${frasco}<g opacity=".85">${Array.from({ length: 34 }, (_, i) => { const a = (i * 137) % 100, x = 160 - (i % 17) * 9 - (a % 7), y = 148 + ((a * 3) % 46) - (i % 17) * 3; return `<circle cx="${x}" cy="${y}" r="${(1.2 + (a % 5) * 0.5).toFixed(1)}" fill="#f3dca4" opacity="${(0.15 + (a % 6) * 0.1).toFixed(2)}"/>`; }).join("")}</g>`, id);
}

function oleo(c: string, v: number, t: string, id: string) {
  const k = escuro(c);
  const frasco = `
<path d="M188 120Q188 100 200 96Q212 100 212 120V170H188Z" fill="#1d1a14"/><ellipse cx="200" cy="92" rx="18" ry="26" fill="#2a251b" stroke="#0a0907" stroke-width="1.5"/><rect x="176" y="168" width="48" height="24" rx="3" fill="url(#gd${id})"/>
<path d="M150 214Q150 192 176 192H224Q250 192 250 214V420Q250 438 232 438H168Q150 438 150 420Z" fill="${c}" stroke="${k}" stroke-width="2" opacity=".95"/><path d="M150 214Q150 192 176 192H224Q250 192 250 214V420Q250 438 232 438H168Q150 438 150 420Z" fill="url(#sh${id})"/>
<rect x="160" y="232" width="12" height="190" rx="5" fill="#fff" opacity=".2"/>
<rect x="164" y="270" width="72" height="104" rx="3" fill="#f0e5c8"/><rect x="164" y="270" width="72" height="3" fill="url(#gd${id})"/><rect x="164" y="371" width="72" height="3" fill="url(#gd${id})"/>
<text x="200" y="304" font-family="Georgia,serif" font-weight="700" font-size="${t.length > 6 ? 9 : 14}" fill="#2a2114" text-anchor="middle">${t || "OLEO"}</text><text x="200" y="324" font-family="Georgia,serif" font-style="italic" font-size="10" fill="#6b5a35" text-anchor="middle">Barba</text><text x="200" y="358" font-family="Georgia,serif" font-size="8" fill="#6b5a35" text-anchor="middle" letter-spacing="2">30 ml · JQ</text>`;
  if (v === 1) return BASE(frasco, id);
  if (v === 2) return BASE(`<g transform="translate(-40 0)">${frasco}</g><g transform="translate(250 330)"><ellipse cx="60" cy="100" rx="52" ry="9" fill="${c}" opacity=".55"/><path d="M60 20Q82 56 60 70Q38 56 60 20Z" fill="${c}" stroke="${k}" stroke-width="1.5"/><path d="M52 44Q54 54 60 58" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/></g>`, id);
  return BASE(`<g transform="translate(-70 -40) scale(1.35)">${frasco}</g>`, id);
}

export function gerarSvg(tipo: Tipo, cor: string, v: number, t: string) {
  const id = `${tipo}${v}`;
  const fn = { camiseta, calca, bone, camisa, pomada, shampoo, perfume, oleo }[tipo];
  return fn(`#${cor}`, v, esc(t).toUpperCase(), id);
}
