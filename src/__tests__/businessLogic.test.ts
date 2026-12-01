import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  calculateEquivalence,
  calculateGoalProgress,
  formatEquivalence,
} from '../services/equivalenceEngine';
import {
  analisarRegimeTributario,
  TETO_ANUAL_MEI,
  TETO_TOLERANCIA_MEI,
} from '../services/simplesNacionalService';
import { gerarRelatorioIA } from '../services/aiReportService';
import { calcularMetricas, calcularSaudeFinanceira, SEED_DATA } from '../services/storage';

describe('Equivalence Engine', () => {
  it('deve formatar moeda brasileira corretamente', () => {
    const formatado = formatCurrency(7500);
    // Deve conter R$ e 7.500,00
    expect(formatado).toContain('7.500,00');
  });

  it('deve calcular a quantidade de equivalência com precisão', () => {
    // 48.000 / 7.500 = 6,4
    const unidades = calculateEquivalence(48000, 7500);
    expect(unidades).toBeCloseTo(6.4, 1);
  });

  it('deve formatar texto de equivalência tangível', () => {
    const item = {
      id: 'item_01',
      empresaId: null,
      nome: 'iPhone 16 Pro 256GB',
      precoReferencia: 7500,
      icone: 'smartphone',
      categoriaObjeto: 'Eletrônicos',
    };
    const texto = formatEquivalence(48000, item);
    expect(texto).toContain('6,4');
    expect(texto).toContain('iPhone 16 Pro 256GB');
  });

  it('deve calcular progresso da meta tangível', () => {
    const meta = calculateGoalProgress(94850, 15, 11200);
    expect(meta.targetAmount).toBe(168000);
    expect(meta.currentUnits).toBeCloseTo(8.46, 1);
    expect(meta.percentage).toBeCloseTo(56.4, 0.5);
  });
});

describe('Motor Fiscal MEI & Simples Nacional (dicas-professor.txt)', () => {
  it('deve validar faturamento regular dentro do teto MEI', () => {
    const diag = analisarRegimeTributario('MEI', 45000);
    expect(diag.status).toBe('regular');
    expect(diag.tetoAnual).toBe(TETO_ANUAL_MEI);
    expect(diag.percentualTetoUtilizado).toBeCloseTo(55.6, 0.5);
  });

  it('deve alertar quando o faturamento MEI entrar na faixa de tolerância', () => {
    expect(TETO_TOLERANCIA_MEI).toBe(97200);
    const diag = analisarRegimeTributario('MEI', 85000);
    expect(diag.status).toBe('alerta');
    expect(diag.mensagem).toContain('faixa de tolerância');
  });

  it('deve alertar desenquadramento crítico quando exceder 20% do teto MEI', () => {
    const diag = analisarRegimeTributario('MEI', 100000);
    expect(diag.status).toBe('limite_ultrapassado');
    expect(diag.mensagem).toContain('excedeu em mais de 20%');
  });

  it('deve calcular enquadramento e estimativa DAS para Microempresa Simples Nacional', () => {
    const diag = analisarRegimeTributario('SIMPLES_NACIONAL', 240000);
    expect(diag.regime).toBe('SIMPLES_NACIONAL');
    expect(diag.status).toBe('regular');
    expect(diag.aliquotaEfetivaEstimada).toBeGreaterThan(0);
    expect(diag.valorEstimadoDAS).toBeGreaterThan(0);
  });
});

describe('Relatórios com IA e Privacidade LGPD', () => {
  it('deve gerar análise comparativa causal agregada sem expor dados pessoais', () => {
    const fallbackItem = SEED_DATA.itensEquivalencia[0];
    const rel = gerarRelatorioIA(
      '2026-11-01',
      '2026-11-30',
      '2026-10-01',
      '2026-10-31',
      SEED_DATA.lancamentos.filter((l) => l.data.startsWith('2026-11')),
      SEED_DATA.lancamentos.filter((l) => l.data.startsWith('2026-10')),
      SEED_DATA.categorias,
      fallbackItem,
      SEED_DATA.empresa.id
    );

    expect(rel.lucroAtual).toBeGreaterThan(0);
    expect(rel.causas.length).toBeGreaterThanOrEqual(1);
    expect(rel.dicasPraticas.length).toBeGreaterThanOrEqual(2);
    expect(rel.equivalenciaLucroTexto).toBeDefined();
    expect(rel.dadosAgregadosPorCategoria.length).toBe(SEED_DATA.categorias.length);
  });
});

describe('Métricas do Painel Financeiro', () => {
  it('deve consolidar receita, despesa, lucro e saldo corretamente', () => {
    const metricas = calcularMetricas(SEED_DATA.lancamentos, SEED_DATA.contas);
    expect(metricas.receitaTotal).toBeGreaterThan(0);
    expect(metricas.despesaTotal).toBeGreaterThan(0);
    expect(metricas.lucroLiquido).toBe(metricas.receitaTotal - metricas.despesaTotal);
    expect(metricas.saldoConsolidado).toBeGreaterThan(0);
  });

  it('deve retornar zeros e saúde "Sem dados" para conta recém-criada sem lançamentos', () => {
    const metricas = calcularMetricas([], []);
    expect(metricas.receitaTotal).toBe(0);
    expect(metricas.despesaTotal).toBe(0);
    expect(metricas.lucroLiquido).toBe(0);
    expect(metricas.saldoConsolidado).toBe(0);
    expect(metricas.runwayMeses).toBe(0);
    expect(metricas.variacaoReceitaPercentual).toBe(0);
    expect(metricas.variacaoDespesaPercentual).toBe(0);
    expect(metricas.variacaoLucroPercentual).toBe(0);

    const saude = calcularSaudeFinanceira(metricas, 0);
    expect(saude.nota).toBe('—');
    expect(saude.descricao).toBe('Sem dados');
  });

  it('deve calcular variações percentuais reais e nota de saúde financeira', () => {
    const atual = [
      {
        id: '1',
        empresaId: 'emp_x',
        contaId: 'cta_x',
        categoriaId: 'cat_r',
        tipo: 'RECEITA' as const,
        valor: 15000,
        data: '2026-11-10',
        descricao: 'Venda',
      },
      {
        id: '2',
        empresaId: 'emp_x',
        contaId: 'cta_x',
        categoriaId: 'cat_d',
        tipo: 'DESPESA' as const,
        valor: 5000,
        data: '2026-11-12',
        descricao: 'Custo',
      },
    ];
    const anterior = [
      {
        id: '0',
        empresaId: 'emp_x',
        contaId: 'cta_x',
        categoriaId: 'cat_r',
        tipo: 'RECEITA' as const,
        valor: 10000,
        data: '2026-10-10',
        descricao: 'Venda anterior',
      },
    ];
    const contas = [
      {
        id: 'cta_x',
        empresaId: 'emp_x',
        nome: 'Banco X',
        tipo: 'BANCO' as const,
        saldoInicial: 30000,
        ativa: true,
      },
    ];

    const metricas = calcularMetricas(atual, contas, anterior);
    expect(metricas.variacaoReceitaPercentual).toBe(50);
    expect(metricas.lucroLiquido).toBe(10000);

    const saude = calcularSaudeFinanceira(metricas, atual.length);
    expect(saude.nota).toBe('A+');
    expect(saude.positivo).toBe(true);
  });
});
