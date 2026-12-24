
import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger';

type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'bg-yellow text-dark hover:brightness-95',
  outline: 'bg-surface text-dark hover:bg-soft-purple',
  danger: 'bg-pink text-dark hover:brightness-95',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-3 py-2 text-sm rounded-xl',
  md: 'min-h-12 px-4 py-3 text-base rounded-xl sm:px-5',
  lg: 'min-h-14 px-4 py-3 text-base rounded-2xl sm:px-8 sm:py-4 sm:text-lg',
};

function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`
        inline-flex min-w-0 max-w-full
        items-center justify-center gap-2
        border-2 border-dark font-bold
        text-center wrap-anywhere
        shadow-brutal-md
        touch-manipulation
        transition-all duration-150
        motion-reduce:transition-none
        enabled:hover:-translate-y-0.5
        enabled:active:translate-x-0.5
        enabled:active:translate-y-0.5
        enabled:active:shadow-none
        disabled:opacity-50
        disabled:shadow-none
        disabled:cursor-not-allowed
        [&>svg]:shrink-0
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
