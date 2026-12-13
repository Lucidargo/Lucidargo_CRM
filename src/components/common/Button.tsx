import React from 'react';
import { Loader2 } from 'lucide-react';
import { cx } from '../../utils/helpers';

const variants: Record<string, string> = {
  primary: 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white hover:opacity-95 shadow-sm shadow-violet-500/20',
  secondary: 'bg-white text-slate-700 border border-[#EAEEF6] hover:bg-[#F5F3FF] hover:text-[#1E1B4B]',
  ghost: 'text-slate-600 hover:bg-slate-100',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
};
const sizes: Record<string, string> = { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm' };

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | string;
  size?: 'sm' | 'md' | string;
  icon?: any;
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={loading || props.disabled}
      className={cx('inline-flex items-center justify-center gap-2 rounded-[5px] font-semibold transition active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer', variants[variant] || variants.primary, sizes[size] || sizes.md, className)}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}
