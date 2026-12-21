import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNavigation } from './MobileBottomNavigation';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { ToastViewport } from '@/components/common/ToastViewport';

export function AppShell({
  children,
  hideFooter = false,
}: {
  children: ReactNode;
  hideFooter?: boolean;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <OfflineBanner />
      <Navbar />
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
      <MobileBottomNavigation />
      <ToastViewport />
    </div>
  );
}
