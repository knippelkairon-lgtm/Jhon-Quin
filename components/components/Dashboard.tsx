"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/* ───────── tipos ───────── */
export type AgRow = {
  data: string; hora: string; nome: string; telefone: string; status: string; criado_em: string;
  notif_cliente: string | null; notif_alexandre: string | null; notif_lembrete?: string | null;
  servicos: { nome: string; preco: number } | { nome: string; preco: number }[] | null;
};
export type CfgRow = { dia_semana: number; hora: string; ativo: boolean };

/* ───────── cores (validadas para a superfície escura) ───────── */
const GOLD = "#d9b36c";   // destaque da marca, série única
const BLUE = "#338ced";   // categórica 1
const AQUA = "#00a888";   // categórica 3
const GRAY = "#6b655a";   // sem destaque
const GOOD = "#0aac23";   // status: enviado
const CRIT = "#dc3c3d";   // status: erro
const T2 = "#9c9479";     // texto secundário
const GRID = "rgba(255,255,255,.08)";
const BASE = "rgba(255,255,255,.22)";

/* ───────── datas e formatos ───────── */
const T0 = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const add = (s: string, n: number) => iso(T0(s) + n * 864e5);
const dow = (s: string) => new Date(T0(s)).getUTCDay();
const dm = (s: string) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const num = (n: number) => n.toLocaleString("pt-BR");
const pct = (n: number) => `${(Math.round(n * 10) / 10).toString().replace(".", ",")}%`;
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const DIAS_LONGO = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];
const localDia = (ts: string) => new Date(ts).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const localHora = (ts: string) => parseInt(new Date(ts).toLocaleString("en-US", { timeZone: "America/Sao_Paulo", hour: "numeric", hour12: false }), 10) % 24;
const preco = (a: AgRow) => { const s = Array.isArray(a.servicos) ? a.servicos[0] : a.servicos; return Number(s?.preco ?? 0); };
const srv = (a: AgRow) => (Array.isArray(a.servicos) ? a.servicos[0]?.nome : a.servicos?.nome) ?? "Serviço removido";

