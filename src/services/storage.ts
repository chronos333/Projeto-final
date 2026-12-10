import {
  Empresa,
  Usuario,
  PapelUsuario,
  ContaFinanceira,
  Categoria,
  Lancamento,
  ItemEquivalencia,
  ConfigEquivalencia,
  RelatorioIA,
  MetricasFinanceiras,
  SolicitacaoAcessoSensivel,
} from '../types';

const STORAGE_KEY = 'finance_tangivel_v1_store';
const AUTH_ACCOUNTS_KEY = 'finance_tangivel_v1_accounts';
const AUTH_SESSION_KEY = 'finance_tangivel_v1_session';
const DEMO_USER_ID = 'usr_001';
const PASSWORD_HASH_ITERATIONS = 600_000;
export const AUTH_SESSION_TIMEOUT_MINUTES = 15;
export const AUTH_SESSION_TIMEOUT_MS = AUTH_SESSION_TIMEOUT_MINUTES * 60 * 1000;

export interface AuthAccount {
  id: string;
  empresaId: string;
  nome: string;
  email: string;
  senha?: string;
  senhaHash?: string;
  senhaSalt?: string;
  papel: PapelUsuario;
  nomeEmpresa: string;
  cnpj: string;
  regimeTributario: Empresa['regimeTributario'];
}

export interface AccountRegistrationDetails {
  nome: string;
  email: string;
  senha: string;
  nomeEmpresa: string;
  cnpj: string;
  regimeTributario: Empresa['regimeTributario'];
}

export interface CompanyUserSummary {
  id: string;
  empresaId: string;
  nome: string;
  email: string;
  papel: PapelUsuario;
  isDemoSeed?: boolean;
}

interface UserAccessibilityPrefs {
  tamanhoFonte: number;
  tema: Usuario['tema'];
  reduzirAnimacoes: boolean;
  fonteLegivel: boolean;
  espacamentoTexto: boolean;
  sublinharLinks: boolean;
  destacarFoco: boolean;
  alvosAmpliados: boolean;
}

export interface AppState {
  empresa: Empresa;
  usuario: Usuario;
  contas: ContaFinanceira[];
  categorias: Categoria[];
  lancamentos: Lancamento[];
  itensEquivalencia: ItemEquivalencia[];
  configsEquivalencia: ConfigEquivalencia[];
  relatorios: RelatorioIA[];
  metaLucroUnidades: number;
  solicitacoesAcessoSensivel: SolicitacaoAcessoSensivel[];
}

