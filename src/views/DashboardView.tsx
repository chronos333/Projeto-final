import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatEquivalence } from '../services/equivalenceEngine';
import { calcularMetricas, calcularSaudeFinanceira } from '../services/storage';
import { AccessibleChartTable, ChartDataPoint } from '../components/common/AccessibleChartTable';
import { HelpTip } from '../components/common/HelpTip';
import { NovoLancamentoModal } from '../components/modals/NovoLancamentoModal';

type PeriodoModo = 'mes' | 'trimestre' | 'ano';

const MESES_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

const MESES_COMPLETOS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const d = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const idx = Number(monthStr) - 1;
  return `${MESES_COMPLETOS_PT[idx] || monthStr} de ${yearStr}`;
}

function formatShortMonth(monthKey: string): string {
  const [, monthStr] = monthKey.split('-');
  const idx = Number(monthStr) - 1;
  return MESES_PT[idx] || monthStr;
}

function formatCompactCurrency(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1000) {
    const k = abs / 1000;
    return `${sign}${k.toFixed(1).replace('.', ',')}k`;
  }
  return `${sign}${Math.round(abs)}`;
}

export const DashboardView: React.FC = () => {
  const {
    state,
    activeExpenseItem,
    activeProfitItem,
    setCurrentView,
    canEditFinancial,
    setMetaLucroUnidades,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [periodoModo, setPeriodoModo] = useState<PeriodoModo>('mes');
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [metaInput, setMetaInput] = useState(String(state.metaLucroUnidades));

  // Meses disponíveis ordenados do mais recente ao mais antigo
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    set.add(currentKey);
    state.lancamentos.forEach((l) => {
      if (l.data && l.data.length >= 7) {
        set.add(getMonthKey(l.data));
      }
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [state.lancamentos]);

  const defaultMonth = useMemo(() => {
    const latestWithData = state.lancamentos
      .map((l) => getMonthKey(l.data))
      .sort((a, b) => b.localeCompare(a))[0];
    return latestWithData || availableMonths[0];
  }, [state.lancamentos, availableMonths]);

  const [mesSelecionado, setMesSelecionado] = useState<string>(defaultMonth);
  const mesAtivo = availableMonths.includes(mesSelecionado) ? mesSelecionado : defaultMonth;
  const anoAtivo = mesAtivo.slice(0, 4);

  // Filtra lançamentos do período atual e do período anterior equivalente
  const { lancamentosPeriodo, lancamentosPeriodoAnterior, periodoDescricao } = useMemo(() => {
    if (periodoModo === 'mes') {
      const prevMonth = shiftMonthKey(mesAtivo, -1);
      return {
        lancamentosPeriodo: state.lancamentos.filter((l) => getMonthKey(l.data) === mesAtivo),
        lancamentosPeriodoAnterior: state.lancamentos.filter((l) => getMonthKey(l.data) === prevMonth),
        periodoDescricao: formatMonthLabel(mesAtivo),
      };
    }

    if (periodoModo === 'trimestre') {
      const currMonths = new Set([
        mesAtivo,
        shiftMonthKey(mesAtivo, -1),
        shiftMonthKey(mesAtivo, -2),
      ]);
      const prevMonths = new Set([
        shiftMonthKey(mesAtivo, -3),
        shiftMonthKey(mesAtivo, -4),
        shiftMonthKey(mesAtivo, -5),
      ]);
      return {
        lancamentosPeriodo: state.lancamentos.filter((l) => currMonths.has(getMonthKey(l.data))),
        lancamentosPeriodoAnterior: state.lancamentos.filter((l) => prevMonths.has(getMonthKey(l.data))),
        periodoDescricao: `Trimestre até ${formatShortMonth(mesAtivo)}/${anoAtivo}`,
      };
    }

    const prevYear = String(Number(anoAtivo) - 1);
    return {
      lancamentosPeriodo: state.lancamentos.filter((l) => l.data.startsWith(anoAtivo)),
      lancamentosPeriodoAnterior: state.lancamentos.filter((l) => l.data.startsWith(prevYear)),
      periodoDescricao: `Ano ${anoAtivo}`,
    };
  }, [state.lancamentos, periodoModo, mesAtivo, anoAtivo]);

  // Métricas reais do período
  const periodMetricas = useMemo(
    () => calcularMetricas(lancamentosPeriodo, state.contas, lancamentosPeriodoAnterior),
    [lancamentosPeriodo, state.contas, lancamentosPeriodoAnterior]
  );

  // Saúde financeira real calculada
  const saude = useMemo(
    () => calcularSaudeFinanceira(periodMetricas, lancamentosPeriodo.length),
    [periodMetricas, lancamentosPeriodo.length]
  );

  const hasPreviousData = lancamentosPeriodoAnterior.length > 0;

  // Dados reais do gráfico (6 últimos meses até o mês selecionado)
  const chartData: ChartDataPoint[] = useMemo(() => {
    const months = [-5, -4, -3, -2, -1, 0].map((offset) => shiftMonthKey(mesAtivo, offset));
    return months.map((mKey, index) => {
      const doMes = state.lancamentos.filter((l) => getMonthKey(l.data) === mKey);
      const receita = doMes.filter((l) => l.tipo === 'RECEITA').reduce((s, l) => s + l.valor, 0);
      const despesa = doMes.filter((l) => l.tipo === 'DESPESA').reduce((s, l) => s + l.valor, 0);
      const lucro = receita - despesa;
      const refPrice = activeProfitItem?.precoReferencia || 11200;
      return {
        mes: `${formatShortMonth(mKey)}/${mKey.slice(2, 4)}`,
        receita,
        despesa,
        lucro,
        equivalenciaTexto: refPrice > 0 ? `${(lucro / refPrice).toFixed(1)} un` : '0,0 un',
        isCurrent: index === months.length - 1,
      };
    });
  }, [state.lancamentos, mesAtivo, activeProfitItem]);

  // Saldo real por conta ativa (top 3 para o card de Saldo Consolidado)
  const contasComSaldo = useMemo(() => {
    return state.contas
      .filter((c) => c.ativa)
      .map((conta) => {
        const movs = state.lancamentos.filter((l) => l.contaId === conta.id);
        const rec = movs.filter((l) => l.tipo === 'RECEITA').reduce((s, l) => s + l.valor, 0);
        const desp = movs.filter((l) => l.tipo === 'DESPESA').reduce((s, l) => s + l.valor, 0);
        return {
          ...conta,
          saldoReal: conta.saldoInicial + rec - desp,
        };
      })
      .slice(0, 3);
  }, [state.contas, state.lancamentos]);

  // Top 3 categorias de despesa reais no período (para o card Diagnóstico IA Finance)
  const topCategoriasDespesa = useMemo(() => {
    const catNameMap = new Map(state.categorias.map((c) => [c.id, c.nome]));
    const totals = new Map<string, number>();
    lancamentosPeriodo
      .filter((l) => l.tipo === 'DESPESA')
      .forEach((l) => {
        const nome = catNameMap.get(l.categoriaId) || 'Outras despesas';
        totals.set(nome, (totals.get(nome) || 0) + l.valor);
      });
    return Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [lancamentosPeriodo, state.categorias]);

  // Cálculo seguro de meta tangível (sem divisão por zero / NaN)
  const precoAtivoLucro = activeProfitItem?.precoReferencia || 11200;
  const unidadesAtingidas = precoAtivoLucro > 0 ? periodMetricas.lucroLiquido / precoAtivoLucro : 0;
  const percentualMeta =
    state.metaLucroUnidades > 0
      ? Math.max(0, Math.min(100, Math.round((unidadesAtingidas / state.metaLucroUnidades) * 1000) / 10))
      : 0;

  const ultimosLancamentos = lancamentosPeriodo.slice(0, 5);
  const catMap = new Map(state.categorias.map((c) => [c.id, c.nome]));
  const contaMap = new Map(state.contas.map((c) => [c.id, c.nome]));
  const ultimoRelatorio = state.relatorios[0] || null;

  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(metaInput);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      setMetaLucroUnidades(Math.round(parsed));
    }
    setIsEditingMeta(false);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      <div className="flex items-center gap-2 mb-4">
        <h1 className="font-headline text-2xl font-bold text-on-surface tracking-tight">
          Painel Geral
        </h1>
        <HelpTip
          label="Painel Geral"
          text="Aqui você acompanha receitas, despesas, saldo e lucro da empresa. Use os filtros de período para comparar mês, trimestre ou ano; os cartões e gráficos são atualizados automaticamente."
        />
      </div>
      {/* Top Bar: Filtro de Período Funcional & Saúde Financeira Real */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-wrap">
          {/* Seletor de Período */}
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shadow-sm border border-surface-container-high/40 flex-wrap">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container-high text-primary text-sm font-semibold">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                calendar_today
              </span>
              <label htmlFor="dashboard-month-select" className="sr-only">
                Selecionar mês de referência
              </label>
              <select
                id="dashboard-month-select"
                value={mesAtivo}
                onChange={(e) => setMesSelecionado(e.target.value)}
                className="bg-transparent text-primary text-sm font-semibold focus:outline-none cursor-pointer"
              >
                {availableMonths.map((mKey) => (
                  <option key={mKey} value={mKey} className="bg-surface-container text-on-surface">
                    {formatMonthLabel(mKey)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center" role="group" aria-label="Intervalo de visualização">
              <button
                type="button"
                onClick={() => setPeriodoModo('mes')}
                aria-pressed={periodoModo === 'mes'}
                className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  periodoModo === 'mes'
                    ? 'bg-surface-container-high text-primary font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Mês
              </button>
              <button
                type="button"
                onClick={() => setPeriodoModo('trimestre')}
                aria-pressed={periodoModo === 'trimestre'}
                className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  periodoModo === 'trimestre'
                    ? 'bg-surface-container-high text-primary font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Trimestre
              </button>
              <button
                type="button"
                onClick={() => setPeriodoModo('ano')}
                aria-pressed={periodoModo === 'ano'}
                className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  periodoModo === 'ano'
                    ? 'bg-surface-container-high text-primary font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Ano {anoAtivo}
              </button>
            </div>
          </div>

          {/* Quick Status Pill (Calculado dinamicamente) */}
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-low text-on-surface-variant border border-surface-container-high/40">
            <span
              className={`w-2 h-2 rounded-full ${saude.positivo ? 'bg-primary' : 'bg-error'}`}
              aria-hidden="true"
            ></span>
            <span className="text-xs text-on-surface">
              {state.empresa.nome.split(' ')[0]}:{' '}
              <strong className={`font-semibold ${saude.positivo ? 'text-primary' : 'text-error'}`}>
                Saúde Financeira {saude.nota} ({saude.descricao})
              </strong>
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant ml-1 font-bold">
              {lancamentosPeriodo.length} LANÇ.
            </span>
          </div>
        </div>

        {/* Quick Action: Registrar Lançamento (RNF05) */}
        {canEditFinancial && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container text-sm font-bold shadow-md hover:bg-primary transition-all active:scale-98 focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_circle
              </span>
              <span>Novo Lançamento</span>
              <span className="text-on-primary-container/80 font-normal text-xs hidden xl:inline">
                (3 passos rápidos)
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Grid de 4 Cards de KPI com Equivalências Tangíveis (RF08, RF12) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {/* KPI 1: Receita Total */}
        <div className="bg-surface-container-low rounded-xl p-4 shadow-sm border border-surface-container-high/60 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Receita Bruta ({periodoDescricao})
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-primary bg-primary/10 px-2 py-0.5 rounded font-bold">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                trending_up
              </span>
              {hasPreviousData
                ? `${periodMetricas.variacaoReceitaPercentual >= 0 ? '+' : ''}${periodMetricas.variacaoReceitaPercentual}%`
                : '—'}
            </span>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-on-surface tracking-tight mb-2">
              {formatCurrency(periodMetricas.receitaTotal)}
            </div>
            <div className="bg-surface-container rounded-lg p-2 flex items-center justify-between gap-2 border border-surface-container-high/40">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-tertiary text-[16px]" aria-hidden="true">
                  devices
                </span>
                <span className="text-xs text-on-surface-variant">Equivalência:</span>
              </div>
              <span className="font-mono text-xs font-semibold text-tertiary">
                {formatEquivalence(periodMetricas.receitaTotal, activeExpenseItem)}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-1 text-right">
            <span className="text-[11px] text-on-surface-variant">
              ou ≈ {Math.round(periodMetricas.receitaTotal / 1412)} Salários Mínimos
            </span>
          </div>
        </div>

        {/* KPI 2: Despesas Operacionais */}
        <div className="bg-surface-container-low rounded-xl p-4 shadow-sm border border-surface-container-high/60 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Despesas Operacionais
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded font-bold ${
                periodMetricas.variacaoDespesaPercentual <= 0
                  ? 'text-primary bg-primary/10'
                  : 'text-error bg-error/10'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                {periodMetricas.variacaoDespesaPercentual <= 0 ? 'arrow_downward' : 'arrow_upward'}
              </span>
              {hasPreviousData
                ? `${periodMetricas.variacaoDespesaPercentual >= 0 ? '+' : ''}${periodMetricas.variacaoDespesaPercentual}%`
                : '—'}
            </span>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-on-surface tracking-tight mb-2">
              {formatCurrency(periodMetricas.despesaTotal)}
            </div>
            <div className="bg-surface-container rounded-lg p-2 flex items-center justify-between gap-2 border border-surface-container-high/40">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-tertiary text-[16px]" aria-hidden="true">
                  devices
                </span>
                <span className="text-xs text-on-surface-variant">Equivalência:</span>
              </div>
              <span className="font-mono text-xs font-semibold text-tertiary">
                {formatEquivalence(periodMetricas.despesaTotal, activeExpenseItem)}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-1 text-right">
            <span className="text-[11px] text-on-surface-variant">
              ou ≈ {Math.round(periodMetricas.despesaTotal / 850)} Cestas Básicas Corp.
            </span>
          </div>
        </div>

        {/* KPI 3: Lucro Líquido Real */}
        <div className="bg-surface-container-low rounded-xl p-4 shadow-sm border border-surface-container-high/60 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
              Lucro Líquido Real
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-primary bg-primary/10 px-2 py-0.5 rounded font-bold">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                verified
              </span>
              {periodMetricas.margemLucro}% margem
            </span>
          </div>
          <div>
            <div
              className={`font-mono text-2xl font-bold tracking-tight mb-2 ${
                periodMetricas.lucroLiquido >= 0 ? 'text-primary' : 'text-error'
              }`}
            >
              {formatCurrency(periodMetricas.lucroLiquido)}
            </div>
            <div className="bg-surface-container rounded-lg p-2 flex items-center justify-between gap-2 border border-surface-container-high/40">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-tertiary text-[16px]" aria-hidden="true">
                  laptop_mac
                </span>
                <span className="text-xs text-on-surface-variant">Equivalência:</span>
              </div>
              <span className="font-mono text-xs font-semibold text-tertiary">
                {formatEquivalence(periodMetricas.lucroLiquido, activeProfitItem)}
              </span>
            </div>
          </div>
          <div className="mt-2 pt-1 text-right">
            <span className="text-[11px] text-primary font-medium">
              {hasPreviousData
                ? `${periodMetricas.variacaoLucroPercentual >= 0 ? '+' : ''}${periodMetricas.variacaoLucroPercentual}% vs. período anterior`
                : 'Sem base anterior para comparar'}
            </span>
          </div>
        </div>

        {/* KPI 4: Saldo Consolidado (com contas reais da empresa) */}
        <div className="bg-surface-container-low rounded-xl p-4 shadow-sm border border-surface-container-high/60 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Saldo Consolidado
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded font-bold">
              {state.contas.filter((c) => c.ativa).length} CONTAS
            </span>
          </div>
          <div>
            <div className="font-mono text-2xl font-bold text-on-surface tracking-tight mb-2">
              {formatCurrency(periodMetricas.saldoConsolidado)}
            </div>
            {contasComSaldo.length > 0 ? (
              <div
                className={`grid gap-1 bg-surface-container rounded-lg p-1.5 text-center text-xs border border-surface-container-high/40 ${
                  contasComSaldo.length === 1
                    ? 'grid-cols-1'
                    : contasComSaldo.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-3'
                }`}
              >
                {contasComSaldo.map((conta, idx) => (
                  <div
                    key={conta.id}
                    className={idx === 1 && contasComSaldo.length === 3 ? 'border-x border-surface-container-high px-1' : 'px-1'}
                  >
                    <div className="text-on-surface-variant text-[10px] truncate" title={conta.nome}>
                      {conta.nome.split(' ')[0]}
                    </div>
                    <div className="font-mono text-xs font-semibold text-on-surface">
                      {formatCompactCurrency(conta.saldoReal)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentView('contas-e-categorias')}
                className="w-full bg-surface-container rounded-lg p-2 text-center text-xs text-primary hover:underline border border-surface-container-high/40 cursor-pointer"
              >
                Nenhuma conta ativa • Cadastrar conta
              </button>
            )}
          </div>
          <div className="mt-2 pt-1 text-right">
            <span className="text-[11px] text-on-surface-variant">
              {periodMetricas.despesaTotal > 0
                ? `Capacidade: ${periodMetricas.runwayMeses} meses de Runway`
                : 'Runway calculado após registrar despesas'}
            </span>
          </div>
        </div>
      </div>

      {/* Highlight Banner: Equivalências em Foco (Metodologia Tangível RF10/RF12) */}
      <div className="relative bg-surface-container-low rounded-2xl p-6 mb-6 shadow-sm border border-surface-container-high/60 overflow-hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0 shadow-md">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
                scale
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-headline text-lg font-bold text-on-surface">
                  Equivalências Tangíveis em Foco
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-tertiary/10 text-tertiary rounded font-bold">
                  SISTEMA ATIVO
                </span>
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Seus números traduzidos em valor palpável. Despesas mapeadas no referencial{' '}
                <strong className="text-on-surface font-semibold">
                  {activeExpenseItem?.nome || 'iPhone 16 Pro'} ({formatCurrency(activeExpenseItem?.precoReferencia || 7500)})
                </strong>{' '}
                e Lucro consolidado no ativo{' '}
                <strong className="text-on-surface font-semibold">
                  {activeProfitItem?.nome || 'Notebook Dell XPS'} ({formatCurrency(activeProfitItem?.precoReferencia || 11200)})
                </strong>.
              </p>
            </div>
          </div>

          {/* Goal Progress in Real Tangibles */}
          <div className="flex flex-col bg-surface-container p-4 rounded-xl min-w-[300px] border border-surface-container-high/40 shadow-sm">
            <div className="flex items-center justify-between text-sm mb-1.5 gap-2">
              <span className="text-xs font-medium text-on-surface">Meta de Lucro ({periodoDescricao}):</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary">
                  {state.metaLucroUnidades > 0
                    ? `${state.metaLucroUnidades} ${activeProfitItem?.nome ? activeProfitItem.nome.split(' ')[0] + 's' : 'Unid.'}`
                    : 'Não definida'}
                </span>
                {canEditFinancial && !isEditingMeta && (
                  <button
                    type="button"
                    onClick={() => {
                      setMetaInput(String(state.metaLucroUnidades || 1));
                      setIsEditingMeta(true);
                    }}
                    className="text-[11px] text-primary hover:underline cursor-pointer"
                  >
                    {state.metaLucroUnidades > 0 ? 'Editar' : 'Definir'}
                  </button>
                )}
              </div>
            </div>

            {isEditingMeta ? (
              <form onSubmit={handleSaveMeta} className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min={0}
                  value={metaInput}
                  onChange={(e) => setMetaInput(e.target.value)}
                  aria-label="Quantidade da meta em unidades tangíveis"
                  className="w-24 px-2.5 py-1 rounded-lg bg-surface-container-lowest border border-surface-container-high text-xs font-mono text-on-surface"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold cursor-pointer"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingMeta(false)}
                  className="px-2 py-1 rounded-lg text-xs text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <>
                <div className="w-full bg-surface-container-highest rounded-full h-2.5 overflow-hidden mb-1.5">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentualMeta}%` }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-xs text-on-surface-variant">
                  <span>
                    Atingido: {unidadesAtingidas.toFixed(1)} / {state.metaLucroUnidades} Unid.
                  </span>
                  <span className="text-primary font-bold">
                    {state.metaLucroUnidades > 0 ? `${percentualMeta}% Concluído` : 'Defina uma meta'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grid Analítico: Gráfico & Tabela (RF16) + Diagnóstico IA (RF13) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Fluxo de Caixa e Evolução (8 colunas) */}
        <div className="lg:col-span-8 bg-surface-container-low rounded-2xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col justify-between">
          <AccessibleChartTable
            data={chartData}
            title="Fluxo de Caixa & Evolução Mensal"
            subtitle={`Visão dos últimos 6 meses até ${formatMonthLabel(mesAtivo)}`}
            unitLabel={activeProfitItem?.nome || 'Unidades'}
          />
        </div>

        {/* Diagnóstico IA Finance & Centros de Custo Reais (4 colunas) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm border border-surface-container-high/60 flex flex-col justify-between h-full relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  </div>
                  <span className="font-headline text-sm font-bold text-on-surface">
                    Diagnóstico IA Finance
                  </span>
                </div>
                <span className="font-mono text-[10px] text-secondary bg-secondary/10 px-2 py-0.5 rounded font-bold">
                  {ultimoRelatorio ? 'ATUALIZADO' : 'RESUMO'}
                </span>
              </div>

              {ultimoRelatorio ? (
                <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
                  {ultimoRelatorio.analiseCausal}
                </p>
              ) : lancamentosPeriodo.length > 0 ? (
                <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
                  Em <strong className="text-on-surface">{periodoDescricao}</strong>,{' '}
                  <strong className="text-on-surface">{state.empresa.nome}</strong> registrou{' '}
                  <strong className="text-primary">{formatCurrency(periodMetricas.receitaTotal)}</strong> em receitas e{' '}
                  <strong className="text-error">{formatCurrency(periodMetricas.despesaTotal)}</strong> em despesas.
                </p>
              ) : (
                <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
                  Ainda não há movimentações em <strong className="text-on-surface">{periodoDescricao}</strong>. Registre lançamentos ou gere um relatório comparativo para acompanhar a análise automática.
                </p>
              )}

              {/* Maiores Despesas Reais do Período */}
              <div className="bg-surface-container rounded-xl p-3 flex flex-col gap-2 mb-4 border border-surface-container-high/40">
                <span className="font-mono text-[10px] uppercase font-bold text-on-surface-variant">
                  Principais Despesas do Período
                </span>
                {topCategoriasDespesa.length > 0 ? (
                  topCategoriasDespesa.map(([catNome, valor]) => (
                    <div key={catNome} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-on-surface truncate">{catNome}:</span>
                      <span className="font-mono font-semibold text-on-surface shrink-0">
                        {formatCurrency(valor)} ({formatEquivalence(valor, activeExpenseItem)})
                      </span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-on-surface-variant">
                    Nenhuma despesa registrada neste período.
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('relatorios-ia')}
              className="w-full py-2.5 px-3 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors text-xs font-semibold flex items-center justify-center gap-1.5 border border-surface-container-high cursor-pointer"
            >
              <span>Ver Relatório de Eficiência Completo</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Lançamentos Recentes com Unidades Tangíveis (RF08, RF12) */}
      <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm border border-surface-container-high/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                receipt_long
              </span>
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Últimas Movimentações ({periodoDescricao})
              </h2>
            </div>
            <p className="text-xs text-on-surface-variant">
              Lançamentos recentes do período com tradução automática em equivalências do mundo real
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('lancamentos')}
            className="text-primary hover:underline text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todos os lançamentos</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" aria-label="Tabela de Lançamentos Recentes">
            <thead>
              <tr className="bg-surface-container-high/60 text-on-surface-variant font-mono text-[11px] uppercase">
                <th scope="col" className="py-2.5 px-3">Data</th>
                <th scope="col" className="py-2.5 px-3">Tipo</th>
                <th scope="col" className="py-2.5 px-3">Descrição</th>
                <th scope="col" className="py-2.5 px-3">Categoria</th>
                <th scope="col" className="py-2.5 px-3">Conta</th>
                <th scope="col" className="py-2.5 px-3 text-right">Valor (R$)</th>
                <th scope="col" className="py-2.5 px-3 text-right">Equivalência Tangível</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high text-xs">
              {ultimosLancamentos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-on-surface-variant">
                    Nenhuma movimentação registrada em {periodoDescricao}.
                  </td>
                </tr>
              ) : (
                ultimosLancamentos.map((item) => {
                  const dataBR = item.data.split('-').reverse().join('/');
                  const catNome = catMap.get(item.categoriaId) || 'Geral';
                  const contaNome = contaMap.get(item.contaId) || 'Conta Corrente';
                  const itemRef = item.tipo === 'DESPESA' ? activeExpenseItem : activeProfitItem;
                  const equivTexto = formatEquivalence(item.valor, itemRef);

                  return (
                    <tr key={item.id} className="hover:bg-surface-container/50 transition-colors">
                      <td className="py-3 px-3 font-mono text-on-surface-variant whitespace-nowrap">
                        {dataBR}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                            item.tipo === 'RECEITA'
                              ? 'bg-primary/10 text-primary'
                              : 'bg-error/10 text-error'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                            {item.tipo === 'RECEITA' ? 'arrow_downward' : 'arrow_upward'}
                          </span>
                          {item.tipo === 'RECEITA' ? 'Receita' : 'Despesa'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-on-surface">
                        {item.descricao}
                      </td>
                      <td className="py-3 px-3 text-on-surface-variant whitespace-nowrap">
                        <span className="px-2 py-1 rounded bg-surface-container text-xs">
                          {catNome}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-on-surface-variant whitespace-nowrap">
                        {contaNome}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-bold whitespace-nowrap ${
                          item.tipo === 'RECEITA' ? 'text-primary' : 'text-error'
                        }`}
                      >
                        {item.tipo === 'RECEITA' ? '+' : '-'} {formatCurrency(item.valor)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-tertiary bg-surface-container px-2 py-0.5 rounded font-semibold">
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            devices
                          </span>
                          {equivTexto}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Registro de Novo Lançamento (RF05, RNF05) */}
      <NovoLancamentoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