/* ───────── hooks ───────── */
function useW() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(el); setW(Math.floor(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ───────── eixo com números redondos ───────── */
function escala(max: number) {
  const m = Math.max(max, 1);
  const raw = m / 4, k = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * k).find((s) => s >= raw) ?? 10 * k;
  const top = Math.ceil(m / step) * step;
  const ticks: number[] = []; for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  return { top, ticks };
}
const eixo = (v: number) => (v >= 10000 ? `${Math.round(v / 1000)}K` : v >= 1000 ? num(v) : String(Math.round(v * 10) / 10).replace(".", ","));

/* ───────── gráfico de colunas (uma ou mais séries empilhadas) ───────── */
type Serie = { name: string; color: string };
type Coluna = { label: string; vals: number[]; tip: string[] };
function Colunas({ data, series, fmt = (n) => num(n), h = 200, tabela }: { data: Coluna[]; series: Serie[]; fmt?: (n: number) => string; h?: number; tabela?: string }) {
  const [ref, w] = useW();
  const [hv, setHv] = useState<number | null>(null);
  const ml = 38, mr = 6, mt = 16, mb = 24;
  const pw = Math.max(w - ml - mr, 10), ph = h - mt - mb;
  const tot = data.map((d) => d.vals.reduce((a, b) => a + b, 0));
  const maxTot = Math.max(...tot, 0);
  const { top, ticks } = escala(maxTot);
  const n = Math.max(data.length, 1), slot = pw / n, bw = Math.min(24, Math.max(3, slot * 0.62));
  const passo = Math.max(1, Math.ceil(46 / slot));
  const y = (v: number) => mt + ph - (v / top) * ph;
  const pico = maxTot > 0 ? tot.indexOf(maxTot) : -1;

  const barra = (x: number, yTop: number, yBot: number, r: number, color: string, key: string) => {
    const hh = Math.max(yBot - yTop, 1), rr = Math.min(r, hh, bw / 2);
    const d = rr > 0
      ? `M${x},${yBot} L${x},${yTop + rr} Q${x},${yTop} ${x + rr},${yTop} L${x + bw - rr},${yTop} Q${x + bw},${yTop} ${x + bw},${yTop + rr} L${x + bw},${yBot} Z`
      : `M${x},${yBot} L${x},${yTop} L${x + bw},${yTop} L${x + bw},${yBot} Z`;
    return <path key={key} d={d} fill={color} />;
  };

  return (
    <div ref={ref} className="dv-wrap" onMouseLeave={() => setHv(null)}>
      {w > 0 && (
        <svg width={w} height={h} role="img" aria-label={tabela ?? "gráfico"} style={{ display: "block" }}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={ml} x2={w - mr} y1={y(t)} y2={y(t)} stroke={t === 0 ? BASE : GRID} strokeWidth={1} />
              <text x={ml - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill={T2}>{eixo(t)}</text>
            </g>
          ))}
          {hv !== null && <rect x={ml + slot * hv} y={mt} width={slot} height={ph} fill="rgba(255,255,255,.05)" />}
          {data.map((d, i) => {
            const x = ml + slot * i + (slot - bw) / 2;
            let yb = mt + ph, desenhadas = 0;
            const ultima = d.vals.map((v, k) => (v > 0 ? k : -1)).filter((k) => k >= 0).pop();
            const partes = d.vals.map((v, k) => {
              if (v <= 0) return null;
              const hh = (v / top) * ph;
              const yBot = yb - (desenhadas > 0 ? 2 : 0), yTop = yb - hh;
              yb = yTop; desenhadas++;
              return barra(x, yTop, yBot, k === ultima ? 4 : 0, series[k].color, `${i}-${k}`);
            });
            return <g key={i}>{partes}</g>;
          })}
          {pico >= 0 && (
            <text x={ml + slot * pico + slot / 2} y={y(maxTot) - 5} textAnchor="middle" fontSize={11} fill="#f6f0e4">{fmt(maxTot)}</text>
          )}
          {data.map((d, i) => i % passo === 0 && (
            <text key={i} x={ml + slot * i + slot / 2} y={h - 7} textAnchor="middle" fontSize={11} fill={T2}>{d.label}</text>
          ))}
          {data.map((_, i) => (
            <rect key={i} x={ml + slot * i} y={mt} width={slot} height={ph} fill="transparent"
              onMouseEnter={() => setHv(i)} onTouchStart={() => setHv(i)} />
          ))}
        </svg>
      )}
      {maxTot === 0 && w > 0 && <div className="dv-vazio">Sem dados neste período</div>}
      {hv !== null && data[hv] && (
        <div className="dv-tip" style={{ left: Math.min(Math.max(ml + slot * (hv + 0.5), 70), Math.max(w - 70, 70)), top: 0 }}>
          <b>{data[hv].label}</b>
          {data[hv].tip.map((t, i) => <span key={i}>{t}</span>)}
        </div>
      )}
      {data.length > 0 && (
        <details className="dv-det"><summary>Ver como tabela</summary>
          <table><thead><tr><th></th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
            <tbody>{data.map((d, i) => <tr key={i}><td>{d.label}</td>{d.vals.map((v, k) => <td key={k}>{fmt(v)}</td>)}</tr>)}</tbody></table>
        </details>
      )}
    </div>
  );
}

function Legenda({ itens }: { itens: { name: string; color: string }[] }) {
  return <div className="dv-leg">{itens.map((i) => <span key={i.name}><i style={{ background: i.color }} />{i.name}</span>)}</div>;
}