export const SEED_DATA: AppState = {
  empresa: {
    id: 'emp_001',
    nome: 'TechCorp Soluções Tecnológicas Ltda',
    cnpj: '12.345.678/0001-90',
    regimeTributario: 'SIMPLES_NACIONAL',
    faturamentoAnualEstimado: 340000.00,
    criadoEm: '2026-01-10T10:00:00.000Z',
  },
  usuario: {
    id: 'usr_001',
    empresaId: 'emp_001',
    nome: 'Filipe A. Reis',
    email: 'filipe@gmail.com',
    papel: 'ADMIN',
    tamanhoFonte: 100,
    tema: 'CLARO',
    reduzirAnimacoes: false,
    fonteLegivel: false,
    espacamentoTexto: false,
    sublinharLinks: false,
    destacarFoco: false,
    alvosAmpliados: false,
  },
  contas: [
    {
      id: 'cta_001',
      empresaId: 'emp_001',
      nome: 'Banco Itaú PJ',
      tipo: 'BANCO',
      instituicao: 'Itaú Unibanco',
      saldoInicial: 140000.00,
      ativa: true,
    },
    {
      id: 'cta_002',
      empresaId: 'emp_001',
      nome: 'Nubank PJ',
      tipo: 'BANCO',
      instituicao: 'Nubank Pagamentos',
      saldoInicial: 65000.00,
      ativa: true,
    },
    {
      id: 'cta_003',
      empresaId: 'emp_001',
      nome: 'Cartão Black Corp',
      tipo: 'CARTAO',
      instituicao: 'Itaú Cartões',
      saldoInicial: 0.00,
      ativa: true,
    },
    {
      id: 'cta_004',
      empresaId: 'emp_001',
      nome: 'Caixa Operacional',
      tipo: 'CAIXA',
      instituicao: 'Cofre Empresa',
      saldoInicial: 13420.00,
      ativa: true,
    },
  ],
  categorias: [
    { id: 'cat_rec_01', empresaId: 'emp_001', nome: 'Vendas & Serviços', tipo: 'RECEITA', cor: '#00e599', icone: 'payments', ativa: true },
    { id: 'cat_rec_02', empresaId: 'emp_001', nome: 'Licenças SaaS', tipo: 'RECEITA', cor: '#4dffb2', icone: 'cloud_done', ativa: true },
    { id: 'cat_rec_03', empresaId: 'emp_001', nome: 'Consultoria & Projetos', tipo: 'RECEITA', cor: '#00d084', icone: 'psychology', ativa: true },
    { id: 'cat_desp_01', empresaId: 'emp_001', nome: 'Infraestrutura & Cloud', tipo: 'DESPESA', cor: '#f43f5e', icone: 'cloud', ativa: true },
    { id: 'cat_desp_02', empresaId: 'emp_001', nome: 'Operacional & Licenças', tipo: 'DESPESA', cor: '#ff6b6b', icone: 'computer', ativa: true },
    { id: 'cat_desp_03', empresaId: 'emp_001', nome: 'Folha de Salários / PJ', tipo: 'DESPESA', cor: '#f59e0b', icone: 'badge', ativa: true },
    { id: 'cat_desp_04', empresaId: 'emp_001', nome: 'Tributos & DAS', tipo: 'DESPESA', cor: '#c3c0ff', icone: 'receipt', ativa: true },
  ],
  itensEquivalencia: [
    {
      id: 'item_01',
      empresaId: null,
      nome: 'iPhone 16 Pro 256GB',
      subtitulo: 'Eletrônicos Premium • Ref. Apple BR',
      precoReferencia: 7500.00,
      icone: 'smartphone',
      categoriaObjeto: 'Eletrônicos',
    },
    {
      id: 'item_02',
      empresaId: null,
      nome: 'Notebook Dell XPS 15',
      subtitulo: 'Dell XPS 32GB RAM • Padrão Engenharia',
      precoReferencia: 11200.00,
      icone: 'laptop_mac',
      categoriaObjeto: 'Computadores',
    },
    {
      id: 'item_03',
      empresaId: null,
      nome: 'Salário Mínimo Vigente',
      subtitulo: 'Legislação Nacional • Brasil 2024/2026',
      precoReferencia: 1621.00,
      icone: 'payments',
      categoriaObjeto: 'Economia',
    },
    {
      id: 'item_04',
      empresaId: null,
      nome: 'Cesta Básica Corporativa',
      subtitulo: 'Benefício Médio DIEESE / FIPE',
      precoReferencia: 850.00,
      icone: 'shopping_basket',
      categoriaObjeto: 'Alimentação',
    },
    {
      id: 'item_05',
      empresaId: 'emp_001',
      nome: 'Máquina de Café Industrial',
      subtitulo: 'Equipamento Escritório • Ativo Imobilizado',
      precoReferencia: 4200.00,
      icone: 'coffee_maker',
      categoriaObjeto: 'Equipamentos',
    },
    {
      id: 'item_06',
      empresaId: 'emp_001',
      nome: 'Servidor Rack Dell PowerEdge',
      subtitulo: 'Infraestrutura On-Premise • 64 Cores',
      precoReferencia: 32000.00,
      icone: 'dns',
      categoriaObjeto: 'Servidores',
    },
  ],
  configsEquivalencia: [
    {
      id: 'cfg_01',
      empresaId: 'emp_001',
      itemId: 'item_01', // iPhone para despesas
      aplicacao: 'DESPESA',
      atualizadoEm: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'cfg_02',
      empresaId: 'emp_001',
      itemId: 'item_02', // Notebook Dell XPS para lucro
      aplicacao: 'LUCRO',
      atualizadoEm: '2026-11-20T10:00:00.000Z',
    },
  ],
  metaLucroUnidades: 15, // 15 Notebooks de meta mensal
  solicitacoesAcessoSensivel: [],
  lancamentos: [
    {
      id: 'lanc_01',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_rec_03',
      tipo: 'RECEITA',
      valor: 37500.00,
      data: '2026-11-12',
      descricao: 'Mensalidade Contrato Empresa Alpha',
      numeroDocumento: 'DOC-AL-9842',
    },
    {
      id: 'lanc_02',
      empresaId: 'emp_001',
      contaId: 'cta_003',
      categoriaId: 'cat_desp_01',
      tipo: 'DESPESA',
      valor: 4800.00,
      data: '2026-11-11',
      descricao: 'Servidores Cloud AWS & Infraestrutura',
      numeroDocumento: 'AWS-INV-860',
    },
    {
      id: 'lanc_03',
      empresaId: 'emp_001',
      contaId: 'cta_002',
      categoriaId: 'cat_desp_02',
      tipo: 'DESPESA',
      valor: 1500.00,
      data: '2026-11-10',
      descricao: 'Licenças de Software Microsoft 365',
      numeroDocumento: 'MSFT-REC-25',
    },
    {
      id: 'lanc_04',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_rec_03',
      tipo: 'RECEITA',
      valor: 22000.00,
      data: '2026-11-08',
      descricao: 'Consultoria de Implementação ERP',
      numeroDocumento: 'ERP-BETA-02',
    },
    {
      id: 'lanc_05',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_desp_03',
      tipo: 'DESPESA',
      valor: 28500.00,
      data: '2026-11-05',
      descricao: 'Folha Adiantamento Salarial PJ',
      numeroDocumento: 'FOLHA-LOTE-1',
    },
    {
      id: 'lanc_06',
      empresaId: 'emp_001',
      contaId: 'cta_002',
      categoriaId: 'cat_rec_02',
      tipo: 'RECEITA',
      valor: 54400.00,
      data: '2026-11-04',
      descricao: 'Assinaturas Recorrentes Plataforma SaaS',
      numeroDocumento: 'SAAS-RECURR-NOV',
    },
    {
      id: 'lanc_07',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_rec_01',
      tipo: 'RECEITA',
      valor: 28950.00,
      data: '2026-11-03',
      descricao: 'Desenvolvimento e Manutenção Sob Demanda',
      numeroDocumento: 'DEV-ON-DEM-44',
    },
    {
      id: 'lanc_08',
      empresaId: 'emp_001',
      contaId: 'cta_002',
      categoriaId: 'cat_desp_01',
      tipo: 'DESPESA',
      valor: 8200.00,
      data: '2026-11-02',
      descricao: 'Aluguel do Espaço Físico & Escritório',
      numeroDocumento: 'ALUG-NOV-2026',
    },
    {
      id: 'lanc_09',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_desp_04',
      tipo: 'DESPESA',
      valor: 5000.00,
      data: '2026-11-01',
      descricao: 'Guia DAS Simples Nacional',
      numeroDocumento: 'DAS-SIMPLES-10',
    },
    // Dados de Outubro 2026 para comparativo histórico imediato
    {
      id: 'lanc_out_01',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_rec_03',
      tipo: 'RECEITA',
      valor: 88000.00,
      data: '2026-10-15',
      descricao: 'Contratos de Consultoria Outubro',
    },
    {
      id: 'lanc_out_02',
      empresaId: 'emp_001',
      contaId: 'cta_002',
      categoriaId: 'cat_rec_02',
      tipo: 'RECEITA',
      valor: 44000.00,
      data: '2026-10-10',
      descricao: 'Licenças SaaS Outubro',
    },
    {
      id: 'lanc_out_03',
      empresaId: 'emp_001',
      contaId: 'cta_001',
      categoriaId: 'cat_desp_03',
      tipo: 'DESPESA',
      valor: 72000.00,
      data: '2026-10-05',
      descricao: 'Folha Salarial Integral Outubro',
    },
    {
      id: 'lanc_out_04',
      empresaId: 'emp_001',
      contaId: 'cta_003',
      categoriaId: 'cat_desp_01',
      tipo: 'DESPESA',
      valor: 30400.00,
      data: '2026-10-04',
      descricao: 'Cloud Servers e Banco de Dados Outubro',
    },
  ],
  relatorios: [
    {
      id: 'rel_001',
      empresaId: 'emp_001',
      periodoInicio: '2026-11-01',
      periodoFim: '2026-11-30',
      titulo: 'Outubro vs Novembro 2026',
      lucroAtual: 94850.00,
      lucroAnterior: 74100.00,
      receitaTotal: 142850.00,
      despesaTotal: 48000.00,
      variacaoPercentual: 28.0,
      equivalenciaLucroTexto: '"O lucro deste mês equivale a +2,7 iPhones 16 Pro a mais que o mês anterior."',
      analiseCausal: 'A TechCorp apresentou expansão sólida impulsionada pelo contrato Alpha (+35% em receita de consultoria) somada a uma redução de 10,5% nos custos de computação em nuvem após reserva de instâncias ociosas.',
      causas: [
        {
          titulo: 'Causa Principal (Receita em Expansão)',
          descricao: 'O faturamento com serviços de consultoria subiu 35% graças ao fechamento do contrato Alpha, injetando R$ 37.500,00 adicionais no caixa.',
          impacto: '+35%',
          tipo: 'positivo',
        },
        {
          titulo: 'Controle de Despesas (Eficiência Operacional)',
          descricao: 'Os gastos com infraestrutura de nuvem foram reduzidos em R$ 3.200,00 após a otimização de instâncias de teste que estavam ociosas.',
          impacto: 'Infraestrutura',
          tipo: 'positivo',
        },
        {
          titulo: 'Atenção / Oportunidade de Melhoria',
          descricao: 'As despesas com licenças recorrentes de softwares representam 3,1% do custo total e podem ser consolidadas anualmente para obter 15% de desconto.',
          impacto: 'Alerta Brando',
          tipo: 'alerta',
        },
      ],
      dicasPraticas: [
        {
          titulo: '1. Renegociação AWS Savings Plans',
          descricao: 'Negocie o plano anual com Savings Plans para travar uma economia recorrente de R$ 700,00/mês.',
          acao: 'Aplicar ao Planejamento',
          impactoEstimado: 'Economia de R$ 8.400/ano',
        },
        {
          titulo: '2. Reserva Estratégica de Liquidez',
          descricao: 'Reserve 10% do excedente de liquidez (R$ 9.485,00) em fundo de resgate diário com rendimento 100% CDI.',
          acao: 'Programar Transferência',
          impactoEstimado: '1,2 iPhones guardados',
        },
      ],
      dadosAgregadosPorCategoria: [
        { categoriaNome: 'Consultoria (Receita)', tipo: 'RECEITA', valorAnterior: 88000, valorAtual: 125500, variacaoValor: 37500, variacaoPercentual: 42.6 },
        { categoriaNome: 'Licenças SaaS (Receita)', tipo: 'RECEITA', valorAnterior: 44000, valorAtual: 54400, variacaoValor: 10400, variacaoPercentual: 23.6 },
        { categoriaNome: 'Cloud / Nuvem (Despesa)', tipo: 'DESPESA', valorAnterior: 30400, valorAtual: 27200, variacaoValor: -3200, variacaoPercentual: -10.5 },
        { categoriaNome: 'Folha Salarial (Despesa)', tipo: 'DESPESA', valorAnterior: 72000, valorAtual: 72000, variacaoValor: 0, variacaoPercentual: 0 },
      ],
      geradoEm: '2026-11-20T09:42:00.000Z',
    },
    {
      id: 'rel_002',
      empresaId: 'emp_001',
      periodoInicio: '2026-10-01',
      periodoFim: '2026-10-31',
      titulo: 'Setembro vs Outubro 2026',
      lucroAtual: 74100.00,
      lucroAnterior: 66500.00,
      receitaTotal: 135000.00,
      despesaTotal: 60900.00,
      variacaoPercentual: 11.4,
      equivalenciaLucroTexto: '"O lucro deste mês equivale a +1,1 iPhones a mais que o mês anterior."',
      analiseCausal: 'Crescimento consistente impulsionado por novas assinaturas da plataforma SaaS no fechamento do terceiro trimestre.',
      causas: [],
      dicasPraticas: [],
      dadosAgregadosPorCategoria: [],
      geradoEm: '2026-11-01T10:00:00.000Z',
    },
    {
      id: 'rel_003',
      empresaId: 'emp_001',
      periodoInicio: '2026-09-01',
      periodoFim: '2026-09-30',
      titulo: 'Agosto vs Setembro 2026',
      lucroAtual: 66500.00,
      lucroAnterior: 69400.00,
      receitaTotal: 120000.00,
      despesaTotal: 53500.00,
      variacaoPercentual: -4.2,
      equivalenciaLucroTexto: '"O lucro deste mês recuou o equivalente a 0,4 iPhones."',
      analiseCausal: 'Leve retração pontual devido à compra de equipamentos de escritório para expansão do time de design.',
      causas: [],
      dicasPraticas: [],
      dadosAgregadosPorCategoria: [],
      geradoEm: '2026-10-01T10:00:00.000Z',
    },
  ],
};

