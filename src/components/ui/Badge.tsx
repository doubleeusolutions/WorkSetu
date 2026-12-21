import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'blue' | 'green' | 'orange' | 'red' | 'gray';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]',
    blue: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    green: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    orange: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
    red: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
    gray: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
