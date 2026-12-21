import { useTranslation } from 'react-i18next';
import type { AvailabilityStatus } from '@/types';
import { cn } from '@/lib/utils';

export function AvailabilityBadge({
  status,
  className,
}: {
  status: AvailabilityStatus;
  className?: string;
}) {
  const { t } = useTranslation();

  const styles: Record<AvailabilityStatus, { bg: string; dot: string; label: string }> = {
    available: {
      bg: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
      dot: 'bg-[#16A34A]',
      label: t('availability.available'),
    },
    busy: {
      bg: 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
      dot: 'bg-[#F97316]',
      label: t('availability.busy'),
    },
    unavailable: {
      bg: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
      dot: 'bg-[#64748B]',
      label: t('availability.unavailable'),
    },
  };

  const current = styles[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        current.bg,
        className
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', current.dot)} aria-hidden="true" />
      {current.label}
    </span>
  );
}