export function getCompanyStorageKey(empresaId: string): string {
  return `${STORAGE_KEY}_emp_${empresaId}`;
}

function getUserPrefsKey(userId: string): string {
  return `${STORAGE_KEY}_prefs_${userId}`;
}

function loadUserPrefs(userId: string): UserAccessibilityPrefs {
  try {
    const raw = localStorage.getItem(getUserPrefsKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserAccessibilityPrefs>;
      return {
        tamanhoFonte: parsed.tamanhoFonte ?? 100,
        tema: parsed.tema ?? 'CLARO',
        reduzirAnimacoes: parsed.reduzirAnimacoes ?? false,
        fonteLegivel: parsed.fonteLegivel ?? false,
        espacamentoTexto: parsed.espacamentoTexto ?? false,
        sublinharLinks: parsed.sublinharLinks ?? false,
        destacarFoco: parsed.destacarFoco ?? false,
        alvosAmpliados: parsed.alvosAmpliados ?? false,
      };
    }
  } catch (err) {
    console.error('Falha ao ler preferências do usuário:', err);
  }
  return {
    tamanhoFonte: 100,
    tema: 'CLARO',
    reduzirAnimacoes: false,
    fonteLegivel: false,
    espacamentoTexto: false,
    sublinharLinks: false,
    destacarFoco: false,
    alvosAmpliados: false,
  };
}

