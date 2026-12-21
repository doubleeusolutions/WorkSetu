import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Briefcase,
  ClipboardList,
  Home,
  MessageSquare,
  PlusCircle,
  Search,
  User,
  Users,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export function MobileBottomNavigation() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { user } = useAuthStore();

  const role = user?.activeRole;

  const items =
    role === 'worker'
      ? [
          { to: '/worker/dashboard', label: t('nav.home'), icon: Home },
          { to: '/worker/jobs', label: t('nav.findJobs'), icon: Briefcase },
          { to: '/worker/requests', label: t('nav.requests'), icon: ClipboardList },
          { to: '/messages', label: t('nav.messages'), icon: MessageSquare },
          { to: '/worker/profile', label: t('nav.profile'), icon: User },
        ]
      : role === 'contractor'
      ? [
          { to: '/contractor/dashboard', label: t('nav.home'), icon: Home },
          { to: '/contractor/projects', label: 'Projects', icon: ClipboardList },
          { to: '/customer/post-job', label: t('nav.postJob'), icon: PlusCircle, prominent: true },
          { to: '/contractor/workforce', label: 'Workforce', icon: Users },
          { to: '/messages', label: t('nav.messages'), icon: MessageSquare },
        ]
      : role === 'customer'
      ? [
          { to: '/customer/dashboard', label: t('nav.home'), icon: Home },
          { to: '/workers', label: t('nav.workers'), icon: Search },
          { to: '/customer/post-job', label: t('nav.postJob'), icon: PlusCircle, prominent: true },
          { to: '/customer/bookings', label: t('nav.bookings'), icon: ClipboardList },
          { to: '/customer/profile', label: t('nav.profile'), icon: User },
        ]
      : [
          { to: '/', label: t('nav.home'), icon: Home },
          { to: '/workers', label: t('nav.workers'), icon: Users },
          { to: '/customer/post-job', label: t('nav.postJob'), icon: PlusCircle, prominent: true },
          { to: '/jobs', label: t('nav.findJobs'), icon: Briefcase },
          { to: '/login', label: t('nav.login'), icon: User },
        ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E2E8F0] px-2 py-1.5 flex items-center justify-around shadow-elevated"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.to;
        if ('prominent' in item && item.prominent) {
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center justify-center -mt-4 px-3 py-1.5 rounded-[16px] bg-[#2563EB] text-white shadow-md min-w-[68px]"
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-bold mt-0.5 truncate max-w-[74px]">
                {item.label}
              </span>
            </Link>
          );
        }
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-col items-center justify-center min-h-[48px] min-w-[52px] px-1 rounded-[10px] ${
              active ? 'text-[#2563EB]' : 'text-[#64748B]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-semibold mt-0.5 truncate max-w-[62px]">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
