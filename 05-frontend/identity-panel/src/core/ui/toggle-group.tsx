import * as React from 'react';
import { cn } from '@/core/utils/cn';
import { Toggle } from './toggle';
import { toggleGroupVariants } from './toggle-variants';

interface ToggleGroupContextValue {
  variant: 'default' | 'outline';
  size: 'default' | 'sm' | 'lg';
  disabled?: boolean;
  isPressed: (itemValue: string) => boolean;
  onSelect: (itemValue: string) => void;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null);

export interface ToggleGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  spacing?: number;
  type?: 'single' | 'multiple';
  value?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  disabled?: boolean;
  multiple?: boolean;
}

const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      spacing = 1,
      type = 'single',
      value,
      onValueChange,
      disabled,
      multiple,
      children,
      ...props
    },
    ref
  ) => {
    const isMultiple = multiple ?? type === 'multiple';

    const isPressed = React.useCallback(
      (itemValue: string) => {
        if (Array.isArray(value)) {
          return value.includes(itemValue);
        }
        return value === itemValue;
      },
      [value]
    );

    const onSelect = React.useCallback(
      (itemValue: string) => {
        if (disabled || !onValueChange) return;
        if (isMultiple) {
          const current = Array.isArray(value) ? value : value ? [value] : [];
          const next = current.includes(itemValue)
            ? current.filter((v) => v !== itemValue)
            : [...current, itemValue];
          onValueChange(next);
        } else {
          onValueChange(value === itemValue ? '' : itemValue);
        }
      },
      [disabled, isMultiple, onValueChange, value]
    );

    const contextValue = React.useMemo<ToggleGroupContextValue>(
      () => ({ variant, size, disabled, isPressed, onSelect }),
      [variant, size, disabled, isPressed, onSelect]
    );

    return (
      <ToggleGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          role="group"
          data-slot="toggle-group"
          data-variant={variant}
          data-size={size}
          data-spacing={spacing}
          className={cn(toggleGroupVariants(variant, size, spacing), className)}
          {...props}
        >
          {children}
        </div>
      </ToggleGroupContext.Provider>
    );
  }
);

ToggleGroup.displayName = 'ToggleGroup';

export interface ToggleGroupItemProps extends React.ComponentProps<typeof Toggle> {
  value: string;
  disabled?: boolean;
}

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ className, variant, size, value, disabled, pressed, onClick, children, ...props }, ref) => {
    const group = React.useContext(ToggleGroupContext);
    const resolvedPressed = pressed ?? group?.isPressed(value) ?? false;
    const resolvedDisabled = disabled ?? group?.disabled;
    const resolvedVariant = variant ?? group?.variant ?? 'default';
    const resolvedSize = size ?? group?.size ?? 'default';

    return (
      <Toggle
        ref={ref}
        variant={resolvedVariant}
        size={resolvedSize}
        pressed={resolvedPressed}
        disabled={resolvedDisabled}
        onClick={(e) => {
          onClick?.(e);
          group?.onSelect(value);
        }}
        className={cn(
          'flex-1',
          resolvedPressed && 'bg-accent text-accent-foreground',
          resolvedDisabled && 'cursor-not-allowed opacity-50',
          className
        )}
        {...props}
      >
        {children}
      </Toggle>
    );
  }
);

ToggleGroupItem.displayName = 'ToggleGroupItem';

export { ToggleGroup, ToggleGroupItem };