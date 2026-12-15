// Mesma regra do SQL (duracao_minutos): "1h30" = 90, "1h" = 60, "30 a 45 min" = 45 (usa o maior), "30 min" = 30.
export const PASSO = 45; // minutos entre um horário e o seguinte na grade

export function duracaoMin(t: string | null | undefined): number {
  const s = (t ?? "").toLowerCase();
  const m = s.match(/(\d+)\s*h\s*(\d+)?/);
  if (m) return Number(m[1]) * 60 + (m[2] ? Number(m[2]) : 0);
  const nums = (s.match(/\d+/g) ?? []).map(Number);
  return nums.length ? Math.max(...nums) : 30;
}

export const paraMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
export const deMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

// Quantos horários seguidos da grade o serviço usa
export const blocos = (dur: number) => Math.max(1, Math.ceil(dur / PASSO));