function buildUsuarioFromAccount(account: AuthAccount): Usuario {
  const prefs = loadUserPrefs(account.id);
  return {
    id: account.id,
    empresaId: account.empresaId,
    nome: account.nome,
    email: account.email,
    papel: account.papel,
    tamanhoFonte: prefs.tamanhoFonte,
    tema: prefs.tema,
    reduzirAnimacoes: prefs.reduzirAnimacoes,
    fonteLegivel: prefs.fonteLegivel,
    espacamentoTexto: prefs.espacamentoTexto,
    sublinharLinks: prefs.sublinharLinks,
    destacarFoco: prefs.destacarFoco,
    alvosAmpliados: prefs.alvosAmpliados,
  };
}

/**
 * Carrega o estado salvo para a empresa do usuário; os dados de demonstração pertencem apenas à empresa seed.
 */
export function loadAppState(userId?: string, account?: AuthAccount): AppState {
  try {
    if (!userId) {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return SEED_DATA;
      return { ...SEED_DATA, ...JSON.parse(raw) };
    }

    const resolvedAccount = account ?? getAuthAccounts().find((entry) => entry.id === userId);
    const empresaId = resolvedAccount?.empresaId ?? (userId === DEMO_USER_ID ? SEED_DATA.empresa.id : undefined);

    if (empresaId) {
      const companyRaw = localStorage.getItem(getCompanyStorageKey(empresaId));
      if (companyRaw) {
        const parsed = { ...SEED_DATA, ...JSON.parse(companyRaw) } as AppState;
        if (resolvedAccount) {
          parsed.usuario = buildUsuarioFromAccount(resolvedAccount);
        }
        return parsed;
      }
    }

    // Compatibilidade com chave legada por usuário
    const legacyUserKey = `${STORAGE_KEY}_${userId}`;
    const legacyUserRaw = localStorage.getItem(legacyUserKey);
    if (legacyUserRaw) {
      const parsed = { ...SEED_DATA, ...JSON.parse(legacyUserRaw) } as AppState;
      if (resolvedAccount) {
        parsed.usuario = buildUsuarioFromAccount(resolvedAccount);
      }
      saveAppState(parsed, userId);
      return parsed;
    }

    if (userId === DEMO_USER_ID || empresaId === SEED_DATA.empresa.id) {
      const legacyState = localStorage.getItem(STORAGE_KEY);
      const demoState: AppState = legacyState
        ? { ...SEED_DATA, ...JSON.parse(legacyState) }
        : { ...SEED_DATA };
      demoState.usuario = resolvedAccount
        ? buildUsuarioFromAccount(resolvedAccount)
        : { ...demoState.usuario, ...loadUserPrefs(DEMO_USER_ID), id: DEMO_USER_ID, email: 'filipe@gmail.com', papel: 'ADMIN' };
      saveAppState(demoState, userId);
      return demoState;
    }

    const initialState = createEmptyAppState(resolvedAccount);
    saveAppState(initialState, userId);
    return initialState;
  } catch (err) {
    console.error('Falha ao ler estado do localStorage:', err);
    return account ? createEmptyAppState(account) : SEED_DATA;
  }
}

/**
 * Salva o estado da empresa compartilhado por empresaId e as preferências pessoais do usuário.
 */
