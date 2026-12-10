import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  AppState,
  loadAppState,
  saveAppState,
  resetAppState,
  calcularMetricas,
  authenticateAccount,
  getAuthAccounts,
  loadAuthSession,
  registerAccount as createAccount,
  saveAuthSession,
  listCompanyUsers,
  createEmployeeAccount,
  updateEmployeeAccount,
  deleteEmployeeAccount,
  AuthAccount,
  AccountRegistrationDetails,
  CompanyUserSummary,
  AUTH_SESSION_TIMEOUT_MS,
  getCompanyStorageKey,
  requestSensitiveDataAccess,
  decideSensitiveDataAccess,
  upsertLocalAuthMirror,
} from '../services/storage';
import {
  loginOnServer,
  registerOnServer,
  fetchUsersFromServer,
  createUserOnServer,
  updateUserOnServer,
  deleteUserOnServer,
  fetchCompanyStateFromServer,
  saveCompanyStateOnServer,
  fetchAccessRequestsFromServer,
  requestAccessOnServer,
  decideAccessOnServer,
} from '../services/apiClient';
import {
  Tema,
  PapelUsuario,
  Lancamento,
  ContaFinanceira,
  Categoria,
  ItemEquivalencia,
  ConfigEquivalencia,
  RelatorioIA,
  Empresa,
  MetricasFinanceiras,
  SolicitacaoAcessoSensivel,
} from '../types';

export type ViewPath =
  | 'painel-geral'
  | 'lancamentos'
  | 'contas-e-categorias'
  | 'equivalencias'
  | 'relatorios-ia'
  | 'aprovacoes-supervisor'
  | 'usuarios'
  | 'acessibilidade-e-configuracoes'
  | 'login-e-registro';

