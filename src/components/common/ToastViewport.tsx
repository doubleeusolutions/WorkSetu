import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export function ToastViewport() {
  const { toasts, dismissToast } = useAppStore();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
            ? AlertCircle
            : Info;
        const border =
          toast.variant === 'success'
            ? 'border-[#16A34A]'
            : toast.variant === 'error'
            ? 'border-[#DC2626]'
            : 'border-[#2563EB]';
        const iconColor =
          toast.variant === 'success'
            ? 'text-[#16A34A]'
            : toast.variant === 'error'
            ? 'text-[#DC2626]'
            : 'text-[#2563EB]';

        return (
          <div
            key={toast.id}
            className={`rounded-[14px] border bg-white p-3.5 shadow-elevated flex items-start gap-3 ${border}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#0F172A]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#64748B] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
