'use client';

import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

const CyberButton = forwardRef<HTMLButtonElement, CyberButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'bg-cyan-600 text-white hover:bg-cyan-700 border border-cyan-500/50 shadow-[0_0_20px_rgba(0,255,245,0.3)] hover:shadow-[0_0_30px_rgba(0,255,245,0.5)]',
      secondary: 'bg-purple-600 text-white hover:bg-purple-700 border border-purple-500/50 shadow-[0_0_20px_rgba(188,19,254,0.3)] hover:shadow-[0_0_30px_rgba(188,19,254,0.5)]',
      outline: 'bg-transparent text-cyan-400 hover:bg-cyan-950/30 border border-cyan-900/30 hover:border-cyan-500/50',
      ghost: 'bg-transparent text-cyan-400 hover:bg-cyan-950/20',
      danger: 'bg-red-600 text-white hover:bg-red-700 border border-red-500/50 shadow-[0_0_20px_rgba(255,0,0,0.3)] hover:shadow-[0_0_30px_rgba(255,0,0,0.5)]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm rounded-md',
      md: 'px-4 py-2 text-sm rounded-lg',
      lg: 'px-6 py-3 text-base rounded-lg',
    };

    return (
      <button
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          'relative overflow-hidden group',
          className
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {/* 背景光效 */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

        {/* 图标 */}
        {icon && <span className="flex-shrink-0">{icon}</span>}

        {/* 加载图标 */}
        {loading && <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />}

        {/* 文本 */}
        <span className="relative z-10">{children}</span>
      </button>
    );
  }
);

CyberButton.displayName = 'CyberButton';

export { CyberButton };