interface AppContextType {
  state: AppState;
  currentView: ViewPath;
  setCurrentView: (v: ViewPath) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  hasSensitiveAccess: boolean;
  sensitiveAccessRequest: SolicitacaoAcessoSensivel | null;
  requestSensitiveAccess: () => void;
  decideSensitiveAccess: (userId: string, approved: boolean) => void;
  canEditFinancial: boolean;
  isReadOnly: boolean;
  login: (email: string, senha: string) => Promise<boolean>;
  register: (details: AccountRegistrationDetails) => Promise<void>;
  logout: () => void;
  activeExpenseItem: ItemEquivalencia | null;
  activeProfitItem: ItemEquivalencia | null;
  metricas: MetricasFinanceiras;
  // Acessibilidade
  setTema: (tema: Tema) => void;
  toggleAltoContraste: () => void;
  setTamanhoFonte: (size: number) => void;
  cycleTamanhoFonte: () => void;
  toggleReduzirAnimacoes: () => void;
  togglePreferenciaAcessibilidade: (
    preferencia: 'fonteLegivel' | 'espacamentoTexto' | 'sublinharLinks' | 'destacarFoco' | 'alvosAmpliados'
  ) => void;
  // Entidades
  addLancamento: (l: Omit<Lancamento, 'id'>) => void;
  updateLancamento: (l: Lancamento) => void;
  deleteLancamento: (id: string) => void;
  addConta: (c: Omit<ContaFinanceira, 'id'>) => void;
  toggleContaAtiva: (id: string) => void;
  addCategoria: (c: Omit<Categoria, 'id'>) => void;
  toggleCategoriaAtiva: (id: string) => void;
  addItemEquivalencia: (i: Omit<ItemEquivalencia, 'id'>) => void;
  deleteItemEquivalencia: (id: string) => void;
  setConfigEquivalencia: (itemId: string, aplicacao: 'DESPESA' | 'LUCRO') => void;
  setMetaLucroUnidades: (units: number) => void;
  addRelatorio: (r: RelatorioIA) => void;
  updateEmpresa: (emp: Partial<Empresa>) => void;
  resetDatabase: () => void;
  // Gestão de Funcionários (somente ADMIN)
  companyUsers: CompanyUserSummary[];
  refreshCompanyUsers: () => void;
  createEmployee: (input: { nome: string; email: string; senha: string; papel: PapelUsuario }) => Promise<CompanyUserSummary>;
  updateEmployee: (
    targetUserId: string,
    updates: { nome?: string; email?: string; papel?: PapelUsuario; senha?: string }
  ) => Promise<CompanyUserSummary>;
  deleteEmployee: (targetUserId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(() => loadAuthSession());
  const [state, setState] = useState<AppState>(() => {
    const userId = loadAuthSession();
    const account = userId ? getAuthAccounts().find((entry) => entry.id === userId) : undefined;
    return loadAppState(userId || undefined, account);
  });
  const [currentView, setCurrentViewState] = useState<ViewPath>('painel-geral');
  const [companyUsers, setCompanyUsers] = useState<CompanyUserSummary[]>([]);

  const isAdmin = state.usuario.papel === 'ADMIN';
  const sensitiveAccessRequest = (state.solicitacoesAcessoSensivel ?? [])
    .find((request) => request.userId === authenticatedUserId) ?? null;
  const hasSensitiveAccess = isAdmin || sensitiveAccessRequest?.status === 'APROVADO';
  const canEditFinancial = hasSensitiveAccess && (isAdmin || state.usuario.papel === 'FINANCEIRO');
  const isReadOnly = state.usuario.papel === 'LEITOR';

  const setCurrentView = useCallback(
    (v: ViewPath) => {
      if (v === 'usuarios' && state.usuario.papel !== 'ADMIN') {
        setCurrentViewState('painel-geral');
        return;
      }
      setCurrentViewState(v);
    },
    [state.usuario.papel]
  );

  const refreshCompanyUsers = useCallback(() => {
    if (!authenticatedUserId || state.usuario.papel !== 'ADMIN') {
      setCompanyUsers([]);
      return;
    }
    try {
      setCompanyUsers(listCompanyUsers(state.empresa.id, state.usuario.papel));
    } catch {
      setCompanyUsers([]);
    }
    void fetchUsersFromServer(state.empresa.id).then((serverUsers) => {
      if (serverUsers && serverUsers.length > 0) {
        setCompanyUsers(serverUsers);
      }
    });
  }, [authenticatedUserId, state.empresa.id, state.usuario.papel]);

  useEffect(() => {
    refreshCompanyUsers();
  }, [refreshCompanyUsers]);

  // Sincroniza solicitações de acesso sensível em tempo real com o PostgreSQL.
  useEffect(() => {
    if (!authenticatedUserId) return;

    const syncAccessRequests = () => {
      void fetchAccessRequestsFromServer(state.empresa.id).then((remoteRequests) => {
        if (!remoteRequests) return;
        setState((prev) => {
          const currentJson = JSON.stringify(prev.solicitacoesAcessoSensivel ?? []);
          const remoteJson = JSON.stringify(remoteRequests);
          if (currentJson === remoteJson) return prev;
          return { ...prev, solicitacoesAcessoSensivel: remoteRequests };
        });
      });
    };

    syncAccessRequests();
    const interval = window.setInterval(syncAccessRequests, 3000);
    return () => window.clearInterval(interval);
  }, [authenticatedUserId, state.empresa.id]);

  // Salva os dados da empresa e as preferências pessoais local e no PostgreSQL.
  useEffect(() => {
    if (!authenticatedUserId) return;
    saveAppState(state, authenticatedUserId);

    const timer = window.setTimeout(() => {
      const sharedState = {
        empresa: state.empresa,
        contas: state.contas,
        categorias: state.categorias,
        lancamentos: state.lancamentos,
        itensEquivalencia: state.itensEquivalencia,
        configsEquivalencia: state.configsEquivalencia,
        relatorios: state.relatorios,
        metaLucroUnidades: state.metaLucroUnidades,
      };
      void saveCompanyStateOnServer(state.empresa.id, sharedState);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [state, authenticatedUserId]);

  const login = async (email: string, senha: string): Promise<boolean> => {
    const serverRes = await loginOnServer(email, senha);
    if (serverRes.ok && serverRes.data) {
      const { usuario, empresa } = serverRes.data as {
        usuario: { id: string; empresaId: string; nome: string; email: string; papel: 'ADMIN' | 'FINANCEIRO' | 'LEITOR' };
        empresa: { id: string; nome: string; cnpj: string; regimeTributario?: Empresa['regimeTributario'] };
      };
      const account: AuthAccount = {
        id: usuario.id,
        empresaId: usuario.empresaId,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
        nomeEmpresa: empresa.nome,
        cnpj: empresa.cnpj,
        regimeTributario: empresa.regimeTributario || 'SIMPLES_NACIONAL',
      };
      upsertLocalAuthMirror(account);
      let nextState = loadAppState(account.id, account);
      const [remoteState, remoteRequests] = await Promise.all([
        fetchCompanyStateFromServer(account.empresaId),
        fetchAccessRequestsFromServer(account.empresaId),
      ]);
      if (remoteState) {
        nextState = { ...nextState, ...(remoteState as Partial<AppState>), usuario: nextState.usuario };
      }
      if (remoteRequests) {
        nextState = { ...nextState, solicitacoesAcessoSensivel: remoteRequests };
      }
      setState(nextState);
      saveAuthSession(account.id);
      setAuthenticatedUserId(account.id);
      setCurrentViewState('painel-geral');
      return true;
    }

    const account = await authenticateAccount(email, senha);
    if (!account) return false;
    setState(loadAppState(account.id, account));
    saveAuthSession(account.id);
    setAuthenticatedUserId(account.id);
    setCurrentViewState('painel-geral');
    return true;
  };

  const register = async (details: AccountRegistrationDetails): Promise<void> => {
    const serverRes = await registerOnServer({
      nome: details.nome,
      email: details.email,
      senha: details.senha,
      empresaNome: details.nomeEmpresa,
      cnpj: details.cnpj,
      regimeTributario: details.regimeTributario,
    });
    if (serverRes.ok && serverRes.data) {
      const { usuario, empresa } = serverRes.data as {
        usuario: { id: string; empresa_id: string; nome: string; email: string; papel: PapelUsuario };
        empresa: { id: string; nome: string; cnpj: string; regime_tributario?: Empresa['regimeTributario'] };
      };
      const account: AuthAccount = {
        id: usuario.id,
        empresaId: usuario.empresa_id || empresa.id,
        nome: usuario.nome,
        email: usuario.email,
        papel: usuario.papel,
        nomeEmpresa: empresa.nome,
        cnpj: empresa.cnpj,
        regimeTributario: empresa.regime_tributario || details.regimeTributario,
      };
      upsertLocalAuthMirror(account);
      loadAppState(account.id, account);
      return;
    }
    if (serverRes.error && serverRes.error !== 'Servidor indisponível') {
      throw new Error(serverRes.error);
    }
    const account = await createAccount(details);
    loadAppState(account.id, account);
  };

  const logout = () => {
    saveAuthSession(null);
    setAuthenticatedUserId(null);
    setCompanyUsers([]);
    setState(loadAppState());
    setCurrentViewState('painel-geral');
  };

  useEffect(() => {
    if (!authenticatedUserId) return;

    let lastSavedActivity = Date.now();
    const recordActivity = () => {
      const now = Date.now();
      if (now - lastSavedActivity >= 10_000) {
        saveAuthSession(authenticatedUserId, now);
        lastSavedActivity = now;
      }
    };
    const checkSession = () => {
      if (loadAuthSession() !== authenticatedUserId) {
        setAuthenticatedUserId(null);
        setCompanyUsers([]);
        setState(loadAppState());
        setCurrentViewState('painel-geral');
      }
    };
    const syncCompanyState = (event: StorageEvent) => {
      if (event.key !== getCompanyStorageKey(state.empresa.id)) return;
      const account = getAuthAccounts().find((entry) => entry.id === authenticatedUserId);
      if (account) setState(loadAppState(authenticatedUserId, account));
    };
    const timer = window.setInterval(checkSession, Math.min(30_000, AUTH_SESSION_TIMEOUT_MS / 10));

    window.addEventListener('pointerdown', recordActivity, { passive: true });
    window.addEventListener('keydown', recordActivity);
    window.addEventListener('touchstart', recordActivity, { passive: true });
    window.addEventListener('scroll', recordActivity, { passive: true });
    window.addEventListener('storage', syncCompanyState);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pointerdown', recordActivity);
      window.removeEventListener('keydown', recordActivity);
      window.removeEventListener('touchstart', recordActivity);
      window.removeEventListener('scroll', recordActivity);
      window.removeEventListener('storage', syncCompanyState);
    };
  }, [authenticatedUserId, state.empresa.id]);

  // Aplica classes de acessibilidade no elemento <html> (RF15, RNF01)
  useEffect(() => {
    const root = document.documentElement;

    // Tema
    root.classList.remove('theme-claro', 'theme-escuro', 'theme-alto-contraste');
    if (state.usuario.tema === 'CLARO') {
      root.classList.add('theme-claro');
    } else if (state.usuario.tema === 'ALTO_CONTRASTE') {
      root.classList.add('theme-alto-contraste');
    } else {
      root.classList.add('theme-escuro');
    }

    // Escala de fonte
    const scale = state.usuario.tamanhoFonte / 100;
    root.style.setProperty('--font-scale', scale.toString());

    // Redução de animações
    if (state.usuario.reduzirAnimacoes) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    root.classList.toggle('fonte-legivel', state.usuario.fonteLegivel);
    root.classList.toggle('espacamento-texto', state.usuario.espacamentoTexto);
    root.classList.toggle('links-sublinhados', state.usuario.sublinharLinks);
    root.classList.toggle('foco-destacado', state.usuario.destacarFoco);
    root.classList.toggle('alvos-ampliados', state.usuario.alvosAmpliados);
  }, [
    state.usuario.tema,
    state.usuario.tamanhoFonte,
    state.usuario.reduzirAnimacoes,
    state.usuario.fonteLegivel,
    state.usuario.espacamentoTexto,
    state.usuario.sublinharLinks,
    state.usuario.destacarFoco,
    state.usuario.alvosAmpliados,
  ]);

  // Itens de equivalência ativos configurados
  const activeExpenseItem = useMemo(() => {
    const cfg = state.configsEquivalencia.find((c) => c.aplicacao === 'DESPESA');
    if (!cfg) return state.itensEquivalencia[0] || null;
    return state.itensEquivalencia.find((i) => i.id === cfg.itemId) || state.itensEquivalencia[0] || null;
  }, [state.configsEquivalencia, state.itensEquivalencia]);

  const activeProfitItem = useMemo(() => {
    const cfg = state.configsEquivalencia.find((c) => c.aplicacao === 'LUCRO');
    if (!cfg) return state.itensEquivalencia[1] || null;
    return state.itensEquivalencia.find((i) => i.id === cfg.itemId) || state.itensEquivalencia[1] || null;
  }, [state.configsEquivalencia, state.itensEquivalencia]);

  // Métricas do painel
  const metricas = useMemo(() => {
    return calcularMetricas(state.lancamentos, state.contas);
  }, [state.lancamentos, state.contas]);

  // Funções de Acessibilidade
  const setTema = (tema: Tema) => {
    setState((prev) => ({
      ...prev,
      usuario: { ...prev.usuario, tema },
    }));
  };

  const toggleAltoContraste = () => {
    setState((prev) => ({
      ...prev,
      usuario: {
        ...prev.usuario,
        tema: prev.usuario.tema === 'ALTO_CONTRASTE' ? 'ESCURO' : 'ALTO_CONTRASTE',
      },
    }));
  };

  const setTamanhoFonte = (size: number) => {
    setState((prev) => ({
      ...prev,
      usuario: { ...prev.usuario, tamanhoFonte: size },
    }));
  };

  const cycleTamanhoFonte = () => {
    setState((prev) => {
      const current = prev.usuario.tamanhoFonte;
      let next = 100;
      if (current === 100) next = 125;
      else if (current === 125) next = 150;
      else next = 100;
      return {
        ...prev,
        usuario: { ...prev.usuario, tamanhoFonte: next },
      };
    });
  };

  const toggleReduzirAnimacoes = () => {
    setState((prev) => ({
      ...prev,
      usuario: {
        ...prev.usuario,
        reduzirAnimacoes: !prev.usuario.reduzirAnimacoes,
      },
    }));
  };

  const togglePreferenciaAcessibilidade = (
    preferencia: 'fonteLegivel' | 'espacamentoTexto' | 'sublinharLinks' | 'destacarFoco' | 'alvosAmpliados'
  ) => {
    setState((prev) => ({
      ...prev,
      usuario: {
        ...prev.usuario,
        [preferencia]: !prev.usuario[preferencia],
      },
    }));
  };

  // Funções de Negócio (bloqueadas para LEITOR)
  const addLancamento = (l: Omit<Lancamento, 'id'>) => {
    if (!canEditFinancial) return;
    const novo: Lancamento = {
      ...l,
      id: `lanc_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      lancamentos: [novo, ...prev.lancamentos],
    }));
  };

  const updateLancamento = (l: Lancamento) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      lancamentos: prev.lancamentos.map((item) => (item.id === l.id ? l : item)),
    }));
  };

  const deleteLancamento = (id: string) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      lancamentos: prev.lancamentos.filter((l) => l.id !== id),
    }));
  };

  const addConta = (c: Omit<ContaFinanceira, 'id'>) => {
    if (!canEditFinancial) return;
    const nova: ContaFinanceira = {
      ...c,
      id: `cta_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      contas: [...prev.contas, nova],
    }));
  };

  const toggleContaAtiva = (id: string) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      contas: prev.contas.map((c) => (c.id === id ? { ...c, ativa: !c.ativa } : c)),
    }));
  };

  const addCategoria = (c: Omit<Categoria, 'id'>) => {
    if (!canEditFinancial) return;
    const nova: Categoria = {
      ...c,
      id: `cat_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      categorias: [...prev.categorias, nova],
    }));
  };

  const toggleCategoriaAtiva = (id: string) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      categorias: prev.categorias.map((c) => (c.id === id ? { ...c, ativa: !c.ativa } : c)),
    }));
  };

  const addItemEquivalencia = (i: Omit<ItemEquivalencia, 'id'>) => {
    if (!canEditFinancial) return;
    const novo: ItemEquivalencia = {
      ...i,
      id: `item_${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      itensEquivalencia: [...prev.itensEquivalencia, novo],
    }));
  };

  const deleteItemEquivalencia = (id: string) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      itensEquivalencia: prev.itensEquivalencia.filter((item) => item.id !== id),
    }));
  };

  const setConfigEquivalencia = (itemId: string, aplicacao: 'DESPESA' | 'LUCRO') => {
    if (!canEditFinancial) return;
    setState((prev) => {
      const filtered = prev.configsEquivalencia.filter((c) => c.aplicacao !== aplicacao);
      const nova: ConfigEquivalencia = {
        id: `cfg_${Date.now()}`,
        empresaId: prev.empresa.id,
        itemId,
        aplicacao,
        atualizadoEm: new Date().toISOString(),
      };
      return {
        ...prev,
        configsEquivalencia: [...filtered, nova],
      };
    });
  };

  const setMetaLucroUnidades = (units: number) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      metaLucroUnidades: units,
    }));
  };

  const addRelatorio = (r: RelatorioIA) => {
    if (!canEditFinancial) return;
    setState((prev) => ({
      ...prev,
      relatorios: [r, ...prev.relatorios],
    }));
  };

  const updateEmpresa = (emp: Partial<Empresa>) => {
    if (!isAdmin) return;
    setState((prev) => ({
      ...prev,
      empresa: { ...prev.empresa, ...emp },
    }));
  };

  const resetDatabase = () => {
    if (!isAdmin) return;
    const account = authenticatedUserId
      ? getAuthAccounts().find((entry) => entry.id === authenticatedUserId)
      : undefined;
    const reset = resetAppState(authenticatedUserId || undefined, account);
    setState(reset);
  };

  const getActorAccount = (): AuthAccount => {
    if (!isAdmin || !authenticatedUserId) {
      throw new Error('Acesso negado: apenas administradores podem gerenciar contas de usuários.');
    }
    const found = getAuthAccounts().find((entry) => entry.id === authenticatedUserId);
    if (found && found.papel === 'ADMIN') {
      return found;
    }
    if (state.usuario.id === authenticatedUserId && state.usuario.papel === 'ADMIN') {
      return {
        id: state.usuario.id,
        empresaId: state.empresa.id,
        nome: state.usuario.nome,
        email: state.usuario.email,
        papel: state.usuario.papel,
        nomeEmpresa: state.empresa.nome,
        cnpj: state.empresa.cnpj,
        regimeTributario: state.empresa.regimeTributario,
      };
    }
    throw new Error('Acesso negado: apenas administradores podem gerenciar contas de usuários.');
  };

  const createEmployee = async (input: {
    nome: string;
    email: string;
    senha: string;
    papel: PapelUsuario;
  }): Promise<CompanyUserSummary> => {
    const actor = getActorAccount();
    const serverRes = await createUserOnServer({
      empresaId: actor.empresaId,
      nome: input.nome,
      email: input.email,
      senha: input.senha,
      papel: input.papel,
    });
    if (serverRes.ok && serverRes.data) {
      upsertLocalAuthMirror({
        ...serverRes.data,
        nomeEmpresa: actor.nomeEmpresa,
        cnpj: actor.cnpj,
        regimeTributario: actor.regimeTributario,
      });
      refreshCompanyUsers();
      return serverRes.data;
    }
    if (serverRes.error && serverRes.error !== 'Servidor indisponível') {
      throw new Error(serverRes.error);
    }
    const created = await createEmployeeAccount(actor, input);
    refreshCompanyUsers();
    return created;
  };

  const updateEmployee = async (
    targetUserId: string,
    updates: { nome?: string; email?: string; papel?: PapelUsuario; senha?: string }
  ): Promise<CompanyUserSummary> => {
    const actor = getActorAccount();
    const serverOk = await updateUserOnServer(targetUserId, updates);
    let updated: CompanyUserSummary;
    try {
      updated = await updateEmployeeAccount(actor, targetUserId, updates);
    } catch (err) {
      if (!serverOk) throw err;
      const existing = companyUsers.find((u) => u.id === targetUserId);
      updated = {
        id: targetUserId,
        empresaId: actor.empresaId,
        nome: updates.nome?.trim() || existing?.nome || '',
        email: updates.email?.trim().toLowerCase() || existing?.email || '',
        papel: updates.papel || existing?.papel || 'LEITOR',
      };
    }
    setState((prev) => ({
      ...prev,
      usuario: targetUserId === actor.id
        ? { ...prev.usuario, nome: updated.nome, email: updated.email }
        : prev.usuario,
      solicitacoesAcessoSensivel: (prev.solicitacoesAcessoSensivel ?? []).map((request) =>
        request.userId === targetUserId
          ? { ...request, nome: updated.nome, email: updated.email, papel: updated.papel }
          : request
      ),
    }));
    refreshCompanyUsers();
    return updated;
  };

  const deleteEmployee = (targetUserId: string): void => {
    const actor = getActorAccount();
    void deleteUserOnServer(targetUserId);
    try {
      deleteEmployeeAccount(actor, targetUserId);
    } catch {
      // Usuário pode existir apenas no PostgreSQL
    }
    setState((prev) => ({
      ...prev,
      solicitacoesAcessoSensivel: (prev.solicitacoesAcessoSensivel ?? [])
        .filter((request) => request.userId !== targetUserId),
    }));
    refreshCompanyUsers();
  };

  const requestSensitiveAccess = (): void => {
    if (!authenticatedUserId) {
      throw new Error('Entre na sua conta antes de solicitar acesso.');
    }
    const requester: AuthAccount = getAuthAccounts().find((account) => account.id === authenticatedUserId) || {
      id: state.usuario.id,
      empresaId: state.empresa.id,
      nome: state.usuario.nome,
      email: state.usuario.email,
      papel: state.usuario.papel,
      nomeEmpresa: state.empresa.nome,
      cnpj: state.empresa.cnpj,
      regimeTributario: state.empresa.regimeTributario,
    };
    setState(requestSensitiveDataAccess(state, requester));
    void requestAccessOnServer(state.empresa.id, requester.id);
  };

  const decideSensitiveAccess = (userId: string, approved: boolean): void => {
    const actor = getActorAccount();
    setState(decideSensitiveDataAccess(state, actor, userId, approved));
    void decideAccessOnServer(state.empresa.id, userId, approved, actor.id);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentView,
        setCurrentView,
        isAuthenticated: authenticatedUserId !== null,
        isAdmin,
        hasSensitiveAccess,
        sensitiveAccessRequest,
        requestSensitiveAccess,
        decideSensitiveAccess,
        canEditFinancial,
        isReadOnly,
        login,
        register,
        logout,
        activeExpenseItem,
        activeProfitItem,
        metricas,
        setTema,
        toggleAltoContraste,
        setTamanhoFonte,
        cycleTamanhoFonte,
        toggleReduzirAnimacoes,
        togglePreferenciaAcessibilidade,
        addLancamento,
        updateLancamento,
        deleteLancamento,
        addConta,
        toggleContaAtiva,
        addCategoria,
        toggleCategoriaAtiva,
        addItemEquivalencia,
        deleteItemEquivalencia,
        setConfigEquivalencia,
        setMetaLucroUnidades,
        addRelatorio,
        updateEmpresa,
        resetDatabase,
        companyUsers,
        refreshCompanyUsers,
        createEmployee,
        updateEmployee,
        deleteEmployee,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser utilizado dentro de um AppProvider');
  }
  return context;
}
