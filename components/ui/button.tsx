import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-bold transition-all focus:outline-none disabled:opacity-50',
          variant === 'default' && 'bg-blue-900 hover:bg-blue-800 text-white shadow-sm',
          variant === 'outline' && 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700',
          variant === 'secondary' && 'bg-slate-100 hover:bg-slate-200 text-slate-800',
          variant === 'ghost' && 'hover:bg-slate-100 text-slate-700',
          size === 'default' && 'px-4 py-2 text-xs',
          size === 'sm' && 'px-2.5 py-1.5 text-[11px]',
          size === 'lg' && 'px-6 py-3 text-sm',
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