export function saveAppState(state: AppState, userId?: string): void {
  try {
    if (state.empresa?.id) {
      localStorage.setItem(getCompanyStorageKey(state.empresa.id), JSON.stringify(state));
    } else {
      const key = userId ? `${STORAGE_KEY}_${userId}` : STORAGE_KEY;
      localStorage.setItem(key, JSON.stringify(state));
    }

    if (userId) {
      const prefs: UserAccessibilityPrefs = {
        tamanhoFonte: state.usuario.tamanhoFonte,
        tema: state.usuario.tema,
        reduzirAnimacoes: state.usuario.reduzirAnimacoes,
        fonteLegivel: state.usuario.fonteLegivel,
        espacamentoTexto: state.usuario.espacamentoTexto,
        sublinharLinks: state.usuario.sublinharLinks,
        destacarFoco: state.usuario.destacarFoco,
        alvosAmpliados: state.usuario.alvosAmpliados,
      };
      localStorage.setItem(getUserPrefsKey(userId), JSON.stringify(prefs));
    }
  } catch (err) {
    console.error('Falha ao salvar no localStorage:', err);
  }
}

/**
 * Reseta o banco de dados local da empresa para o estado inicial.
 */
export function resetAppState(userId?: string, account?: AuthAccount): AppState {
  const resolvedAccount = account ?? (userId ? getAuthAccounts().find((entry) => entry.id === userId) : undefined);
  const empresaId = resolvedAccount?.empresaId ?? (userId === DEMO_USER_ID ? SEED_DATA.empresa.id : undefined);

  if (empresaId) {
    localStorage.removeItem(getCompanyStorageKey(empresaId));
  }
  if (userId) {
    localStorage.removeItem(`${STORAGE_KEY}_${userId}`);
  }

  const reset = empresaId === SEED_DATA.empresa.id
    ? loadAppState(userId, resolvedAccount)
    : createEmptyAppState(resolvedAccount);
  saveAppState(reset, userId);
  return reset;
}

function createEmptyAppState(account?: AuthAccount): AppState {
  if (!account) return SEED_DATA;
  const empresa: Empresa = {
    id: account.empresaId,
    nome: account.nomeEmpresa,
    cnpj: account.cnpj,
    regimeTributario: account.regimeTributario,
    criadoEm: new Date().toISOString(),
  };
  const usuario = buildUsuarioFromAccount(account);
  return {
    empresa,
    usuario,
    contas: [],
    categorias: [],
    lancamentos: [],
    itensEquivalencia: SEED_DATA.itensEquivalencia.filter((item) => item.empresaId === null),
    configsEquivalencia: [],
    relatorios: [],
    metaLucroUnidades: 0,
    solicitacoesAcessoSensivel: [],
  };
}

export function getAuthAccounts(): AuthAccount[] {
  const demoAccount: AuthAccount = {
    id: DEMO_USER_ID,
    empresaId: 'emp_001',
    nome: 'Filipe A. Reis',
    email: 'filipe@gmail.com',
    senha: '123456',
    papel: 'ADMIN',
    nomeEmpresa: SEED_DATA.empresa.nome,
    cnpj: SEED_DATA.empresa.cnpj,
    regimeTributario: SEED_DATA.empresa.regimeTributario,
  };
  try {
    const stored = localStorage.getItem(AUTH_ACCOUNTS_KEY);
    const rawAccounts: Partial<AuthAccount>[] = stored ? JSON.parse(stored) : [];
    const normalizedAccounts: AuthAccount[] = rawAccounts
      .filter((account) => Boolean(account.id && account.email))
      .map((account) => ({
        ...account,
        papel: account.papel ?? 'ADMIN',
      })) as AuthAccount[];
    return [demoAccount, ...normalizedAccounts.filter((account) => account.id !== DEMO_USER_ID)];
  } catch (err) {
    console.error('Falha ao ler contas cadastradas:', err);
    return [demoAccount];
  }
}

/** Espelha uma conta autenticada pelo servidor no cache local para recarregamentos e acesso offline. */
export function upsertLocalAuthMirror(account: AuthAccount): void {
  try {
    const stored = localStorage.getItem(AUTH_ACCOUNTS_KEY);
    const list: AuthAccount[] = stored ? JSON.parse(stored) : [];
    const filtered = list.filter(
      (item) => item.id !== account.id && item.email.toLowerCase() !== account.email.toLowerCase()
    );
    localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify([...filtered, account]));
  } catch {
    // Ignora falha de escrita em cache local
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return new Uint8Array();
  return new Uint8Array(hex.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));
}

function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

import { pbkdf2Sha256Fallback } from './pbkdf2Fallback';

async function derivePasswordHash(password: string, salt: Uint8Array): Promise<Uint8Array> {
  if (!globalThis.crypto?.subtle) {
    return pbkdf2Sha256Fallback(password, salt, PASSWORD_HASH_ITERATIONS);
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: copyToArrayBuffer(salt), iterations: PASSWORD_HASH_ITERATIONS },
    key,
    256
  );
  return new Uint8Array(hash);
}

async function createPasswordCredentials(password: string): Promise<{ senhaHash: string; senhaSalt: string }> {
  const salt = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(salt);
  } else {
    for (let i = 0; i < 16; i += 1) salt[i] = Math.floor(Math.random() * 256);
  }
  const hash = await derivePasswordHash(password, salt);
  return {
    senhaHash: bytesToHex(hash),
    senhaSalt: bytesToHex(salt),
  };
}

