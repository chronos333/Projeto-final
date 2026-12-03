import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Clock, Send, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PedidoLiberacaoSupervisor, TipoOperacaoCritica } from '../types';
import {
  getPedidosSupervisor,
  createPedidoSupervisor,
  decidirPedidoSupervisor,
} from '../services/supervisorApprovalService';
import { formatCurrency } from '../services/equivalenceEngine';

const TIPO_LABELS: Record<TipoOperacaoCritica, string> = {
  MOVIMENTACAO_ALTO_VALOR: 'Movimentação de Alto Valor',
  EXCLUSAO_LANCAMENTO: 'Exclusão de Lançamento',
  EXPORTACAO_DADOS_SENSIVEIS: 'Exportação de Dados Sensíveis',
  ALTERACAO_CONTA_CATEGORIA: 'Alteração de Conta / Categoria',
  OUTRA: 'Outra Operação Crítica',
};

export const AprovacoesSupervisorView: React.FC = () => {
  const { state, isAdmin } = useApp();
  const empresaId = state.empresa?.id || '';
  const usuario = state.usuario;

  const [pedidos, setPedidos] = useState<PedidoLiberacaoSupervisor[]>([]);
  const [tipoOperacao, setTipoOperacao] = useState<TipoOperacaoCritica>('MOVIMENTACAO_ALTO_VALOR');
  const [titulo, setTitulo] = useState('');
  const [valorEnvolvido, setValorEnvolvido] = useState('');
  const [justificativa, setJustificativa] = useState('');
  const [observacoes, setObservacoes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const carregar = () => {
    if (!empresaId) return;
    setPedidos(getPedidosSupervisor(empresaId));
  };

  useEffect(() => {
    carregar();
  }, [empresaId]);

  const handleSolicitar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario || !empresaId || !titulo.trim() || !justificativa.trim()) return;

    const valorNum = valorEnvolvido ? Number(valorEnvolvido.replace(',', '.')) : undefined;
    createPedidoSupervisor({
      empresaId,
      solicitanteId: usuario.id,
      solicitanteNome: usuario.nome,
      solicitantePapel: usuario.papel,
      tipoOperacao,
      titulo,
      justificativa,
      valorEnvolvido: valorNum && !Number.isNaN(valorNum) ? valorNum : undefined,
    });

    setTitulo('');
    setValorEnvolvido('');
    setJustificativa('');
    setFeedback('Pedido enviado para liberação do supervisor.');
    carregar();
  };

  const handleDecidir = (pedidoId: string, status: 'APROVADO' | 'NEGADO') => {
    if (!usuario || !isAdmin) return;
    decidirPedidoSupervisor({
      pedidoId,
      supervisorId: usuario.id,
      supervisorNome: usuario.nome,
      status,
      observacaoSupervisor: observacoes[pedidoId],
    });
    setFeedback(status === 'APROVADO' ? 'Pedido liberado com sucesso.' : 'Pedido negado.');
    carregar();
  };

  const pendentes = pedidos.filter((p) => p.status === 'PENDENTE');
  const historico = pedidos.filter((p) => p.status !== 'PENDENTE');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-primary" />
            Liberações do Supervisor
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Operações críticas ou de alto valor exigem autorização explícita de um supervisor (ADMIN).
          </p>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-sm flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline opacity-80 hover:opacity-100"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Formulário de Solicitação */}
      <form
        onSubmit={handleSolicitar}
        className="p-5 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-4"
      >
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Send className="w-5 h-5 text-primary" />
          Solicitar Liberação para Operação Importante
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Tipo de Operação
            </label>
            <select
              value={tipoOperacao}
              onChange={(e) => setTipoOperacao(e.target.value as TipoOperacaoCritica)}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-outline-variant/40 text-sm"
            >
              {Object.entries(TIPO_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Título / Resumo do Pedido *
            </label>
            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: Pagamento fornecedor acima do limite"
              className="w-full px-3 py-2 rounded-xl bg-surface border border-outline-variant/40 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-on-surface-variant mb-1">
              Valor Envolvido (R$, opcional)
            </label>
            <input
              type="text"
              value={valorEnvolvido}
              onChange={(e) => setValorEnvolvido(e.target.value)}
              placeholder="Ex: 5000.00"
              className="w-full px-3 py-2 rounded-xl bg-surface border border-outline-variant/40 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-on-surface-variant mb-1">
            Justificativa Detalhada *
          </label>
          <textarea
            required
            rows={2}
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            placeholder="Explique por que essa ação é necessária..."
            className="w-full px-3 py-2 rounded-xl bg-surface border border-outline-variant/40 text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition"
        >
          Enviar Pedido ao Supervisor
        </button>
      </form>

      {/* Pedidos Pendentes */}
      <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          Pedidos Pendentes ({pendentes.length})
        </h2>

        {pendentes.length === 0 ? (
          <p className="text-sm text-on-surface-variant">Nenhum pedido aguardando liberação.</p>
        ) : (
          <div className="space-y-3">
            {pendentes.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-surface border border-outline-variant/30 space-y-3"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-medium">
                      {TIPO_LABELS[p.tipoOperacao]}
                    </span>
                    <h3 className="font-semibold mt-1">{p.titulo}</h3>
                    <p className="text-xs text-on-surface-variant">
                      Solicitante: <strong>{p.solicitanteNome}</strong> ({p.solicitantePapel}) •{' '}
                      {new Date(p.criadoEm).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  {typeof p.valorEnvolvido === 'number' && (
                    <span className="font-bold text-base">{formatCurrency(p.valorEnvolvido)}</span>
                  )}
                </div>

                <p className="text-sm opacity-90">{p.justificativa}</p>

                {isAdmin ? (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-outline-variant/20">
                    <input
                      type="text"
                      value={observacoes[p.id] || ''}
                      onChange={(e) =>
                        setObservacoes((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Observação do supervisor (opcional)"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant/40 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleDecidir(p.id, 'APROVADO')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Liberar Pedido
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecidir(p.id, 'NEGADO')}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-rose-500"
                    >
                      <XCircle className="w-4 h-4" />
                      Negar
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                    Aguardando liberação de um supervisor (ADMIN).
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Histórico */}
      {historico.length > 0 && (
        <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-3">
          <h2 className="text-lg font-semibold">Histórico de Decisões</h2>
          <div className="space-y-2">
            {historico.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl bg-surface border border-outline-variant/20 flex items-center justify-between gap-3 flex-wrap text-sm"
              >
                <div>
                  <span className="font-medium">{p.titulo}</span>
                  <span className="text-xs text-on-surface-variant block">
                    Solicitado por {p.solicitanteNome} • Avaliado por {p.avaliadoPorNome}
                    {p.observacaoSupervisor ? ` — "${p.observacaoSupervisor}"` : ''}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    p.status === 'APROVADO'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
