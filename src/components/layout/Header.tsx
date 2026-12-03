import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../services/equivalenceEngine';

export const Header: React.FC = () => {
  const {
    state,
    activeExpenseItem,
    setConfigEquivalencia,
    cycleTamanhoFonte,
    toggleAltoContraste,
    setTema,
  } = useApp();

  const [isUnitPickerOpen, setIsUnitPickerOpen] = useState(false);
  const unitPickerRef = useRef<HTMLDivElement>(null);
  const unitPickerButtonRef = useRef<HTMLButtonElement>(null);

  const isDarkMode = state.usuario.tema === 'ESCURO';
  const isHighContrast = state.usuario.tema === 'ALTO_CONTRASTE';

  useEffect(() => {
    if (!isUnitPickerOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !unitPickerRef.current?.contains(event.target) &&
        !unitPickerButtonRef.current?.contains(event.target)
      ) {
        setIsUnitPickerOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsUnitPickerOpen(false);
        unitPickerButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isUnitPickerOpen]);

  return (
    <header className="fixed top-0 left-72 right-0 h-16 bg-surface-container-lowest z-40 px-6 flex items-center justify-between gap-4 border-b border-outline-variant max-lg:left-0">
      {/* Informações da Empresa & Unidade Ativa */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-3 min-w-0 bg-surface-container-low px-3 py-1.5 rounded-lg border border-surface-container-high/50">
          <span className="material-symbols-outlined text-primary text-[20px] shrink-0" aria-hidden="true">
            domain
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-on-surface truncate">
              {state.empresa.nome}
            </span>
            <span className="font-mono text-xs text-on-surface-variant truncate">
              CNPJ: {state.empresa.cnpj} • {state.empresa.regimeTributario.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Unidade Tangível Ativa (RF12) */}
        {activeExpenseItem && (
          <div className="hidden min-w-0 xl:block relative">
            <button
              ref={unitPickerButtonRef}
              type="button"
              onClick={() => setIsUnitPickerOpen((open) => !open)}
              className="flex max-w-[26rem] min-w-0 items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg hover:bg-surface-container-high transition-colors border border-surface-container-high/50 text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-primary"
              aria-haspopup="dialog"
              aria-expanded={isUnitPickerOpen}
              aria-controls="active-expense-unit-picker"
              aria-label={`Unidade ativa para despesas: ${activeExpenseItem.nome}, ${formatCurrency(activeExpenseItem.precoReferencia)}. Clique para escolher outra`}
            >
              <span className="material-symbols-outlined text-tertiary text-[18px]" aria-hidden="true">
                devices
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs text-on-surface-variant">Unidade Ativa:</span>
              <span className="min-w-0 truncate font-mono text-xs font-semibold text-on-surface">
                {activeExpenseItem.nome} ({formatCurrency(activeExpenseItem.precoReferencia)})
              </span>
              <span className="material-symbols-outlined text-on-surface-variant text-[16px]" aria-hidden="true">
                {isUnitPickerOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {isUnitPickerOpen && (
              <div
                ref={unitPickerRef}
                id="active-expense-unit-picker"
                role="dialog"
                aria-label="Escolher unidade ativa para despesas"
                className="absolute left-0 top-full z-[60] mt-2 w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-xl"
              >
                <h2 className="text-sm font-semibold text-on-surface">
                  Escolha uma unidade para despesas
                </h2>
                <p className="mt-1 mb-3 text-xs text-on-surface-variant">
                  Selecione uma unidade já cadastrada para comparar os valores.
                </p>
                <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto">
                  {state.itensEquivalencia.map((item) => {
                    const isActive = activeExpenseItem.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setConfigEquivalencia(item.id, 'DESPESA');
                          setIsUnitPickerOpen(false);
                        }}
                        aria-pressed={isActive}
                        className={`flex min-w-0 flex-col items-start gap-1 rounded-lg border p-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-primary ${
                          isActive
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                        }`}
                      >
                        <span className="flex w-full min-w-0 items-start gap-1.5 text-xs font-semibold">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {item.icone || 'devices'}
                          </span>
                          <span className="min-w-0 flex-1 whitespace-normal break-words leading-tight">
                            {item.nome}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant">
                          {formatCurrency(item.precoReferencia)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ferramentas de Acessibilidade (RF15) & Perfil */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Barra de Acessibilidade Rápida (WCAG 2.1 AA) */}
        <div
          className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg border border-surface-container-high/50"
          role="toolbar"
          aria-label="Opções Rápidas de Acessibilidade"
        >
          {/* Ajuste de Fonte */}
          <button
            type="button"
            onClick={cycleTamanhoFonte}
            className="px-2 py-1 rounded font-mono text-xs font-bold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors focus-visible:ring-2 focus-visible:ring-primary"
            title={`Alternar Tamanho da Fonte (Atual: ${state.usuario.tamanhoFonte}%)`}
            aria-label={`Alternar tamanho da fonte. Atual em ${state.usuario.tamanhoFonte}%`}
          >
            A{state.usuario.tamanhoFonte > 100 ? `+${state.usuario.tamanhoFonte - 100}%` : '+'}
          </button>

          {/* Alto Contraste (WCAG AAA) */}
          <button
            type="button"
            onClick={toggleAltoContraste}
            className={`p-1.5 rounded transition-colors flex items-center justify-center focus-visible:ring-2 focus-visible:ring-primary ${
              isHighContrast
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
            title="Alternar Modo Alto Contraste (WCAG 2.1 AAA)"
            aria-label="Alternar Modo Alto Contraste"
            aria-pressed={isHighContrast}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              contrast
            </span>
          </button>

          {/* Alternar Tema Claro / Escuro */}
          <button
            type="button"
            onClick={() => setTema(isDarkMode ? 'CLARO' : 'ESCURO')}
            className="p-1.5 rounded text-primary hover:bg-surface-container-high transition-colors flex items-center justify-center focus-visible:ring-2 focus-visible:ring-primary"
            title={`Alternar para tema ${isDarkMode ? 'Claro' : 'Escuro'}`}
            aria-label={`Alternar para tema ${isDarkMode ? 'Claro' : 'Escuro'}`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {isDarkMode ? 'dark_mode' : 'light_mode'}
            </span>
          </button>
        </div>

        {/* Perfil & Papel (somente leitura; alteração apenas pelo ADMIN) */}
        <div className="flex items-center gap-2 pl-1 bg-surface-container-low py-1 pr-3 rounded-lg border border-surface-container-high/50">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person
            </span>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold text-on-surface">
              {state.usuario.nome}
            </span>
            <span className="font-mono text-[10px] text-primary uppercase font-bold">
              {state.usuario.papel}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
