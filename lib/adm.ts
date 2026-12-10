// Chamadas do painel ao servidor (a sessão vai num cookie protegido, o navegador não vê a senha nem a chave).
export type Resp<T> = { data: T | null; error: string | null; expirou?: boolean };

export async function adm<T = any>(body: Record<string, unknown>): Promise<Resp<T>> {
  try {
    const r = await fetch("/api/admin/data", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (r.status === 401) { window.dispatchEvent(new Event("adm-expirou")); return { data: null, error: "Sessão expirada", expirou: true }; }
    const j = await r.json();
    return { data: (j.data ?? null) as T | null, error: j.error ?? j.erro ?? null };
  } catch { return { data: null, error: "Falha de conexão" }; }
}

export async function enviarFoto(f: File): Promise<{ url?: string; erro?: string }> {
  const fd = new FormData(); fd.append("file", f);
  try {
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = await r.json();
    return r.ok ? { url: j.url } : { erro: j.erro || "Erro ao enviar foto" };
  } catch { return { erro: "Falha de conexão" }; }
}
