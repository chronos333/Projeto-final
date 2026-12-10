// Cliente HTTP para comunicação com o servidor Express + PostgreSQL

const API_BASE =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL || '';

/** Verifica se o servidor backend + PostgreSQL está acessível. */
export async function checkServerHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) return false;
    const data = (await res.json()) as { status?: string; database?: string };
    return data.status === 'ok' && data.database === 'connected';
  } catch {
    return false;
  }
}

/** Busca lançamentos no servidor PostgreSQL por empresa. */
export async function fetchLancamentosFromServer(empresaId: string): Promise<unknown[] | null> {
  try {
    const res = await fetch(`${API_BASE}/api/lancamentos?empresaId=${encodeURIComponent(empresaId)}`);
    if (!res.ok) return null;
    return (await res.json()) as unknown[];
  } catch {
    return null;
  }
}
