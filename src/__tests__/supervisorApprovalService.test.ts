import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPedidosSupervisor,
  createPedidoSupervisor,
  decidirPedidoSupervisor,
} from '../services/supervisorApprovalService';

// Simula localStorage em memória para os testes
const storageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: storageMock,
  writable: true,
});

describe('supervisorApprovalService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('cria pedido com status PENDENTE e faz trim nos textos', () => {
    const pedido = createPedidoSupervisor({
      empresaId: 'emp-1',
      solicitanteId: 'usr-1',
      solicitanteNome: 'Maria',
      solicitantePapel: 'FINANCEIRO',
      tipoOperacao: 'MOVIMENTACAO_ALTO_VALOR',
      titulo: '  Pagamento fornecedor  ',
      justificativa: '  Compra de equipamentos  ',
      valorEnvolvido: 15000,
    });

    expect(pedido.status).toBe('PENDENTE');
    expect(pedido.titulo).toBe('Pagamento fornecedor');
    expect(pedido.justificativa).toBe('Compra de equipamentos');
    expect(pedido.valorEnvolvido).toBe(15000);
  });

  it('isola pedidos por empresaId', () => {
    createPedidoSupervisor({
      empresaId: 'emp-1',
      solicitanteId: 'usr-1',
      solicitanteNome: 'Maria',
      solicitantePapel: 'FINANCEIRO',
      tipoOperacao: 'EXCLUSAO_LANCAMENTO',
      titulo: 'Excluir lançamento',
      justificativa: 'Duplicado',
    });

    createPedidoSupervisor({
      empresaId: 'emp-2',
      solicitanteId: 'usr-2',
      solicitanteNome: 'João',
      solicitantePapel: 'FINANCEIRO',
      tipoOperacao: 'OUTRA',
      titulo: 'Outro pedido',
      justificativa: 'Teste',
    });

    const emp1Pedidos = getPedidosSupervisor('emp-1');
    const emp2Pedidos = getPedidosSupervisor('emp-2');

    expect(emp1Pedidos).toHaveLength(1);
    expect(emp1Pedidos[0].titulo).toBe('Excluir lançamento');
    expect(emp2Pedidos).toHaveLength(1);
    expect(emp2Pedidos[0].titulo).toBe('Outro pedido');
  });

  it('aprova ou nega pedido existente e registra dados do supervisor', () => {
    const criado = createPedidoSupervisor({
      empresaId: 'emp-1',
      solicitanteId: 'usr-1',
      solicitanteNome: 'Maria',
      solicitantePapel: 'FINANCEIRO',
      tipoOperacao: 'EXPORTACAO_DADOS_SENSIVEIS',
      titulo: 'Exportar CSV',
      justificativa: 'Auditoria mensal',
    });

    const decidido = decidirPedidoSupervisor({
      pedidoId: criado.id,
      supervisorId: 'admin-1',
      supervisorNome: 'Filipe',
      status: 'APROVADO',
      observacaoSupervisor: '  Autorizado para auditoria  ',
    });

    expect(decidido).not.toBeNull();
    expect(decidido?.status).toBe('APROVADO');
    expect(decidido?.avaliadoPorId).toBe('admin-1');
    expect(decidido?.avaliadoPorNome).toBe('Filipe');
    expect(decidido?.observacaoSupervisor).toBe('Autorizado para auditoria');
    expect(decidido?.avaliadoEm).toBeTruthy();
  });

  it('retorna null ao tentar decidir pedido inexistente', () => {
    const resultado = decidirPedidoSupervisor({
      pedidoId: 'id-inexistente',
      supervisorId: 'admin-1',
      supervisorNome: 'Filipe',
      status: 'NEGADO',
    });

    expect(resultado).toBeNull();
  });
});
