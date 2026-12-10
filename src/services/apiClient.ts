// Cliente HTTP para comunicação com o servidor Express + PostgreSQL
import { PapelUsuario, RegimeTributario, SolicitacaoAcessoSensivel } from '../types';
import type { CompanyUserSummary } from './storage';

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

/** Cadastra empresa e usuário ADMIN no servidor PostgreSQL. */
export async function registerOnServer(payload: {
  nome: string;
  email: string;
  senha: string;
  empresaNome: string;
  cnpj: string;
  regimeTributario?: RegimeTributario;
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
export async function loginOnServer(
  email: string,
  senha: string
): Promise<{ ok: boolean; data?: unknown; error?: string }> {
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

/** Lista funcionários de uma empresa no PostgreSQL. */
export async function fetchUsersFromServer(empresaId: string): Promise<CompanyUserSummary[] | null> {
  try {
    const res = await fetch(`${API_BASE}/api/users?empresaId=${encodeURIComponent(empresaId)}`);
    if (!res.ok) return null;
    return (await res.json()) as CompanyUserSummary[];
  } catch {
    return null;
  }
}

/** Cria funcionário no PostgreSQL. */
export async function createUserOnServer(payload: {
  empresaId: string;
  nome: string;
  email: string;
  senha: string;
  papel: PapelUsuario;
}): Promise<{ ok: boolean; data?: CompanyUserSummary; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, data } : { ok: false, error: data.error || 'Erro ao criar funcionário' };
  } catch {
    return { ok: false, error: 'Servidor indisponível' };
  }
}

/** Atualiza funcionário no PostgreSQL. */
export async function updateUserOnServer(
  id: string,
  updates: { nome?: string; email?: string; papel?: PapelUsuario; senha?: string }
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Remove funcionário no PostgreSQL. */
export async function deleteUserOnServer(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Busca estado compartilhado da empresa no PostgreSQL. */
export async function fetchCompanyStateFromServer(empresaId: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${API_BASE}/api/state/${encodeURIComponent(empresaId)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { estado?: Record<string, unknown> | null };
    return data.estado || null;
  } catch {
    return null;
  }
}

/** Salva estado compartilhado da empresa no PostgreSQL. */
export async function saveCompanyStateOnServer(
  empresaId: string,
  estado: Record<string, unknown>
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/state/${encodeURIComponent(empresaId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Busca solicitações de acesso a dados sensíveis da empresa no PostgreSQL. */
export async function fetchAccessRequestsFromServer(
  empresaId: string
): Promise<SolicitacaoAcessoSensivel[] | null> {
  try {
    const res = await fetch(`${API_BASE}/api/acesso-sensivel?empresaId=${encodeURIComponent(empresaId)}`);
    if (!res.ok) return null;
    return (await res.json()) as SolicitacaoAcessoSensivel[];
  } catch {
    return null;
  }
}

/** Envia solicitação de acesso a dados sensíveis para o PostgreSQL. */
export async function requestAccessOnServer(empresaId: string, userId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/acesso-sensivel/solicitar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ empresaId, userId }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Registra decisão do administrador sobre acesso a dados sensíveis no PostgreSQL. */
export async function decideAccessOnServer(
  empresaId: string,
  userId: string,
  approved: boolean,
  decididoPor: string
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/acesso-sensivel/decidir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ empresaId, userId, approved, decididoPor }),
    });
    return res.ok;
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