async function verifyPassword(password: string, saltHex: string, expectedHashHex: string): Promise<boolean> {
  const salt = hexToBytes(saltHex);
  const expectedHash = hexToBytes(expectedHashHex);
  if (salt.length !== 16 || expectedHash.length !== 32) return false;

  const actualHash = await derivePasswordHash(password, salt);
  let difference = 0;
  for (let index = 0; index < expectedHash.length; index += 1) {
    difference |= expectedHash[index] ^ actualHash[index];
  }
  return difference === 0;
}

export async function authenticateAccount(email: string, senha: string): Promise<AuthAccount | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = getAuthAccounts();
  const account = accounts.find((entry) => entry.email.toLowerCase() === normalizedEmail);
  if (!account) return null;

  if (account.senhaHash && account.senhaSalt) {
    return (await verifyPassword(senha, account.senhaSalt, account.senhaHash)) ? account : null;
  }

  if (account.senha !== senha) return null;
  if (account.id === DEMO_USER_ID) return account;

  const { senha: legacyPassword, ...accountWithoutLegacyPassword } = account;
  const upgradedAccount: AuthAccount = {
    ...accountWithoutLegacyPassword,
    ...(await createPasswordCredentials(legacyPassword)),
  };
  saveRegisteredAccounts(accounts.map((entry) => (entry.id === account.id ? upgradedAccount : entry)));
  return upgradedAccount;
}

/**
 * Cadastro público inicial: sempre cria uma nova empresa e o primeiro usuário como ADMIN.
 */
export async function registerAccount(details: AccountRegistrationDetails): Promise<AuthAccount> {
  const accounts = getAuthAccounts();
  if (accounts.some((account) => account.email.toLowerCase() === details.email.trim().toLowerCase())) {
    throw new Error('Este e-mail já possui uma conta. Faça login ou use outro e-mail.');
  }
  if (details.senha.length < 8) {
    throw new Error('A senha deve ter pelo menos 8 caracteres.');
  }

  const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const { senha, ...accountDetails } = details;
  const account: AuthAccount = {
    ...accountDetails,
    ...(await createPasswordCredentials(senha)),
    id,
    empresaId: `emp_${id}`,
    papel: 'ADMIN',
    email: details.email.trim().toLowerCase(),
  };
  const registeredAccounts = accounts.filter((entry) => entry.id !== DEMO_USER_ID);
  registeredAccounts.push(account);
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(registeredAccounts));
  return account;
}

function assertAdminRole(actorPapel: PapelUsuario): void {
  if (actorPapel !== 'ADMIN') {
    throw new Error('Acesso negado: apenas administradores podem gerenciar contas de usuários.');
  }
}

function saveRegisteredAccounts(accounts: AuthAccount[]): void {
  const registeredOnly = accounts.filter((entry) => entry.id !== DEMO_USER_ID);
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(registeredOnly));
}

export function listCompanyUsers(empresaId: string, actorPapel: PapelUsuario): CompanyUserSummary[] {
  assertAdminRole(actorPapel);
  return getAuthAccounts()
    .filter((account) => account.empresaId === empresaId)
    .map(({ id, empresaId: empId, nome, email, papel }) => ({
      id,
      empresaId: empId,
      nome,
      email,
      papel,
      isDemoSeed: id === DEMO_USER_ID,
    }));
}

export async function createEmployeeAccount(
  actorAccount: AuthAccount,
  input: { nome: string; email: string; senha: string; papel: PapelUsuario }
): Promise<CompanyUserSummary> {
  assertAdminRole(actorAccount.papel);

  const nome = input.nome.trim();
  const email = input.email.trim().toLowerCase();
  const senha = input.senha;

  if (!nome) throw new Error('Informe o nome completo do funcionário.');
  if (!email) throw new Error('Informe o e-mail do funcionário.');
  if (!senha || senha.length < 8) throw new Error('A senha deve ter pelo menos 8 caracteres.');

  const accounts = getAuthAccounts();
  if (accounts.some((account) => account.email.toLowerCase() === email)) {
    throw new Error('Este e-mail já está cadastrado no sistema.');
  }

  const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newEmployee: AuthAccount = {
    id,
    empresaId: actorAccount.empresaId,
    nome,
    email,
    ...(await createPasswordCredentials(senha)),
    papel: input.papel,
    nomeEmpresa: actorAccount.nomeEmpresa,
    cnpj: actorAccount.cnpj,
    regimeTributario: actorAccount.regimeTributario,
  };

  saveRegisteredAccounts([...accounts, newEmployee]);

  return {
    id: newEmployee.id,
    empresaId: newEmployee.empresaId,
    nome: newEmployee.nome,
    email: newEmployee.email,
    papel: newEmployee.papel,
  };
}

