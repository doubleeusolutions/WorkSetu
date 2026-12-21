import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/types';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/env';

export interface AuthUser {
  id: string;
  fullName: string;
  phoneMasked: string;
  avatarUrl?: string;
  roles: UserRole[];
  activeRole: UserRole;
  isDemoSession: boolean;
}

interface AuthState {
  user: AuthUser | null;
  pendingPhone: string;
  pendingRole: Exclude<UserRole, 'admin'>;
  isLoading: boolean;
  setPendingPhone: (phone: string) => void;
  setPendingRole: (role: Exclude<UserRole, 'admin'>) => void;
  signInDemoUser: (role: UserRole, fullName?: string) => void;
  setSupabaseUser: (user: AuthUser | null) => void;
  switchActiveRole: (role: UserRole) => void;
  addApprovedRole: (role: Exclude<UserRole, 'admin'>) => void;
  updateProfileName: (name: string) => void;
  signOut: () => Promise<void>;
}

const DEMO_USERS: Record<UserRole, AuthUser> = {
  worker: {
    id: 'demo-worker-user-1',
    fullName: 'Rajesh Kumar',
    phoneMasked: '+91 ••••••4210',
    avatarUrl: '/images/worker-mason.jpg',
    roles: ['worker', 'customer'],
    activeRole: 'worker',
    isDemoSession: true,
  },
  customer: {
    id: 'demo-customer-user-1',
    fullName: 'Anand Menon',
    phoneMasked: '+91 ••••••8821',
    roles: ['customer', 'worker'],
    activeRole: 'customer',
    isDemoSession: true,
  },
  contractor: {
    id: 'demo-contractor-user-1',
    fullName: 'Malabar Builders & Associates',
    phoneMasked: '+91 ••••••9014',
    roles: ['contractor', 'customer'],
    activeRole: 'contractor',
    isDemoSession: true,
  },
  admin: {
    id: 'demo-admin-user-1',
    fullName: 'WorkSetu Operations Admin',
    phoneMasked: '+91 ••••••0001',
    roles: ['admin', 'customer'],
    activeRole: 'admin',
    isDemoSession: true,
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      pendingPhone: '',
      pendingRole: 'worker',
      isLoading: false,

      setPendingPhone: (phone) => set({ pendingPhone: phone }),
      setPendingRole: (role) => set({ pendingRole: role }),

      signInDemoUser: (role, fullName) => {
        const template = DEMO_USERS[role];
        set({
          user: {
            ...template,
            fullName: fullName?.trim() || template.fullName,
          },
        });
      },

      setSupabaseUser: (user) => set({ user }),

      switchActiveRole: (role) => {
        const current = get().user;
        if (!current) return;
        // Security: never allow client-side switch to 'admin' unless backend granted it
        if (!current.roles.includes(role)) return;
        set({ user: { ...current, activeRole: role } });
        if (isSupabaseConfigured && supabase && !current.isDemoSession) {
          supabase.from('workset_profiles').update({ active_role: role }).eq('id', current.id).then(() => undefined);
        }
      },

      addApprovedRole: (role) => {
        const current = get().user;
        if (!current) return;
        const nextRoles = current.roles.includes(role) ? current.roles : [...current.roles, role];
        set({ user: { ...current, roles: nextRoles, activeRole: role } });
      },

      updateProfileName: (name) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, fullName: name } });
      },

      signOut: async () => {
        if (isSupabaseConfigured && supabase) {
          await supabase.auth.signOut().catch(() => undefined);
        }
        set({ user: null, pendingPhone: '' });
      },
    }),
    {
      name: 'worksetu-auth-session',
      partialize: (state) => ({
        user: state.user,
        pendingRole: state.pendingRole,
      }),
    }
  )
);
