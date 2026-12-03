import {
  PedidoLiberacaoSupervisor,
  StatusPedidoSupervisor,
  TipoOperacaoCritica,
  PapelUsuario,
} from '../types';

const STORAGE_KEY = 'finance_pedidos_supervisor_v1';

function readAll(): PedidoLiberacaoSupervisor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(items: PedidoLiberacaoSupervisor[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function getPedidosSupervisor(empresaId: string): PedidoLiberacaoSupervisor[] {
  return readAll()
    .filter((p) => p.empresaId === empresaId)
    .sort((a, b) => new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime());
}

export function createPedidoSupervisor(params: {
  empresaId: string;
  solicitanteId: string;
  solicitanteNome: string;
  solicitantePapel: PapelUsuario;
  tipoOperacao: TipoOperacaoCritica;
  titulo: string;
  justificativa: string;
  valorEnvolvido?: number;
}): PedidoLiberacaoSupervisor {
  const all = readAll();
  const novo: PedidoLiberacaoSupervisor = {
    id: crypto.randomUUID ? crypto.randomUUID() : `ped-${Date.now()}`,
    empresaId: params.empresaId,
    solicitanteId: params.solicitanteId,
    solicitanteNome: params.solicitanteNome,
    solicitantePapel: params.solicitantePapel,
    tipoOperacao: params.tipoOperacao,
    titulo: params.titulo.trim(),
    justificativa: params.justificativa.trim(),
    valorEnvolvido: params.valorEnvolvido,
    status: 'PENDENTE',
    criadoEm: new Date().toISOString(),
  };
  all.push(novo);
  writeAll(all);
  return novo;
}

export function decidirPedidoSupervisor(params: {
  pedidoId: string;
  supervisorId: string;
  supervisorNome: string;
  status: Exclude<StatusPedidoSupervisor, 'PENDENTE'>;
  observacaoSupervisor?: string;
}): PedidoLiberacaoSupervisor | null {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === params.pedidoId);
  if (idx === -1) return null;

  all[idx] = {
    ...all[idx],
    status: params.status,
    avaliadoPorId: params.supervisorId,
    avaliadoPorNome: params.supervisorNome,
    avaliadoEm: new Date().toISOString(),
    observacaoSupervisor: params.observacaoSupervisor?.trim() || undefined,
  };
  writeAll(all);
  return all[idx];
}