export async function updateEmployeeAccount(
  actorAccount: AuthAccount,
  targetUserId: string,
  updates: { nome?: string; email?: string; papel?: PapelUsuario; senha?: string }
): Promise<CompanyUserSummary> {
  assertAdminRole(actorAccount.papel);

  if (targetUserId === DEMO_USER_ID) {
    throw new Error('A conta padrão de demonstração não pode ser alterada.');
  }

  const accounts = getAuthAccounts();
  const targetIndex = accounts.findIndex((account) => account.id === targetUserId);
  if (targetIndex === -1) {
    throw new Error('Usuário não encontrado.');
  }

  const target = accounts[targetIndex];
  if (target.empresaId !== actorAccount.empresaId) {
    throw new Error('Acesso negado: você só pode editar usuários da sua própria empresa.');
  }

  const nextNome = updates.nome !== undefined ? updates.nome.trim() : target.nome;
  const nextEmail = updates.email !== undefined ? updates.email.trim().toLowerCase() : target.email;
  const nextPapel = updates.papel ?? target.papel;
  if (!nextNome) throw new Error('O nome do usuário não pode ficar vazio.');
  if (!nextEmail) throw new Error('O e-mail do usuário não pode ficar vazio.');
  if (updates.senha !== undefined && updates.senha.length > 0 && updates.senha.length < 8) {
    throw new Error('A nova senha deve ter pelo menos 8 caracteres.');
  }

  if (
    nextEmail !== target.email.toLowerCase() &&
    accounts.some((account) => account.id !== targetUserId && account.email.toLowerCase() === nextEmail)
  ) {
    throw new Error('Este e-mail já está sendo utilizado por outro usuário.');
  }

  if (targetUserId === actorAccount.id && nextPapel !== 'ADMIN') {
    throw new Error('Você não pode alterar seu próprio perfil de administrador.');
  }

  if (target.papel === 'ADMIN' && nextPapel !== 'ADMIN') {
    const adminCount = accounts.filter(
      (account) => account.empresaId === actorAccount.empresaId && account.papel === 'ADMIN'
    ).length;
    if (adminCount <= 1) {
      throw new Error('A empresa precisa manter pelo menos um administrador.');
    }
  }

  const { senha: legacyPassword, ...targetWithoutLegacyPassword } = target;
  const updated: AuthAccount = {
    ...targetWithoutLegacyPassword,
    nome: nextNome,
    email: nextEmail,
    papel: nextPapel,
    ...(updates.senha ? await createPasswordCredentials(updates.senha) : legacyPassword ? { senha: legacyPassword } : {}),
  };

  const nextAccounts = accounts.map((account) => (account.id === targetUserId ? updated : account));
  saveRegisteredAccounts(nextAccounts);

  return {
    id: updated.id,
    empresaId: updated.empresaId,
    nome: updated.nome,
    email: updated.email,
    papel: updated.papel,
  };
}

export function deleteEmployeeAccount(actorAccount: AuthAccount, targetUserId: string): void {
  assertAdminRole(actorAccount.papel);

  if (targetUserId === DEMO_USER_ID) {
    throw new Error('A conta padrão de demonstração não pode ser excluída.');
  }

  if (targetUserId === actorAccount.id) {
    throw new Error('Você não pode excluir a própria conta enquanto está conectado.');
  }

  const accounts = getAuthAccounts();
  const target = accounts.find((account) => account.id === targetUserId);
  if (!target) {
    throw new Error('Usuário não encontrado.');
  }

  if (target.empresaId !== actorAccount.empresaId) {
    throw new Error('Acesso negado: você só pode excluir usuários da sua própria empresa.');
  }

  if (target.papel === 'ADMIN') {
    const adminCount = accounts.filter(
      (account) => account.empresaId === actorAccount.empresaId && account.papel === 'ADMIN'
    ).length;
    if (adminCount <= 1) {
      throw new Error('A empresa precisa manter pelo menos um administrador.');
    }
  }

  const nextAccounts = accounts.filter((account) => account.id !== targetUserId);
  saveRegisteredAccounts(nextAccounts);
  localStorage.removeItem(getUserPrefsKey(targetUserId));
}

interface StoredAuthSession {
  userId: string;
  lastActivityAt: number;
}

