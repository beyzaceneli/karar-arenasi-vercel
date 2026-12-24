
import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

function Input({
  label,
  error,
  fullWidth = false,
  className = '',
  id,
  type = 'text',
  'aria-describedby': describedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div
      className={`
        flex min-w-0 max-w-full flex-col gap-2
        ${fullWidth ? 'w-full' : ''}
      `}
    >
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-bold text-dark"
        >
          {label}
        </label>
      )}

      <input
        {...props}
        id={inputId}
        type={type}
        aria-invalid={
          error ? true : props['aria-invalid']
        }
        aria-describedby={
          [describedBy, error ? errorId : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        }
        className={`
          h-12 w-full min-w-0 max-w-full
          rounded-xl border-2 bg-surface
          px-3 text-base text-dark sm:px-4
          placeholder:text-muted/60
          transition-colors duration-150
          disabled:opacity-50
          disabled:cursor-not-allowed
          ${
            error
              ? 'border-red-500 bg-red-50'
              : 'border-dark focus:border-primary'
          }
          ${className}
        `}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className="wrap-anywhere text-sm font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
