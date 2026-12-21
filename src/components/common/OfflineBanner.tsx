import { WifiOff, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '@/stores/useAppStore';

export function OfflineBanner() {
  const { isOnline } = useAppStore();
  const { t } = useTranslation();

  if (isOnline) return null;

  return (
    <div className="bg-[#0F172A] text-white px-4 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-3">
      <WifiOff className="h-4 w-4 text-[#F97316] shrink-0" />
      <span>{t('status.offline')}</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        {t('actions.retry')}
      </button>
    </div>
  );
}
