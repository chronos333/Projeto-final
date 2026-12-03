import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CompanyUserSummary } from '../services/storage';
import { PapelUsuario } from '../types';
import { HelpTip } from '../components/common/HelpTip';

const ROLE_META: Record<
  PapelUsuario,
  { label: string; description: string; badgeClass: string; icon: string }
> = {
  ADMIN: {
    label: 'Administrador (ADMIN)',
    description: 'Acesso total: gerencia empresa, equipe, contas, lançamentos e relatórios.',
    badgeClass: 'bg-primary/15 text-primary border-primary/40',
    icon: 'admin_panel_settings',
  },
  FINANCEIRO: {
    label: 'Financeiro (FINANCEIRO)',
    description: 'Cria e edita lançamentos, contas, categorias, equivalências e relatórios.',
    badgeClass: 'bg-tertiary/15 text-tertiary border-tertiary/40',
    icon: 'payments',
  },
  LEITOR: {
    label: 'Leitor (LEITOR)',
    description: 'Somente leitura: visualiza painel, lançamentos e relatórios sem alterar dados.',
    badgeClass: 'bg-surface-container-high text-on-surface-variant border-surface-container-high',
    icon: 'visibility',
  },
};

export const UsuariosView: React.FC = () => {
  const {
    state,
    isAdmin,
    companyUsers,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    decideSensitiveAccess,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<CompanyUserSummary | null>(null);
  const [deletingUser, setDeletingUser] = useState<CompanyUserSummary | null>(null);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [papel, setPapel] = useState<PapelUsuario>('FINANCEIRO');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
        <span className="material-symbols-outlined text-4xl text-error" aria-hidden="true">
          lock
        </span>
        <h1 className="font-headline text-xl font-bold text-on-surface">Acesso Restrito</h1>
        <p className="text-sm text-on-surface-variant max-w-md">
          Apenas usuários com perfil Administrador podem visualizar ou gerenciar contas da equipe.
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingUser(null);
    setNome('');
    setEmail('');
    setSenha('');
    setPapel('FINANCEIRO');
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (user: CompanyUserSummary) => {
    setEditingUser(user);
    setNome(user.nome);
    setEmail(user.email);
    setSenha('');
    setPapel(user.papel);
    setFormError('');
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingUser(null);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFeedback(null);
    setSaving(true);

    try {
      if (editingUser) {
        await updateEmployee(editingUser.id, {
          nome,
          email,
          papel,
          senha: senha.trim() ? senha : undefined,
        });
        setFeedback({ type: 'success', text: `Conta de ${nome.trim()} atualizada com sucesso.` });
      } else {
        await createEmployee({ nome, email, senha, papel });
        setFeedback({ type: 'success', text: `Funcionário ${nome.trim()} cadastrado com sucesso.` });
      }
      closeFormModal();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível salvar os dados do usuário.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    setFeedback(null);
    try {
      deleteEmployee(deletingUser.id);
      setFeedback({ type: 'success', text: `Conta de ${deletingUser.nome} excluída com sucesso.` });
      setDeletingUser(null);
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Não foi possível excluir a conta.',
      });
      setDeletingUser(null);
    }
  };

  const totalAdmins = companyUsers.filter((u) => u.papel === 'ADMIN').length;
  const totalFinanceiro = companyUsers.filter((u) => u.papel === 'FINANCEIRO').length;
  const totalLeitores = companyUsers.filter((u) => u.papel === 'LEITOR').length;
  const accessRequests = (state.solicitacoesAcessoSensivel ?? [])
    .filter((request) => request.status === 'PENDENTE' || request.status === 'APROVADO');

  const handleAccessDecision = (userId: string, approved: boolean) => {
    try {
      decideSensitiveAccess(userId, approved);
      setFeedback({
        type: 'success',
        text: approved ? 'Acesso aos dados sensíveis autorizado.' : 'A solicitação foi negada ou o acesso revogado.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Não foi possível atualizar a autorização.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-2xl font-bold text-on-surface">
              Equipe &amp; Usuários
            </h1>
            <HelpTip
              label="Equipe e usuários"
              text="Cadastre pessoas que precisam acessar a empresa e escolha o que cada perfil pode fazer. Administradores gerenciam tudo, Financeiro registra movimentações e Leitores apenas consultam."
            />
          </div>
          <p className="text-sm text-on-surface-variant">
            Gerencie quem tem acesso à empresa <strong className="text-on-surface">{state.empresa.nome}</strong> e defina o perfil de cada funcionário.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container font-bold text-sm hover:bg-primary transition-all shadow-md cursor-pointer focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            person_add
          </span>
          <span>Novo Funcionário</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium border flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-primary/10 border-primary/40 text-primary'
              : 'bg-error/10 border-error/40 text-error'
          }`}
          role={feedback.type === 'success' ? 'status' : 'alert'}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      <section className="bg-surface-container-low rounded-2xl border border-surface-container-high p-5 flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-base font-bold text-on-surface">Autorizações de dados sensíveis</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Aprove somente quem precisa ver painel, lançamentos, contas, equivalências e relatórios. Os pedidos ficam
            neste navegador e não enviam notificações.
          </p>
        </div>
        {accessRequests.length === 0 ? (
          <p className="text-sm text-on-surface-variant rounded-xl bg-surface-container p-4">
            Não há solicitações pendentes nem acessos concedidos para revisar.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {accessRequests.map((request) => (
              <div
                key={request.userId}
                className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-xl border border-surface-container-high bg-surface-container p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-surface">{request.nome}</p>
                  <p className="text-xs text-on-surface-variant break-all">
                    {request.email} · {ROLE_META[request.papel].label}
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-1">
                    Pedido em {new Date(request.solicitadoEm).toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {request.status === 'PENDENTE' ? (
                    <>
                      <span className="text-xs font-semibold text-tertiary mr-2">Aguardando decisão</span>
                      <button
                        type="button"
                        onClick={() => handleAccessDecision(request.userId, false)}
                        className="px-3 py-2 rounded-lg border border-error/50 text-error text-xs font-semibold hover:bg-error/10 focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Negar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAccessDecision(request.userId, true)}
                        className="px-3 py-2 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold hover:bg-primary focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Aprovar acesso
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-primary mr-2">Acesso autorizado</span>
                      <button
                        type="button"
                        onClick={() => handleAccessDecision(request.userId, false)}
                        className="px-3 py-2 rounded-lg border border-error/50 text-error text-xs font-semibold hover:bg-error/10 focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Revogar acesso
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container-high">
          <span className="text-xs font-medium text-on-surface-variant">Total na Equipe</span>
          <p className="font-headline text-2xl font-bold text-on-surface mt-1">{companyUsers.length}</p>
        </div>
        <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container-high">
          <span className="text-xs font-medium text-on-surface-variant">Administradores</span>
          <p className="font-headline text-2xl font-bold text-primary mt-1">{totalAdmins}</p>
        </div>
        <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container-high">
          <span className="text-xs font-medium text-on-surface-variant">Financeiro</span>
          <p className="font-headline text-2xl font-bold text-tertiary mt-1">{totalFinanceiro}</p>
        </div>
        <div className="bg-surface-container-low rounded-2xl p-4 border border-surface-container-high">
          <span className="text-xs font-medium text-on-surface-variant">Leitores</span>
          <p className="font-headline text-2xl font-bold text-on-surface mt-1">{totalLeitores}</p>
        </div>
      </div>

      {/* Lista de Usuários da Empresa */}
      <div className="bg-surface-container-low rounded-2xl border border-surface-container-high overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-surface-container-high flex items-center justify-between">
          <h2 className="font-headline text-base font-bold text-on-surface">
            Contas vinculadas à empresa
          </h2>
          <span className="text-xs text-on-surface-variant">
            Somente administradores podem criar, editar ou excluir contas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-container-high bg-surface-container-lowest/60 text-[11px] uppercase tracking-wider text-on-surface-variant">
                <th className="py-3 px-6 font-bold">Funcionário</th>
                <th className="py-3 px-6 font-bold">E-mail</th>
                <th className="py-3 px-6 font-bold">Perfil</th>
                <th className="py-3 px-6 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60 text-sm">
              {companyUsers.map((user) => {
                const isSelf = user.id === state.usuario.id;
                const roleInfo = ROLE_META[user.papel];
                const disableEdit = Boolean(user.isDemoSeed);
                const disableDelete = isSelf || Boolean(user.isDemoSeed);

                return (
                  <tr key={user.id} className="hover:bg-surface-container/40 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {roleInfo.icon}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-on-surface">{user.nome}</span>
                            {isSelf && (
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-primary/15 text-primary font-bold">
                                Você
                              </span>
                            )}
                            {user.isDemoSeed && (
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-bold">
                                Padrão Demo
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-on-surface-variant">
                      {user.email}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${roleInfo.badgeClass}`}
                        title={roleInfo.description}
                      >
                        {user.papel}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          disabled={disableEdit}
                          title={
                            disableEdit
                              ? 'A conta padrão de demonstração não pode ser editada'
                              : `Editar ${user.nome}`
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingUser(user)}
                          disabled={disableDelete}
                          title={
                            isSelf
                              ? 'Você não pode excluir sua própria conta conectado'
                              : user.isDemoSeed
                              ? 'A conta padrão de demonstração não pode ser excluída'
                              : `Excluir ${user.nome}`
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-error/10 text-error hover:bg-error/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                          <span>Excluir</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar / Editar Funcionário */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-usuario-titulo"
        >
          <div className="w-full max-w-lg bg-surface-container-low rounded-2xl border border-surface-container-high shadow-2xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 id="modal-usuario-titulo" className="font-headline text-lg font-bold text-on-surface">
                {editingUser ? 'Editar Funcionário' : 'Cadastrar Novo Funcionário'}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                aria-label="Fechar modal"
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {formError && (
              <div
                className="p-3 rounded-xl bg-error/10 border border-error text-error text-xs font-semibold"
                role="alert"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="emp-nome" className="block text-xs font-medium text-on-surface-variant mb-1">
                  Nome completo *
                </label>
                <input
                  id="emp-nome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl border border-surface-container-high text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="emp-email" className="block text-xs font-medium text-on-surface-variant mb-1">
                  E-mail corporativo *
                </label>
                <input
                  id="emp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl border border-surface-container-high text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="emp-senha" className="block text-xs font-medium text-on-surface-variant mb-1">
                  {editingUser ? 'Nova senha (opcional)' : 'Senha inicial *'}
                </label>
                <input
                  id="emp-senha"
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required={!editingUser}
                  minLength={8}
                  placeholder={editingUser ? 'Deixe em branco para manter a senha atual' : 'Mínimo 8 caracteres'}
                  className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl border border-surface-container-high text-on-surface font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="emp-papel" className="block text-xs font-medium text-on-surface-variant mb-1">
                  Perfil de acesso *
                </label>
                <select
                  id="emp-papel"
                  value={papel}
                  onChange={(e) => setPapel(e.target.value as PapelUsuario)}
                  disabled={editingUser?.id === state.usuario.id}
                  className="w-full px-3 py-2 bg-surface-container-lowest rounded-xl border border-surface-container-high text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                >
                  <option value="FINANCEIRO">Financeiro</option>
                  <option value="LEITOR">Leitor</option>
                  <option value="ADMIN">Administrador</option>
                </select>
                <p className="text-[11px] text-on-surface-variant mt-1.5">
                  {ROLE_META[papel].description}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-primary-container text-on-primary-container hover:bg-primary cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-wait"
                >
                  {saving ? 'Salvando...' : editingUser ? 'Salvar alterações' : 'Cadastrar funcionário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Exclusão */}
      {deletingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-excluir-titulo"
        >
          <div className="w-full max-w-md bg-surface-container-low rounded-2xl border border-surface-container-high shadow-2xl p-6 flex flex-col gap-4">
            <h2 id="modal-excluir-titulo" className="font-headline text-lg font-bold text-on-surface">
              Excluir conta de funcionário
            </h2>
            <p className="text-sm text-on-surface-variant">
              Tem certeza que deseja excluir o acesso de{' '}
              <strong className="text-on-surface">{deletingUser.nome}</strong> ({deletingUser.email})?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-error text-white hover:opacity-90 cursor-pointer"
              >
                Confirmar exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
