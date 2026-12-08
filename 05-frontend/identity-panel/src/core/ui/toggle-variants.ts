import { cn } from '@/core/utils/cn';

export const toggleVariants = (
  variant: 'default' | 'outline' = 'default',
  size: 'default' | 'sm' | 'lg' = 'default'
) => {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm',
      outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground shadow-sm',
    }[variant],
    {
      default: 'h-10 px-4 py-2',
      sm: 'h-9 rounded-md px-3 text-xs',
      lg: 'h-11 rounded-md px-8 text-base',
    }[size]
  );
};

export const toggleGroupVariants = (
  variant: 'default' | 'outline' = 'default',
  size: 'default' | 'sm' | 'lg' = 'default',
  spacing: number = 1
) => {
  const gapClass = spacing <= 0 ? 'gap-0' : spacing === 1 ? 'gap-1' : 'gap-2';
  const sizeClass = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  return cn(
    'inline-flex items-center rounded-md',
    gapClass,
    sizeClass,
    {
      default: 'bg-background p-1',
      outline: 'border border-input p-1',
    }[variant]
  );
};
