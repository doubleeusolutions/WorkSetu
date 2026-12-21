import { useState } from 'react';
import { Mic, MicOff, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/stores/useAppStore';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
}

export function SearchBar({ value, onChange, onSubmit, placeholder }: SearchBarProps) {
  const { t } = useTranslation();
  const { language, pushToast } = useAppStore();
  const [listening, setListening] = useState(false);

  const handleVoiceSearch = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      pushToast({
        title: 'Voice search unavailable on this browser',
        description: 'Please type your skill or job keyword instead.',
      });
      return;
    }

    const langMap: Record<string, string> = {
      en: 'en-IN',
      ml: 'ml-IN',
      hi: 'hi-IN',
      bn: 'bn-IN',
      or: 'or-IN',
      ta: 'ta-IN',
    };

    const recognition = new SpeechRecognition();
    recognition.lang = langMap[language] || 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      onChange(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="flex items-center gap-2 w-full rounded-[14px] border border-[#E2E8F0] bg-white p-1.5 shadow-sm focus-within:border-[#2563EB]"
    >
      <Search className="h-5 w-5 text-[#64748B] ml-2.5 shrink-0" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || t('hero.skillPlaceholder')}
        className="flex-1 min-h-[44px] bg-transparent px-2 text-sm sm:text-base text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
      />
      <button
        type="button"
        onClick={handleVoiceSearch}
        aria-label={t('actions.voiceSearch')}
        title={t('actions.voiceSearch')}
        className={`p-2.5 rounded-[10px] min-h-[42px] min-w-[42px] flex items-center justify-center transition-colors ${
          listening ? 'bg-[#FEE2E2] text-[#DC2626]' : 'text-[#64748B] hover:bg-[#F1F5F9]'
        }`}
      >
        {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>
      {onSubmit && (
        <Button type="submit" size="sm" className="min-h-[42px]">
          {t('hero.searchBtn')}
        </Button>
      )}
    </form>
  );
}
