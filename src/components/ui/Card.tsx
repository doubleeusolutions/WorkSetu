import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-white rounded-[16px] border border-[#E2E8F0] shadow-card',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
