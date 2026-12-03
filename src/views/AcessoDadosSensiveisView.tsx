import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const ROLE_LABELS = {
  FINANCEIRO: 'Financeiro',
  LEITOR: 'Leitor',
  ADMIN: 'Administrador',
};

export const AcessoDadosSensiveisView: React.FC = () => {
  const { state, sensitiveAccessRequest, requestSensitiveAccess, logout } = useApp();
  const [mensagemErro, setMensagemErro] = useState('');

  const solicitarAcesso = () => {
    setMensagemErro('');
    try {
      requestSensitiveAccess();
    } catch (error) {
      setMensagemErro(error instanceof Error ? error.message : 'Não foi possível enviar a solicitação.');
    }
  };

  const statusPendente = sensitiveAccessRequest?.status === 'PENDENTE';
  const acessoNegado = sensitiveAccessRequest?.status === 'NEGADO';

  return (
    <main className="min-h-screen bg-background text-on-surface flex items-center justify-center px-4 py-10">
      <section
        className="w-full max-w-2xl rounded-2xl border border-surface-container-high bg-surface-container-low p-6 sm:p-8 shadow-xl flex flex-col gap-6"
        aria-labelledby="access-request-title"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl" aria-hidden="true">shield_lock</span>
          </div>
          <div>
            <h1 id="access-request-title" className="font-headline text-xl sm:text-2xl font-bold">
              Acesso a dados da empresa
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Seu perfil atual é <strong className="text-on-surface">{ROLE_LABELS[state.usuario.papel]}</strong>.
              Um administrador precisa autorizar o acesso antes que informações financeiras sejam exibidas.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-surface-container-high bg-surface-container p-4">
          <h2 className="text-sm font-bold text-on-surface">Informações protegidas</h2>
          <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
            Painel e indicadores, lançamentos, contas e categorias, equivalências e relatórios da empresa.
          </p>
        </div>

        {statusPendente && (
          <div className="rounded-xl border border-tertiary/40 bg-tertiary/10 p-4" role="status">
            <p className="text-sm font-semibold text-on-surface">Solicitação aguardando aprovação</p>
            <p className="text-xs text-on-surface-variant mt-1">
              Enviada em {new Date(sensitiveAccessRequest.solicitadoEm).toLocaleString('pt-BR')}. Peça ao
              administrador para entrar neste mesmo navegador e analisar o pedido.
            </p>
          </div>
        )}

        {acessoNegado && (
          <div className="rounded-xl border border-error/40 bg-error/10 p-4" role="status">
            <p className="text-sm font-semibold text-on-surface">Acesso não autorizado</p>
            <p className="text-xs text-on-surface-variant mt-1">
              O administrador não aprovou a solicitação. Você pode solicitar uma nova análise.
            </p>
          </div>
        )}

        {mensagemErro && (
          <p className="text-xs text-error" role="alert">{mensagemErro}</p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2.5 rounded-xl border border-surface-container-high text-sm font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-primary"
          >
            Sair da conta
          </button>
          {!statusPendente && (
            <button
              type="button"
              onClick={solicitarAcesso}
              className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container text-sm font-bold hover:bg-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              {acessoNegado ? 'Solicitar nova análise' : 'Solicitar acesso'}
            </button>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-on-surface-variant border-t border-surface-container-high pt-4">
          Nesta versão demonstrativa, a solicitação fica salva apenas no navegador atual; ela não envia notificações
          nem sincroniza com outros dispositivos.
        </p>
      </section>
    </main>
  );
};
