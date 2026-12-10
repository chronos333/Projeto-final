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

/** Cadastra empresa e usuário ADMIN no servidor PostgreSQL. */
export async function registerOnServer(payload: {
  nome: string;
  email: string;
  senha: string;
  empresaNome: string;
  cnpj: string;
}): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, data } : { ok: false, error: data.error || 'Erro ao cadastrar' };
  } catch {
    return { ok: false, error: 'Servidor indisponível' };
  }
}

/** Autentica usuário no servidor PostgreSQL. */
export async function loginOnServer(email: string, senha: string): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, data } : { ok: false, error: data.error || 'E-mail ou senha incorretos' };
  } catch {
    return { ok: false, error: 'Servidor indisponível' };
  }
}
