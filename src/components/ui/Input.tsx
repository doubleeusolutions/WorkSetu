import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] bg-white px-4 py-2.5 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none disabled:bg-[#F8FAFC] disabled:opacity-60',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full rounded-[12px] border border-[#E2E8F0] bg-white px-4 py-3 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
