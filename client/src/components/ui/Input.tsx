import { type InputHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="mb-4">
        <label htmlFor={inputId} className="block text-sm font-medium text-ink mb-1.5">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'w-full rounded-sm border bg-surface px-3.5 py-2.5 text-sm text-ink',
            'placeholder:text-ink-soft focus-visible:outline-none',
            error ? 'border-coral' : 'border-border',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-xs text-coral">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';