/* ───────── barras horizontais (ranking) ───────── */
function Ranking({ rows, vazio }: { rows: { label: string; v: number; txt: string; tip: string }[]; vazio: string }) {
  const max = Math.max(...rows.map((r) => r.v), 1);
  if (!rows.length) return <p className="dv-vazio-t">{vazio}</p>;
  const vw = Math.ceil(Math.max(...rows.map((r) => r.txt.length)) * 7.6) + 4;
  return (
    <div className="dv-rank" style={{ ["--vw" as string]: `${vw}px` }}>
      {rows.map((r) => (
        <div key={r.label} className="dv-rk" title={r.tip}>
          <span className="dv-rk-l">{r.label}</span>
          <span className="dv-rk-t"><span style={{ width: `${Math.max((r.v / max) * 100, 1.5)}%` }} /></span>
          <span className="dv-rk-v">{r.txt}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────── barra segmentada única ───────── */
function Segmentos({ partes, vazio }: { partes: { name: string; v: number; color: string }[]; vazio: string }) {
  const total = partes.reduce((a, b) => a + b.v, 0);
  if (!total) return <p className="dv-vazio-t">{vazio}</p>;
  return (
    <div>
      <div className="dv-seg">{partes.filter((p) => p.v > 0).map((p) => <span key={p.name} style={{ flex: p.v, background: p.color }} title={`${p.name}: ${p.v}`} />)}</div>
      <div className="dv-leg dv-leg-l">
        {partes.map((p) => <span key={p.name}><i style={{ background: p.color }} />{p.name}: <b>{num(p.v)}</b> ({pct((p.v / total) * 100)})</span>)}
      </div>
    </div>
  );
}

/* ───────── mapa de calor dia da semana × horário ───────── */
function Calor({ horas, m }: { horas: string[]; m: number[][] }) {
  const max = Math.max(...m.flat(), 0);
  if (!max) return <p className="dv-vazio-t">Sem dados neste período</p>;
  return (
    <div className="dv-heat-w">
      <div className="dv-heat" style={{ gridTemplateColumns: `44px repeat(${horas.length}, minmax(34px,1fr))` }}>
        <span />{horas.map((h) => <span key={h} className="dv-hh">{h}</span>)}
        {ORDEM_SEMANA.map((d, r) => (
          <FragmentoLinha key={d} nome={DIAS[d]} vals={m[r]} horas={horas} max={max} dia={DIAS_LONGO[d]} />
        ))}
      </div>
    </div>
  );
}
function FragmentoLinha({ nome, vals, horas, max, dia }: { nome: string; vals: number[]; horas: string[]; max: number; dia: string }) {
  return (
    <>
      <span className="dv-hd">{nome}</span>
      {vals.map((v, i) => {
        const a = v === 0 ? 0.05 : 0.18 + (v / max) * 0.82;
        return <span key={i} className="dv-hc" title={`${dia} ${horas[i]}: ${v} agendamento${v === 1 ? "" : "s"}`}
          style={{ background: v === 0 ? "rgba(255,255,255,.04)" : `rgba(217,179,108,${a})`, color: a > 0.55 ? "#14120f" : "#f6f0e4" }}>{v || ""}</span>;
      })}
    </>
  );
}

/* ───────── indicadores ───────── */
function Tile({ label, value, sub, delta, pior }: { label: string; value: string; sub?: string; delta?: number | null; pior?: boolean }) {
  const bom = delta == null ? null : pior ? delta <= 0 : delta >= 0;
  return (
    <div className="card dv-tile">
      <small>{label}</small>
      <strong>{value}</strong>
      {delta != null && delta !== 0 && (
        <em style={{ color: bom ? "#53c556" : CRIT }}>{delta > 0 ? "▲" : "▼"} {Math.abs(Math.round(delta))}% <i>vs período anterior</i></em>
      )}
      {delta === 0 && <em style={{ color: T2 }}>= <i>igual ao período anterior</i></em>}
      {sub && <span>{sub}</span>}
    </div>
  );
}
const variacao = (cur: number, prev: number) => (prev === 0 ? (cur === 0 ? 0 : null) : ((cur - prev) / prev) * 100);

function Cartao({ titulo, sub, cls, children }: { titulo: string; sub?: string; cls: string; children: React.ReactNode }) {
  return <section className={`card dv-cc ${cls}`}><h3>{titulo}</h3>{sub && <p>{sub}</p>}{children}</section>;
}

/* ───────── visão principal ───────── */
export function DashboardView({ ag, cfg, hoje }: { ag: AgRow[]; cfg: CfgRow[]; hoje: string }) {
  const [dias, setDias] = useState(30);

  const c = useMemo(() => {
    const conf = ag.filter((a) => a.status !== "cancelado");
    const ini = add(hoje, -(dias - 1)), pIni = add(ini, -dias), pFim = add(ini, -1);
    const noP = (a: AgRow) => a.data >= ini && a.data <= hoje;
    const noAnt = (a: AgRow) => a.data >= pIni && a.data <= pFim;
    const confP = conf.filter(noP), confA = conf.filter(noAnt);
    const todosP = ag.filter(noP);

    // primeira vez de cada cliente (histórico completo)
    const ordenado = [...conf].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
    const vistos = new Set<string>(); const primeira = new Set<AgRow>();
    const totalPorTel = new Map<string, number>();
    for (const a of ordenado) { totalPorTel.set(a.telefone, (totalPorTel.get(a.telefone) ?? 0) + 1); if (!vistos.has(a.telefone)) { vistos.add(a.telefone); primeira.add(a); } }

    // buckets (dia ou semana)
    const diario = dias <= 30;
    const chave = (d: string) => (diario ? d : add(d, -((dow(d) + 6) % 7)));
    const chaves: string[] = [];
    for (let d = chave(ini); d <= hoje; d = add(d, diario ? 1 : 7)) chaves.push(d);
    const idx = new Map(chaves.map((k, i) => [k, i]));
    const rotulo = (k: string) => (diario ? (dias <= 7 ? `${DIAS[dow(k)]} ${k.slice(8)}` : dm(k)) : dm(k));
    const cnt = chaves.map(() => 0), rev = chaves.map(() => 0), novos = chaves.map(() => 0), ret = chaves.map(() => 0);
    for (const a of confP) {
      const i = idx.get(chave(a.data)); if (i == null) continue;
      cnt[i]++; rev[i] += preco(a);
      if (primeira.has(a)) novos[i]++; else ret[i]++;
    }
    const sufixo = diario ? "" : "semana de ";

    // dia da semana
    const sem = ORDEM_SEMANA.map(() => ({ n: 0, r: 0 }));
    for (const a of confP) { const k = ORDEM_SEMANA.indexOf(dow(a.data)); sem[k].n++; sem[k].r += preco(a); }

    // horários
    const horas = [...new Set([...cfg.filter((x) => x.ativo).map((x) => x.hora), ...confP.map((a) => a.hora)])].sort();
    const calor = ORDEM_SEMANA.map(() => horas.map(() => 0));
    for (const a of confP) calor[ORDEM_SEMANA.indexOf(dow(a.data))][horas.indexOf(a.hora)]++;
    const porHora = horas.map((_, j) => calor.reduce((s, l) => s + l[j], 0));

    // serviços
    const sv = new Map<string, { n: number; r: number }>();
    for (const a of confP) { const k = srv(a); const o = sv.get(k) ?? { n: 0, r: 0 }; o.n++; o.r += preco(a); sv.set(k, o); }
    const servicos = [...sv.entries()].map(([nome, o]) => ({ nome, ...o }));

    // clientes
    const cl = new Map<string, { nome: string; n: number; r: number }>();
    for (const a of confP) { const o = cl.get(a.telefone) ?? { nome: a.nome, n: 0, r: 0 }; o.n++; o.r += preco(a); cl.set(a.telefone, o); }
    const clientesP = [...cl.entries()].map(([tel, o]) => ({ tel, ...o }));
    const recorrentes = clientesP.filter((x) => (totalPorTel.get(x.tel) ?? 0) >= 2).length;
    const novosClientes = clientesP.filter((x) => (totalPorTel.get(x.tel) ?? 0) === 1 || [...primeira].some((p) => p.telefone === x.tel && noP(p))).length;
    const clA = new Set(confA.map((a) => a.telefone));

    // quando agendam
    const quando = Array.from({ length: 24 }, () => 0);
    const ante = [0, 0, 0, 0, 0];
    for (const a of confP) {
      if (!a.criado_em) continue;
      quando[localHora(a.criado_em)]++;
      const dd = Math.round((T0(a.data) - T0(localDia(a.criado_em))) / 864e5);
      ante[dd <= 0 ? 0 : dd === 1 ? 1 : dd <= 3 ? 2 : dd <= 7 ? 3 : 4]++;
    }

    // mensagens
    const zap = (f: "notif_cliente" | "notif_alexandre" | "notif_lembrete") => {
      let ok = 0, nc = 0, er = 0;
      for (const a of confP) { const s = a[f]; if (s === "enviado") ok++; else if (!s || s === "nao_configurado") nc++; else er++; }
      return { ok, nc, er };
    };

    // ocupação dos próximos 14 dias
    const ocup = Array.from({ length: 14 }, (_, i) => {
      const d = add(hoje, i);
      const slots = cfg.filter((x) => x.ativo && x.dia_semana === dow(d)).length;
      const b = conf.filter((a) => a.data === d).length;
      return { d, slots, b, p: slots ? Math.min((b / slots) * 100, 100) : 0 };
    });
    const prox7 = ocup.slice(0, 7);
    const ocup7 = prox7.reduce((s, o) => s + o.slots, 0) ? (prox7.reduce((s, o) => s + o.b, 0) / prox7.reduce((s, o) => s + o.slots, 0)) * 100 : 0;
    const futuros = conf.filter((a) => a.data >= hoje).slice(0, 6);

    const receita = confP.reduce((s, a) => s + preco(a), 0), receitaA = confA.reduce((s, a) => s + preco(a), 0);
    return {
      confP, confA, todosP, chaves, rotulo, sufixo, cnt, rev, novos, ret, sem, horas, calor, porHora, servicos, clientesP, recorrentes,
      novosClientes, clA, quando, ante, zapC: zap("notif_lembrete"), zapA: zap("notif_alexandre"), ocup, ocup7, futuros,
      receita, receitaA, hojeN: conf.filter((a) => a.data === hoje).length, prox7n: conf.filter((a) => a.data > hoje && a.data <= add(hoje, 7)).length,
      canc: todosP.filter((a) => a.status === "cancelado").length, totalHist: conf.length,
    };
  }, [ag, cfg, hoje, dias]);

  const tem = ag.length > 0;
  const ticket = c.confP.length ? c.receita / c.confP.length : 0, ticketA = c.confA.length ? c.receitaA / c.confA.length : 0;
  const taxaCanc = c.todosP.length ? (c.canc / c.todosP.length) * 100 : 0;
  const melhorDia = c.sem.some((s) => s.n) ? ORDEM_SEMANA[c.sem.reduce((b, s, i, a) => (s.n > a[b].n ? i : b), 0)] : null;
  const picoH = c.porHora.some((v) => v) ? c.horas[c.porHora.indexOf(Math.max(...c.porHora))] : null;
  const lider = [...c.servicos].sort((a, b) => b.n - a.n)[0];
  const sx = (n: number) => `${n} agendamento${n === 1 ? "" : "s"}`;

  const colAg: Coluna[] = c.chaves.map((k, i) => ({ label: c.rotulo(k), vals: [c.cnt[i]], tip: [sx(c.cnt[i]), `${brl(c.rev[i])}`].map((t, j) => (j === 0 && c.sufixo ? `${c.sufixo}${dm(k)}: ${t}` : t)) }));
  const colRev: Coluna[] = c.chaves.map((k, i) => ({ label: c.rotulo(k), vals: [c.rev[i]], tip: [brl(c.rev[i]), sx(c.cnt[i])] }));
  const colNR: Coluna[] = c.chaves.map((k, i) => ({ label: c.rotulo(k), vals: [c.novos[i], c.ret[i]], tip: [`Primeira vez: ${c.novos[i]}`, `Retorno: ${c.ret[i]}`] }));
  const colSem: Coluna[] = c.sem.map((s, i) => ({ label: DIAS[ORDEM_SEMANA[i]], vals: [s.n], tip: [sx(s.n), brl(s.r)] }));
  const hQ = c.quando.map((v, h) => ({ h, v })).filter((x) => x.h >= 6);
  const colQuando: Coluna[] = hQ.map((x) => ({ label: `${x.h}h`, vals: [x.v], tip: [`${sx(x.v)} feito${x.v === 1 ? "" : "s"} às ${x.h}h`] }));
  const nomesAnte = ["No mesmo dia", "1 dia antes", "2 a 3 dias", "4 a 7 dias", "Mais de 7 dias"];
  const colAnte: Coluna[] = c.ante.map((v, i) => ({ label: ["Hoje", "1 dia", "2–3", "4–7", "8+"][i], vals: [v], tip: [nomesAnte[i], sx(v)] }));
  const colOcup: Coluna[] = c.ocup.map((o) => ({ label: `${DIAS[dow(o.d)]} ${o.d.slice(8)}`, vals: [Math.round(o.p)], tip: [o.slots ? `${o.b} de ${o.slots} horários ocupados` : "Fechado", dm(o.d)] }));

  return (
    <div className="dash">
      <div className="dv-bar">
        <div className="flex flex-wrap gap-2">
          {[[7, "7 dias"], [30, "30 dias"], [90, "90 dias"], [365, "12 meses"]].map(([d, t]) => (
            <button key={d} className={`chip ${dias === d ? "chip-on" : ""}`} onClick={() => setDias(d as number)}>{t}</button>
          ))}
        </div>
        <span className="dv-per">{dm(add(hoje, -(dias - 1)))} a {dm(hoje)}</span>
      </div>

      {!tem && <p className="card p-5 text-sm text-[#cfc6ad]">Ainda não há agendamentos. Assim que o primeiro cliente agendar, os gráficos aparecem aqui.</p>}

      <h2 className="dv-h">Agenda</h2>
      <div className="dg">
        <div className="t"><Tile label="Hoje" value={num(c.hojeN)} sub={c.hojeN === 1 ? "agendamento" : "agendamentos"} /></div>
        <div className="t"><Tile label="Próximos 7 dias" value={num(c.prox7n)} sub="a partir de amanhã" /></div>
        <div className="t"><Tile label="Ocupação (7 dias)" value={pct(c.ocup7)} sub="horários preenchidos" /></div>
        <div className="t"><Tile label="Total histórico" value={num(c.totalHist)} sub="agendamentos confirmados" /></div>
      </div>
      <div className="dg">
        <Cartao cls="s8" titulo="Ocupação dos próximos 14 dias" sub="Percentual de horários preenchidos em cada dia">
          <Colunas data={colOcup} series={[{ name: "Ocupação", color: GOLD }]} fmt={(n) => `${n}%`} tabela="Ocupação dos próximos 14 dias" />
        </Cartao>
        <Cartao cls="s4" titulo="Próximos agendamentos">
          {c.futuros.length === 0 && <p className="dv-vazio-t">Nenhum agendamento futuro.</p>}
          <div className="dv-lista">
            {c.futuros.map((a, i) => (
              <div key={i}><b>{dm(a.data)} · {a.hora}</b><span>{a.nome}</span><small>{srv(a)}</small></div>
            ))}
          </div>
        </Cartao>
      </div>

      <h2 className="dv-h">Resumo do período</h2>
      <div className="dg">
        <div className="t"><Tile label="Agendamentos" value={num(c.confP.length)} delta={variacao(c.confP.length, c.confA.length)} /></div>
        <div className="t"><Tile label="Faturamento" value={brl(c.receita)} delta={variacao(c.receita, c.receitaA)} /></div>
        <div className="t"><Tile label="Ticket médio" value={brl(ticket)} delta={variacao(ticket, ticketA)} /></div>
        <div className="t"><Tile label="Clientes atendidos" value={num(c.clientesP.length)} delta={variacao(c.clientesP.length, c.clA.size)} /></div>
        <div className="t"><Tile label="Clientes que voltaram" value={num(c.recorrentes)} sub={c.clientesP.length ? `${pct((c.recorrentes / c.clientesP.length) * 100)} dos clientes` : undefined} /></div>
        <div className="t"><Tile label="Cancelamentos" value={num(c.canc)} sub={`${pct(taxaCanc)} dos agendamentos`} pior /></div>
        <div className="t"><Tile label="Melhor dia" value={melhorDia == null ? "—" : DIAS_LONGO[melhorDia]} sub="mais agendamentos" /></div>
        <div className="t"><Tile label="Horário de pico" value={picoH ?? "—"} sub={lider ? `Mais pedido: ${lider.nome}` : undefined} /></div>
      </div>

      <h2 className="dv-h">Evolução</h2>
      <div className="dg">
        <Cartao cls="s6" titulo={`Agendamentos por ${c.sufixo ? "semana" : "dia"}`} sub="Somente confirmados">
          <Colunas data={colAg} series={[{ name: "Agendamentos", color: GOLD }]} tabela="Agendamentos" />
        </Cartao>
        <Cartao cls="s6" titulo={`Faturamento por ${c.sufixo ? "semana" : "dia"}`} sub="Soma dos preços dos serviços confirmados">
          <Colunas data={colRev} series={[{ name: "Faturamento", color: GOLD }]} fmt={(n) => brl(n)} tabela="Faturamento" />
        </Cartao>
        <Cartao cls="s12" titulo="Clientes novos e clientes que voltaram" sub="Quantos agendamentos foram de primeira vez e quantos de retorno">
          <Legenda itens={[{ name: "Primeira vez", color: BLUE }, { name: "Retorno", color: AQUA }]} />
          <Colunas data={colNR} series={[{ name: "Primeira vez", color: BLUE }, { name: "Retorno", color: AQUA }]} tabela="Novos e retorno" />
        </Cartao>
      </div>

      <h2 className="dv-h">Quando e o quê</h2>
      <div className="dg">
        <Cartao cls="s5" titulo="Agendamentos por dia da semana">
          <Colunas data={colSem} series={[{ name: "Agendamentos", color: GOLD }]} tabela="Por dia da semana" />
        </Cartao>
        <Cartao cls="s7" titulo="Mapa de horários" sub="Quanto mais claro, mais agendamentos naquele dia e horário">
          <Calor horas={c.horas} m={c.calor} />
        </Cartao>
        <Cartao cls="s6" titulo="Serviços mais agendados">
          <Ranking vazio="Sem dados neste período" rows={[...c.servicos].sort((a, b) => b.n - a.n).slice(0, 8).map((s) => ({ label: s.nome, v: s.n, txt: num(s.n), tip: `${s.nome}: ${sx(s.n)}, ${brl(s.r)}` }))} />
        </Cartao>
        <Cartao cls="s6" titulo="Faturamento por serviço">
          <Ranking vazio="Sem dados neste período" rows={[...c.servicos].sort((a, b) => b.r - a.r).slice(0, 8).map((s) => ({ label: s.nome, v: s.r, txt: brl(s.r), tip: `${s.nome}: ${brl(s.r)}, ${sx(s.n)}` }))} />
        </Cartao>
      </div>

      <h2 className="dv-h">Clientes e comportamento</h2>
      <div className="dg">
        <Cartao cls="s6" titulo="Melhores clientes" sub="Por número de visitas no período">
          <Ranking vazio="Sem dados neste período" rows={[...c.clientesP].sort((a, b) => b.n - a.n || b.r - a.r).slice(0, 6).map((x) => ({ label: x.nome, v: x.n, txt: `${x.n}× · ${brl(x.r)}`, tip: x.nome }))} />
        </Cartao>
        <Cartao cls="s6" titulo="Confirmados e cancelados">
          <Segmentos vazio="Sem dados neste período" partes={[{ name: "Confirmados", v: c.todosP.length - c.canc, color: GOLD }, { name: "Cancelados", v: c.canc, color: GRAY }]} />
        </Cartao>
        <Cartao cls="s6" titulo="Em que horário os clientes agendam" sub="Hora do dia em que o agendamento foi feito no site">
          <Colunas data={colQuando} series={[{ name: "Agendamentos feitos", color: GOLD }]} tabela="Hora em que agendam" />
        </Cartao>
        <Cartao cls="s6" titulo="Com quanta antecedência agendam" sub="Dias entre o agendamento e o corte">
          <Colunas data={colAnte} series={[{ name: "Agendamentos", color: GOLD }]} tabela="Antecedência" />
        </Cartao>
      </div>

      <h2 className="dv-h">Mensagens de WhatsApp</h2>
      <div className="dg">
        <Cartao cls="s6" titulo="Lembrete 1 hora antes (cliente)">
          <Segmentos vazio="Sem dados neste período" partes={[{ name: "Enviadas", v: c.zapC.ok, color: GOOD }, { name: "Com erro", v: c.zapC.er, color: CRIT }, { name: "Não enviados", v: c.zapC.nc, color: GRAY }]} />
        </Cartao>
        <Cartao cls="s6" titulo="Aviso para o Alexandre">
          <Segmentos vazio="Sem dados neste período" partes={[{ name: "Enviadas", v: c.zapA.ok, color: GOOD }, { name: "Com erro", v: c.zapA.er, color: CRIT }, { name: "Não enviadas (WhatsApp não configurado)", v: c.zapA.nc, color: GRAY }]} />
        </Cartao>
      </div>
    </div>
  );
}

/* ───────── carrega os dados do servidor ───────── */
export default function Dashboard() {
  const [d, setD] = useState<{ ag: AgRow[]; cfg: CfgRow[]; hoje: string } | null>(null);
  const [erro, setErro] = useState("");
  useEffect(() => {
    let vivo = true;
    fetch("/api/admin/metricas", { method: "POST" })
      .then(async (r) => {
        if (r.status === 401) { window.dispatchEvent(new Event("adm-expirou")); return; }
        const j = await r.json();
        if (!vivo) return;
        if (!r.ok) setErro(j.erro || "Não foi possível carregar o dashboard."); else setD(j);
      })
      .catch(() => vivo && setErro("Falha de conexão."));
    return () => { vivo = false; };
  }, []);
  if (erro) return <p className="text-sm text-red-400">{erro}</p>;
  if (!d) return <p className="text-sm text-[#9c9479]">Carregando…</p>;
  return <DashboardView ag={d.ag} cfg={d.cfg} hoje={d.hoje} />;
}
