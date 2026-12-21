import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, ChevronDown, LogOut, Menu, MessageSquare, Shield, UserCheck, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { LocationPicker } from '@/components/common/LocationPicker';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import type { UserRole } from '@/types';

const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  worker: '/worker/dashboard',
  customer: '/customer/dashboard',
  contractor: '/contractor/dashboard',
  admin: '/admin/dashboard',
};

export function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, switchActiveRole, signOut } = useAuthStore();
  const { notifications } = useMarketplaceStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = user
    ? notifications.filter((n) => n.userId === user.id && !n.isRead).length
    : 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo />
          <div className="hidden lg:block">
            <LocationPicker compact />
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-[#0F172A]">
          <Link to="/workers" className="hover:text-[#2563EB] transition-colors">
            {t('nav.findWorkers')}
          </Link>
          <Link to="/jobs" className="hover:text-[#2563EB] transition-colors">
            {t('nav.findJobs')}
          </Link>
          <Link to="/how-it-works" className="hover:text-[#2563EB] transition-colors">
            {t('nav.howItWorks')}
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <LanguageSelector compact />

          {!user ? (
            <>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  {t('nav.login')}
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  {t('nav.register')}
                </Button>
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2">
              {user.roles.length > 1 && (
                <div className="relative inline-flex items-center rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 min-h-[40px]">
                  <UserCheck className="h-4 w-4 text-[#2563EB] mr-1.5" />
                  <select
                    aria-label={t('nav.switchRole')}
                    value={user.activeRole}
                    onChange={(e) => {
                      const nextRole = e.target.value as UserRole;
                      switchActiveRole(nextRole);
                      navigate(ROLE_DASHBOARD_PATH[nextRole]);
                    }}
                    className="bg-transparent text-xs font-bold text-[#0F172A] capitalize focus:outline-none cursor-pointer pr-1"
                  >
                    {user.roles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B] pointer-events-none" />
                </div>
              )}

              <Link
                to="/messages"
                aria-label={t('nav.messages')}
                className="p-2.5 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>

              <Link
                to="/notifications"
                aria-label={t('nav.notifications')}
                className="relative p-2.5 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-[#F97316] px-1 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link to={ROLE_DASHBOARD_PATH[user.activeRole]}>
                <Button variant="secondary" size="sm">
                  {user.activeRole === 'admin' && <Shield className="h-4 w-4" />}
                  {t('nav.dashboard')}
                </Button>
              </Link>

              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                aria-label={t('nav.logout')}
                title={t('nav.logout')}
                className="p-2.5 rounded-[12px] border border-[#E2E8F0] text-[#64748B] hover:text-[#DC2626]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <LanguageSelector compact />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="p-2.5 rounded-[12px] border border-[#E2E8F0] text-[#0F172A] min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3">
          <LocationPicker />
          <div className="grid grid-cols-1 gap-2 text-sm font-semibold">
            <Link to="/workers" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[10px] hover:bg-[#F8FAFC]">
              {t('nav.findWorkers')}
            </Link>
            <Link to="/jobs" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[10px] hover:bg-[#F8FAFC]">
              {t('nav.findJobs')}
            </Link>
            <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[10px] hover:bg-[#F8FAFC]">
              {t('nav.howItWorks')}
            </Link>
            <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="py-2.5 px-3 rounded-[10px] hover:bg-[#F8FAFC]">
              All Categories
            </Link>
          </div>

          {!user ? (
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">{t('nav.login')}</Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">{t('nav.register')}</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              {user.roles.length > 1 && (
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-[#64748B]">{t('nav.switchRole')}</span>
                  <select
                    value={user.activeRole}
                    onChange={(e) => {
                      const next = e.target.value as UserRole;
                      switchActiveRole(next);
                      setMobileMenuOpen(false);
                      navigate(ROLE_DASHBOARD_PATH[next]);
                    }}
                    className="rounded-[10px] border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-bold capitalize"
                  >
                    {user.roles.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Link to={ROLE_DASHBOARD_PATH[user.activeRole]} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">{t('nav.dashboard')}</Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={async () => {
                    await signOut();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                >
                  {t('nav.logout')}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
