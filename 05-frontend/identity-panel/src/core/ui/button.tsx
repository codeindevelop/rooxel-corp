import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { useRender } from '@base-ui/react/use-render';
import { mergeProps } from '@base-ui/react/merge-props';
import { type VariantProps } from 'class-variance-authority';
import { RefreshIcon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { buttonVariants } from './button-variants';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  render?: useRender.RenderProp;
  nativeButton?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      disabled,
      children,
      render,
      nativeButton,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const classes = cn(buttonVariants({ variant, size, className }));
    const content = loading ? (
      <>
        <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" />
        <span>{children}</span>
      </>
    ) : (
      children
    );

    const isNativeButton = nativeButton ?? !render;
    const renderElement = useRender({
      defaultTagName: isNativeButton ? 'button' : 'span',
      props: mergeProps<'button'>(
        {
          className: classes,
          ...(isNativeButton ? { type, disabled: disabled || loading } : {}),
          'aria-busy': loading || undefined,
          children: content,
        },
        props
      ),
      render: render ?? undefined,
      ref,
      state: {
        slot: 'button',
      },
      enabled: Boolean(render),
    });

    if (render) {
      return renderElement;
    }

    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        data-slot="button"
        type={asChild ? undefined : type}
        className={classes}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {content}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export { Button };