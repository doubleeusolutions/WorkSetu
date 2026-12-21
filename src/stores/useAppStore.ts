import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LanguageCode, LocationInfo } from '@/types';
import { KERALA_LOCATIONS } from '@/data/demoSeed';
import i18n from '@/i18n';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

interface AppState {
  language: LanguageCode;
  selectedLocation: LocationInfo;
  isOnline: boolean;
  toasts: ToastItem[];
  setLanguage: (lang: LanguageCode) => void;
  setSelectedLocation: (loc: LocationInfo) => void;
  setIsOnline: (online: boolean) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'en',
      selectedLocation: KERALA_LOCATIONS[0],
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      toasts: [],
      setLanguage: (lang) => {
        i18n.changeLanguage(lang);
        localStorage.setItem('worksetu_language', lang);
        set({ language: lang });
      },
      setSelectedLocation: (loc) => set({ selectedLocation: loc }),
      setIsOnline: (online) => set({ isOnline: online }),
      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
        setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
        }, 4200);
      },
      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: 'worksetu-app-prefs',
      partialize: (state) => ({
        language: state.language,
        selectedLocation: state.selectedLocation,
      }),
    }
  )
);