export function loadAuthSession(now = Date.now()): string | null {
  try {
    const stored = localStorage.getItem(AUTH_SESSION_KEY);
    if (!stored) return null;

    let session: StoredAuthSession;
    try {
      const parsed = JSON.parse(stored) as Partial<StoredAuthSession>;
      if (typeof parsed.userId === 'string' && typeof parsed.lastActivityAt === 'number') {
        session = { userId: parsed.userId, lastActivityAt: parsed.lastActivityAt };
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
        return null;
      }
    } catch {
      session = { userId: stored, lastActivityAt: now };
      saveAuthSession(session.userId, now);
    }

    if (
      now - session.lastActivityAt >= AUTH_SESSION_TIMEOUT_MS ||
      !getAuthAccounts().some((account) => account.id === session.userId)
    ) {
      localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return session.userId;
  } catch (err) {
    console.error('Falha ao ler sessão de autenticação:', err);
    return null;
  }
}

export function saveAuthSession(userId: string | null, now = Date.now()): void {
  if (userId) {
    const session: StoredAuthSession = { userId, lastActivityAt: now };
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  }
  else localStorage.removeItem(AUTH_SESSION_KEY);
}

export function requestSensitiveDataAccess(
  state: AppState,
  requester: AuthAccount
): AppState {
  const account = getAuthAccounts().find((entry) => entry.id === requester.id);
  if (!account || account.empresaId !== state.empresa.id) {
    throw new Error('Acesso negado: conta não pertence a esta empresa.');
  }
  if (account.papel === 'ADMIN') {
    throw new Error('Administradores já possuem acesso aos dados sensíveis.');
  }

  const requests = state.solicitacoesAcessoSensivel ?? [];
  const existing = requests.find((entry) => entry.userId === account.id);
  if (existing?.status === 'PENDENTE' || existing?.status === 'APROVADO') return state;

  const request: SolicitacaoAcessoSensivel = {
    userId: account.id,
    nome: account.nome,
    email: account.email,
    papel: account.papel,
    status: 'PENDENTE',
    solicitadoEm: new Date().toISOString(),
  };
  return {
    ...state,
    solicitacoesAcessoSensivel: [...requests.filter((entry) => entry.userId !== account.id), request],
  };
}

export function decideSensitiveDataAccess(
  state: AppState,
  actor: AuthAccount,
  targetUserId: string,
  approved: boolean
): AppState {
  const currentActor = getAuthAccounts().find((entry) => entry.id === actor.id);
  if (!currentActor || currentActor.papel !== 'ADMIN' || currentActor.empresaId !== state.empresa.id) {
    throw new Error('Acesso negado: somente um administrador da empresa pode decidir solicitações.');
  }
  if (targetUserId === currentActor.id) {
    throw new Error('Administradores já possuem acesso aos dados sensíveis.');
  }

  const target = getAuthAccounts().find((entry) => entry.id === targetUserId);
  if (!target || target.empresaId !== currentActor.empresaId) {
    throw new Error('Acesso negado: usuário não pertence a esta empresa.');
  }

  const requests = state.solicitacoesAcessoSensivel ?? [];
  const request = requests.find((entry) => entry.userId === targetUserId);
  const canDecide = request?.status === 'PENDENTE' || (!approved && request?.status === 'APROVADO');
  if (!request || !canDecide) {
    throw new Error('Não há uma solicitação pendente ou autorização ativa para este usuário.');
  }

  return {
    ...state,
    solicitacoesAcessoSensivel: requests.map((entry) =>
      entry.userId === targetUserId
        ? {
            ...entry,
            status: approved ? 'APROVADO' : 'NEGADO',
            decididoEm: new Date().toISOString(),
            decididoPor: currentActor.id,
          }
        : entry
    ),
  };
}

export interface SaudeFinanceira {
  nota: 'A+' | 'A' | 'B' | 'C' | 'D' | '—';
  descricao: string;
  positivo: boolean;
}

/**
 * Calcula a variação percentual entre período atual e anterior.
 */
function calcularVariacaoPercentual(atual: number, anterior: number): number {
  if (anterior === 0) return 0;
  return Math.round(((atual - anterior) / Math.abs(anterior)) * 1000) / 10;
}

/**
 * Calcula métricas do painel financeiro (RF08) com base nos lançamentos reais.
 */
export function calcularMetricas(
  lancamentos: Lancamento[],
  contas: ContaFinanceira[],
  lancamentosAnteriores: Lancamento[] = []
): MetricasFinanceiras {
  const receitaTotal = lancamentos
    .filter((l) => l.tipo === 'RECEITA')
    .reduce((acc, l) => acc + l.valor, 0);

  const despesaTotal = lancamentos
    .filter((l) => l.tipo === 'DESPESA')
    .reduce((acc, l) => acc + l.valor, 0);

  const lucroLiquido = receitaTotal - despesaTotal;
  const margemLucro = receitaTotal > 0 ? (lucroLiquido / receitaTotal) * 100 : 0;

  // Saldo consolidado das contas financeiras ativas
  const saldoInicialContas = contas
    .filter((c) => c.ativa)
    .reduce((acc, c) => acc + c.saldoInicial, 0);

  const saldoConsolidado = saldoInicialContas + lucroLiquido;
  const runwayMeses =
    saldoConsolidado > 0 && despesaTotal > 0
      ? Math.round((saldoConsolidado / despesaTotal) * 10) / 10
      : 0;

  const receitaAnterior = lancamentosAnteriores
    .filter((l) => l.tipo === 'RECEITA')
    .reduce((acc, l) => acc + l.valor, 0);
  const despesaAnterior = lancamentosAnteriores
    .filter((l) => l.tipo === 'DESPESA')
    .reduce((acc, l) => acc + l.valor, 0);
  const lucroAnterior = receitaAnterior - despesaAnterior;

  return {
    receitaTotal,
    despesaTotal,
    lucroLiquido,
    margemLucro: Math.round(margemLucro * 10) / 10,
    saldoConsolidado,
    runwayMeses,
    variacaoReceitaPercentual: calcularVariacaoPercentual(receitaTotal, receitaAnterior),
    variacaoDespesaPercentual: calcularVariacaoPercentual(despesaTotal, despesaAnterior),
    variacaoLucroPercentual: calcularVariacaoPercentual(lucroLiquido, lucroAnterior),
  };
}

/**
 * Calcula a nota real de Saúde Financeira com base em margem, lucro, saldo e runway.
 */
export function calcularSaudeFinanceira(
  metricas: MetricasFinanceiras,
  totalLancamentos: number
): SaudeFinanceira {
  if (totalLancamentos === 0 && metricas.saldoConsolidado === 0) {
    return {
      nota: '—',
      descricao: 'Sem dados',
      positivo: true,
    };
  }

  let pontos = 0;
  if (metricas.margemLucro >= 30) pontos += 40;
  else if (metricas.margemLucro >= 15) pontos += 30;
  else if (metricas.margemLucro >= 0) pontos += 15;

  if (metricas.saldoConsolidado > 0) pontos += 25;
  if (metricas.lucroLiquido > 0) pontos += 15;

  if (metricas.runwayMeses >= 6 || (metricas.despesaTotal === 0 && metricas.saldoConsolidado > 0)) {
    pontos += 20;
  } else if (metricas.runwayMeses >= 3) {
    pontos += 12;
  } else if (metricas.runwayMeses >= 1) {
    pontos += 5;
  }

  if (pontos >= 85) return { nota: 'A+', descricao: 'Excelente', positivo: true };
  if (pontos >= 70) return { nota: 'A', descricao: 'Saudável', positivo: true };
  if (pontos >= 55) return { nota: 'B', descricao: 'Estável', positivo: true };
  if (pontos >= 35) return { nota: 'C', descricao: 'Atenção', positivo: false };
  return { nota: 'D', descricao: 'Crítica', positivo: false };
}
