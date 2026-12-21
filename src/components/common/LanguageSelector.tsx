import { Languages } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { useAppStore } from '@/stores/useAppStore';
import type { LanguageCode } from '@/types';

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useAppStore();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#E2E8F0] bg-white px-2.5 min-h-[44px]">
      <Languages className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
      <select
        aria-label="Select Language"
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className="bg-transparent text-sm font-medium text-[#0F172A] focus:outline-none cursor-pointer pr-1"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {compact ? lang.nativeLabel : `${lang.nativeLabel} (${lang.englishLabel})`}
          </option>
        ))}
      </select>
    </div>
  );
}
