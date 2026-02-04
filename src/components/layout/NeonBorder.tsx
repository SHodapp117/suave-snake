import type { ReactNode } from 'react';

interface NeonBorderProps {
  children: ReactNode;
  color?: 'default' | 'highlight' | 'error';
  className?: string;
  inset?: boolean;
}

export function NeonBorder({
  children,
  color = 'default',
  className = '',
  inset = false,
}: NeonBorderProps) {
  const colorClasses = {
    default: 'border-terminal-gray',
    highlight: 'border-terminal-highlight',
    error: 'border-terminal-error',
  };

  const borderStyle = inset
    ? 'border-t-terminal-gray-dim border-l-terminal-gray-dim border-b-terminal-white border-r-terminal-white'
    : 'border-t-terminal-white border-l-terminal-white border-b-terminal-gray-dim border-r-terminal-gray-dim';

  return (
    <div
      className={`
        border-2 bg-terminal-blue
        ${color === 'default' ? borderStyle : colorClasses[color]}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
