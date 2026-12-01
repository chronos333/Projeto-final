import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-12 h-12 rounded-xl',
};

const SVG_SIZE_MAP = {
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
};

/**
 * Marca oficial do Finance:
 * Monograma geométrico "F" composto por barras de fluxo financeiro e bloco de equivalência tangível.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${SIZE_MAP[size]} bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={SVG_SIZE_MAP[size]}
      >
        {/* Coluna estrutural do F (fluxo contínuo) */}
        <rect x="6" y="6" width="4.5" height="20" rx="2.25" fill="currentColor" />
        {/* Barra superior em ascensão (crescimento / receita) */}
        <path
          d="M12.5 6H24.25C25.2165 6 26 6.7835 26 7.75C26 8.7165 25.2165 9.5 24.25 9.5H12.5V6Z"
          fill="currentColor"
        />
        {/* Barra central de equilíbrio */}
        <rect x="12.5" y="13.75" width="8.5" height="3.75" rx="1.875" fill="currentColor" opacity="0.9" />
        {/* Bloco tangível de equivalência (unidade real / IA) */}
        <rect x="22.5" y="13.75" width="3.5" height="3.75" rx="1.2" fill="currentColor" opacity="0.55" />
        {/* Ponto de balanço inferior (estabilidade) */}
        <circle cx="14.75" cy="23.5" r="2.25" fill="currentColor" opacity="0.7" />
      </svg>
    </div>
  );
};
