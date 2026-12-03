import { beforeEach, describe, expect, it } from 'vitest';
import {
  authenticateAccount,
  AUTH_SESSION_TIMEOUT_MS,
  createEmployeeAccount,
  deleteEmployeeAccount,
  listCompanyUsers,
  loadAppState,
  loadAuthSession,
  registerAccount,
  requestSensitiveDataAccess,
  decideSensitiveDataAccess,
  saveAppState,
  saveAuthSession,
  updateEmployeeAccount,
} from '../services/storage';

const storedValues = new Map<string, string>();

beforeEach(() => {
  storedValues.clear();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => storedValues.get(key) ?? null,
      setItem: (key: string, value: string) => storedValues.set(key, value),
      removeItem: (key: string) => storedValues.delete(key),
    },
  });
});

describe('Autenticação e isolamento das contas', () => {
  it('aceita somente as credenciais de demonstração corretas', async () => {
    expect((await authenticateAccount('filipe@gmail.com', '123456'))?.id).toBe('usr_001');
    expect(await authenticateAccount('filipe@gmail.com', 'senha-errada')).toBeNull();
  });

  it('mantém os dados de demonstração fora das contas cadastradas', async () => {
    const account = await registerAccount({
      nome: 'Nova Pessoa',
      email: 'nova@example.com',
      senha: 'senha123',
      nomeEmpresa: 'Nova Empresa',
      cnpj: '00.000.000/0001-00',
      regimeTributario: 'MEI',
    });

    const newAccountState = loadAppState(account.id, account);
    const demoState = loadAppState('usr_001');

    expect(newAccountState.lancamentos).toHaveLength(0);
    expect(newAccountState.contas).toHaveLength(0);
    expect(newAccountState.usuario.email).toBe('nova@example.com');
    expect(demoState.lancamentos.length).toBeGreaterThan(0);
  });

  it('impede o cadastro de um e-mail já existente', async () => {
    await expect(registerAccount({
      nome: 'Outra Pessoa',
      email: 'FILIPE@GMAIL.COM',
      senha: 'senha123',
      nomeEmpresa: 'Outra Empresa',
      cnpj: '00.000.000/0001-01',
      regimeTributario: 'MEI',
    })).rejects.toThrow('Este e-mail já possui uma conta');
  });

  it('salva hashes PBKDF2 em vez de senhas em texto puro', async () => {
    const account = await registerAccount({
      nome: 'Pessoa Segura',
      email: 'segura@example.com',
      senha: 'senha-forte-123',
      nomeEmpresa: 'Empresa Segura',
      cnpj: '00.000.000/0001-02',
      regimeTributario: 'MEI',
    });
    const savedAccounts = JSON.parse(storedValues.get('finance_tangivel_v1_accounts') || '[]');
    const savedAccount = savedAccounts.find((entry: { id: string }) => entry.id === account.id);

    expect(savedAccount.senha).toBeUndefined();
    expect(savedAccount.senhaSalt).toMatch(/^[a-f0-9]{32}$/);
    expect(savedAccount.senhaHash).toMatch(/^[a-f0-9]{64}$/);
    expect(await authenticateAccount('segura@example.com', 'senha-forte-123')).not.toBeNull();
    expect(await authenticateAccount('segura@example.com', 'senha-incorreta')).toBeNull();
  });

  it('migra uma conta legada em texto puro para hash no primeiro login correto', async () => {
    storedValues.set('finance_tangivel_v1_accounts', JSON.stringify([{
      id: 'usr_legado',
      empresaId: 'emp_legada',
      nome: 'Conta Legada',
      email: 'legado@example.com',
      senha: 'senha-antiga',
      papel: 'ADMIN',
      nomeEmpresa: 'Empresa Legada',
      cnpj: '00.000.000/0001-03',
      regimeTributario: 'MEI',
    }]));

    expect(await authenticateAccount('legado@example.com', 'senha-antiga')).not.toBeNull();
    const migratedAccount = JSON.parse(storedValues.get('finance_tangivel_v1_accounts') || '[]')[0];
    expect(migratedAccount.senha).toBeUndefined();
    expect(migratedAccount.senhaHash).toMatch(/^[a-f0-9]{64}$/);
    expect(migratedAccount.senhaSalt).toMatch(/^[a-f0-9]{32}$/);
  });

  it('expira sessões após 15 minutos sem atividade', () => {
    const startedAt = 1_000_000;
    saveAuthSession('usr_001', startedAt);

    expect(loadAuthSession(startedAt + AUTH_SESSION_TIMEOUT_MS - 1)).toBe('usr_001');
    expect(loadAuthSession(startedAt + AUTH_SESSION_TIMEOUT_MS)).toBeNull();
  });

  it('migra uma sessão existente sem desconectar o usuário', () => {
    storedValues.set('finance_tangivel_v1_session', 'usr_001');

    expect(loadAuthSession()).toBe('usr_001');
    expect(JSON.parse(storedValues.get('finance_tangivel_v1_session') || '{}')).toMatchObject({
      userId: 'usr_001',
      lastActivityAt: expect.any(Number),
    });
  });

  it('exige decisão de um administrador da mesma empresa para conceder acesso sensível', async () => {
    const admin = await registerAccount({
      nome: 'Administradora',
      email: 'admin@segura.com',
      senha: 'senha-forte-123',
      nomeEmpresa: 'Empresa Segura',
      cnpj: '00.000.000/0001-05',
      regimeTributario: 'MEI',
    });
    const employee = await createEmployeeAccount(admin, {
      nome: 'Pessoa Financeira',
      email: 'financeiro@segura.com',
      senha: 'senha-forte-456',
      papel: 'FINANCEIRO',
    });
    const employeeAccount = (await authenticateAccount(employee.email, 'senha-forte-456'))!;
    const companyState = loadAppState(admin.id, admin);
    const request = requestSensitiveDataAccess(companyState, employeeAccount);

    expect(request.solicitacoesAcessoSensivel[0].status).toBe('PENDENTE');
    expect(requestSensitiveDataAccess(request, employeeAccount)).toBe(request);
    expect(() => decideSensitiveDataAccess(request, employeeAccount, employee.id, true)).toThrow('Acesso negado');

    const approved = decideSensitiveDataAccess(request, admin, employee.id, true);
    expect(approved.solicitacoesAcessoSensivel[0].status).toBe('APROVADO');

    const revoked = decideSensitiveDataAccess(approved, admin, employee.id, false);
    expect(revoked.solicitacoesAcessoSensivel[0].status).toBe('NEGADO');
    expect(requestSensitiveDataAccess(revoked, employeeAccount).solicitacoesAcessoSensivel[0].status)
      .toBe('PENDENTE');
  });

  it('exige senha com pelo menos oito caracteres para novas contas', async () => {
    await expect(registerAccount({
      nome: 'Senha Curta',
      email: 'curta@example.com',
      senha: '1234567',
      nomeEmpresa: 'Empresa',
      cnpj: '00.000.000/0001-04',
      regimeTributario: 'MEI',
    })).rejects.toThrow('pelo menos 8 caracteres');
  });

  it('cria a conta inicial como ADMIN e permite CRUD completo de funcionários somente para ADMIN', async () => {
    const admin = await registerAccount({
      nome: 'Dona Ana',
      email: 'ana@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa Ana Ltda',
      cnpj: '11.111.111/0001-11',
      regimeTributario: 'SIMPLES_NACIONAL',
    });

    expect(admin.papel).toBe('ADMIN');

    const financeiroSummary = await createEmployeeAccount(admin, {
      nome: 'Carlos Financeiro',
      email: 'carlos@empresa.com',
      senha: 'password123',
      papel: 'FINANCEIRO',
    });

    const leitorSummary = await createEmployeeAccount(admin, {
      nome: 'Beatriz Leitora',
      email: 'beatriz@empresa.com',
      senha: 'password123',
      papel: 'LEITOR',
    });

    const list = listCompanyUsers(admin.empresaId, admin.papel);
    expect(list).toHaveLength(3);
    expect(list.map((u) => u.papel)).toEqual(['ADMIN', 'FINANCEIRO', 'LEITOR']);

    // Atualiza papel de LEITOR para FINANCEIRO pelo ADMIN
    const updated = await updateEmployeeAccount(admin, leitorSummary.id, {
      nome: 'Beatriz Promovida',
      papel: 'FINANCEIRO',
      senha: 'senha-nova-456',
    });
    expect(updated.nome).toBe('Beatriz Promovida');
    expect(updated.papel).toBe('FINANCEIRO');
    expect(await authenticateAccount('beatriz@empresa.com', 'password123')).toBeNull();
    expect(await authenticateAccount('beatriz@empresa.com', 'senha-nova-456')).not.toBeNull();

    // Exclui funcionário pelo ADMIN
    deleteEmployeeAccount(admin, financeiroSummary.id);
    expect(listCompanyUsers(admin.empresaId, admin.papel)).toHaveLength(2);
  });

  it('compartilha os dados financeiros entre usuários da mesma empresa mantendo o papel individual', async () => {
    const admin = await registerAccount({
      nome: 'Dona Ana',
      email: 'ana@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa Ana Ltda',
      cnpj: '11.111.111/0001-11',
      regimeTributario: 'SIMPLES_NACIONAL',
    });

    await createEmployeeAccount(admin, {
      nome: 'Carlos Financeiro',
      email: 'carlos@empresa.com',
      senha: 'password123',
      papel: 'FINANCEIRO',
    });

    const adminState = loadAppState(admin.id, admin);
    adminState.contas.push({
      id: 'cta_teste',
      empresaId: admin.empresaId,
      nome: 'Conta Principal',
      tipo: 'BANCO',
      saldoInicial: 5000,
      ativa: true,
    });
    saveAppState(adminState, admin.id);

    const employeeAccount = await authenticateAccount('carlos@empresa.com', 'password123');
    expect(employeeAccount).not.toBeNull();

    const employeeState = loadAppState(employeeAccount!.id, employeeAccount!);
    expect(employeeState.empresa.id).toBe(admin.empresaId);
    expect(employeeState.contas).toHaveLength(1);
    expect(employeeState.contas[0].nome).toBe('Conta Principal');
    expect(employeeState.usuario.papel).toBe('FINANCEIRO');
    expect(employeeState.usuario.email).toBe('carlos@empresa.com');
  });

  it('salva e restaura as novas preferências pessoais de acessibilidade', async () => {
    const account = await registerAccount({
      nome: 'Pessoa Acessível',
      email: 'acessibilidade@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa Acessível',
      cnpj: '44.444.444/0001-44',
      regimeTributario: 'MEI',
    });
    const state = loadAppState(account.id, account);

    state.usuario.fonteLegivel = true;
    state.usuario.espacamentoTexto = true;
    state.usuario.sublinharLinks = true;
    state.usuario.destacarFoco = true;
    state.usuario.alvosAmpliados = true;
    saveAppState(state, account.id);

    const restored = loadAppState(account.id, account);
    expect(restored.usuario).toMatchObject({
      fonteLegivel: true,
      espacamentoTexto: true,
      sublinharLinks: true,
      destacarFoco: true,
      alvosAmpliados: true,
    });
  });

  it('bloqueia listagem, criação, edição e exclusão de contas por não administradores e entre empresas', async () => {
    const adminA = await registerAccount({
      nome: 'Admin A',
      email: 'admina@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa A',
      cnpj: '22.222.222/0001-22',
      regimeTributario: 'MEI',
    });

    const adminB = await registerAccount({
      nome: 'Admin B',
      email: 'adminb@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa B',
      cnpj: '33.333.333/0001-33',
      regimeTributario: 'MEI',
    });

    const financeiroSummary = await createEmployeeAccount(adminA, {
      nome: 'Func Fin',
      email: 'fin@empresa.com',
      senha: 'password123',
      papel: 'FINANCEIRO',
    });

    const leitorSummary = await createEmployeeAccount(adminA, {
      nome: 'Func Leitor',
      email: 'leitor@empresa.com',
      senha: 'password123',
      papel: 'LEITOR',
    });

    const financeiroAccount = (await authenticateAccount('fin@empresa.com', 'password123'))!;
    const leitorAccount = (await authenticateAccount('leitor@empresa.com', 'password123'))!;

    expect(() => listCompanyUsers(adminA.empresaId, 'FINANCEIRO')).toThrow('Acesso negado');
    expect(() => listCompanyUsers(adminA.empresaId, 'LEITOR')).toThrow('Acesso negado');

    await expect(
      createEmployeeAccount(financeiroAccount, {
        nome: 'Tentativa',
        email: 'tentativa@empresa.com',
        senha: 'password123',
        papel: 'ADMIN',
      })
    ).rejects.toThrow('Acesso negado');

    await expect(
      updateEmployeeAccount(leitorAccount, leitorSummary.id, { papel: 'ADMIN' })
    ).rejects.toThrow('Acesso negado');

    expect(() =>
      deleteEmployeeAccount(financeiroAccount, leitorSummary.id)
    ).toThrow('Acesso negado');

    // Admin B não pode alterar ou excluir funcionário da Empresa A
    await expect(
      updateEmployeeAccount(adminB, financeiroSummary.id, { papel: 'LEITOR' })
    ).rejects.toThrow('própria empresa');

    expect(() =>
      deleteEmployeeAccount(adminB, financeiroSummary.id)
    ).toThrow('própria empresa');

    // Admin A não pode rebaixar ou excluir a si mesmo
    await expect(
      updateEmployeeAccount(adminA, adminA.id, { papel: 'LEITOR' })
    ).rejects.toThrow('próprio perfil de administrador');

    expect(() =>
      deleteEmployeeAccount(adminA, adminA.id)
    ).toThrow('própria conta');
  });
});
