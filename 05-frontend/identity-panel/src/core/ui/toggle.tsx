import * as React from 'react';
import { RefreshIcon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { toggleVariants } from './toggle-variants';

export interface ToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  pressed?: boolean;
  loading?: boolean;
}

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(
  ({ className, variant = 'default', size = 'default', pressed, disabled, children, loading, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          toggleVariants(variant, size),
          loading && 'cursor-wait opacity-50',
          className
        )}
        aria-pressed={pressed}
        data-state={pressed ? 'on' : 'off'}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  }
);

Toggle.displayName = 'Toggle';

export { Toggle };