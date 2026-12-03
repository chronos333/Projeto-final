import React, { useId, useState } from 'react';
import { CircleHelp } from 'lucide-react';

interface HelpTipProps {
  label: string;
  text: string;
}

export const HelpTip: React.FC<HelpTipProps> = ({ label, text }) => {
  const tooltipId = useId();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <span className="help-tip" data-open={isOpen}>
      <button
        type="button"
        className="help-tip__button"
        aria-label={`Ajuda sobre ${label}`}
        aria-controls={tooltipId}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setIsOpen(false);
        }}
      >
        <CircleHelp size={18} aria-hidden="true" />
      </button>
      <span id={tooltipId} className="help-tip__tooltip" role="tooltip">
        {text}
      </span>
    </span>
  );
};
