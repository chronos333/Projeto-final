import { beforeEach, describe, expect, it } from 'vitest';
import {
  authenticateAccount,
  createEmployeeAccount,
  deleteEmployeeAccount,
  listCompanyUsers,
  loadAppState,
  registerAccount,
  saveAppState,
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
  it('aceita somente as credenciais de demonstração corretas', () => {
    expect(authenticateAccount('filipe@gmail.com', '123456')?.id).toBe('usr_001');
    expect(authenticateAccount('filipe@gmail.com', 'senha-errada')).toBeNull();
  });

  it('mantém os dados de demonstração fora das contas cadastradas', () => {
    const account = registerAccount({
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

  it('impede o cadastro de um e-mail já existente', () => {
    expect(() => registerAccount({
      nome: 'Outra Pessoa',
      email: 'FILIPE@GMAIL.COM',
      senha: 'senha123',
      nomeEmpresa: 'Outra Empresa',
      cnpj: '00.000.000/0001-01',
      regimeTributario: 'MEI',
    })).toThrow('Este e-mail já possui uma conta');
  });

  it('cria a conta inicial como ADMIN e permite CRUD completo de funcionários somente para ADMIN', () => {
    const admin = registerAccount({
      nome: 'Dona Ana',
      email: 'ana@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa Ana Ltda',
      cnpj: '11.111.111/0001-11',
      regimeTributario: 'SIMPLES_NACIONAL',
    });

    expect(admin.papel).toBe('ADMIN');

    const financeiroSummary = createEmployeeAccount(admin, {
      nome: 'Carlos Financeiro',
      email: 'carlos@empresa.com',
      senha: 'password123',
      papel: 'FINANCEIRO',
    });

    const leitorSummary = createEmployeeAccount(admin, {
      nome: 'Beatriz Leitora',
      email: 'beatriz@empresa.com',
      senha: 'password123',
      papel: 'LEITOR',
    });

    const list = listCompanyUsers(admin.empresaId, admin.papel);
    expect(list).toHaveLength(3);
    expect(list.map((u) => u.papel)).toEqual(['ADMIN', 'FINANCEIRO', 'LEITOR']);

    // Atualiza papel de LEITOR para FINANCEIRO pelo ADMIN
    const updated = updateEmployeeAccount(admin, leitorSummary.id, {
      nome: 'Beatriz Promovida',
      papel: 'FINANCEIRO',
    });
    expect(updated.nome).toBe('Beatriz Promovida');
    expect(updated.papel).toBe('FINANCEIRO');

    // Exclui funcionário pelo ADMIN
    deleteEmployeeAccount(admin, financeiroSummary.id);
    expect(listCompanyUsers(admin.empresaId, admin.papel)).toHaveLength(2);
  });

  it('compartilha os dados financeiros entre usuários da mesma empresa mantendo o papel individual', () => {
    const admin = registerAccount({
      nome: 'Dona Ana',
      email: 'ana@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa Ana Ltda',
      cnpj: '11.111.111/0001-11',
      regimeTributario: 'SIMPLES_NACIONAL',
    });

    createEmployeeAccount(admin, {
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

    const employeeAccount = authenticateAccount('carlos@empresa.com', 'password123');
    expect(employeeAccount).not.toBeNull();

    const employeeState = loadAppState(employeeAccount!.id, employeeAccount!);
    expect(employeeState.empresa.id).toBe(admin.empresaId);
    expect(employeeState.contas).toHaveLength(1);
    expect(employeeState.contas[0].nome).toBe('Conta Principal');
    expect(employeeState.usuario.papel).toBe('FINANCEIRO');
    expect(employeeState.usuario.email).toBe('carlos@empresa.com');
  });

  it('salva e restaura as novas preferências pessoais de acessibilidade', () => {
    const account = registerAccount({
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

  it('bloqueia listagem, criação, edição e exclusão de contas por não administradores e entre empresas', () => {
    const adminA = registerAccount({
      nome: 'Admin A',
      email: 'admina@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa A',
      cnpj: '22.222.222/0001-22',
      regimeTributario: 'MEI',
    });

    const adminB = registerAccount({
      nome: 'Admin B',
      email: 'adminb@empresa.com',
      senha: 'password123',
      nomeEmpresa: 'Empresa B',
      cnpj: '33.333.333/0001-33',
      regimeTributario: 'MEI',
    });

    const financeiroSummary = createEmployeeAccount(adminA, {
      nome: 'Func Fin',
      email: 'fin@empresa.com',
      senha: 'password123',
      papel: 'FINANCEIRO',
    });

    const leitorSummary = createEmployeeAccount(adminA, {
      nome: 'Func Leitor',
      email: 'leitor@empresa.com',
      senha: 'password123',
      papel: 'LEITOR',
    });

    const financeiroAccount = authenticateAccount('fin@empresa.com', 'password123')!;
    const leitorAccount = authenticateAccount('leitor@empresa.com', 'password123')!;

    expect(() => listCompanyUsers(adminA.empresaId, 'FINANCEIRO')).toThrow('Acesso negado');
    expect(() => listCompanyUsers(adminA.empresaId, 'LEITOR')).toThrow('Acesso negado');

    expect(() =>
      createEmployeeAccount(financeiroAccount, {
        nome: 'Tentativa',
        email: 'tentativa@empresa.com',
        senha: 'password123',
        papel: 'ADMIN',
      })
    ).toThrow('Acesso negado');

    expect(() =>
      updateEmployeeAccount(leitorAccount, leitorSummary.id, { papel: 'ADMIN' })
    ).toThrow('Acesso negado');

    expect(() =>
      deleteEmployeeAccount(financeiroAccount, leitorSummary.id)
    ).toThrow('Acesso negado');

    // Admin B não pode alterar ou excluir funcionário da Empresa A
    expect(() =>
      updateEmployeeAccount(adminB, financeiroSummary.id, { papel: 'LEITOR' })
    ).toThrow('própria empresa');

    expect(() =>
      deleteEmployeeAccount(adminB, financeiroSummary.id)
    ).toThrow('própria empresa');

    // Admin A não pode rebaixar ou excluir a si mesmo
    expect(() =>
      updateEmployeeAccount(adminA, adminA.id, { papel: 'LEITOR' })
    ).toThrow('próprio perfil de administrador');

    expect(() =>
      deleteEmployeeAccount(adminA, adminA.id)
    ).toThrow('própria conta');
  });
});
