import { memo, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface NeonButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  glow?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export const NeonButton = memo(function NeonButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  onClick,
  type = 'button',
}: NeonButtonProps) {
  const variants = {
    primary: {
      base: 'bg-terminal-gray text-terminal-blue-dark',
      hover: 'hover:bg-terminal-white',
    },
    secondary: {
      base: 'bg-terminal-gray text-terminal-blue-dark',
      hover: 'hover:bg-terminal-highlight hover:text-terminal-white',
    },
    danger: {
      base: 'bg-terminal-gray text-terminal-error',
      hover: 'hover:bg-terminal-error hover:text-terminal-white',
    },
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const v = variants[variant];

  return (
    <motion.button
      className={`
        font-mono transition-colors duration-100
        border-2
        border-t-terminal-white border-l-terminal-white
        border-b-terminal-gray-dim border-r-terminal-gray-dim
        active:border-t-terminal-gray-dim active:border-l-terminal-gray-dim
        active:border-b-terminal-white active:border-r-terminal-white
        ${v.base} ${v.hover}
        ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </motion.button>
  );
});
