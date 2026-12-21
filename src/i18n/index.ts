import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { bn } from './locales/bn';
import { en } from './locales/en';
import { hi } from './locales/hi';
import { ml } from './locales/ml';
import { or } from './locales/or';
import { ta } from './locales/ta';
import type { LanguageCode } from '@/types';

export const SUPPORTED_LANGUAGES: Array<{
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
}> = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishLabel: 'Malayalam' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi' },
  { code: 'bn', nativeLabel: 'বাংলা', englishLabel: 'Bengali' },
  { code: 'or', nativeLabel: 'ଓଡ଼ିଆ', englishLabel: 'Odia' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil' },
];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ml: { translation: ml },
      hi: { translation: hi },
      bn: { translation: bn },
      or: { translation: or },
      ta: { translation: ta },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ml', 'hi', 'bn', 'or', 'ta'],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'worksetu_language',
      caches: ['localStorage'],
    },
  });

export default i18n;
