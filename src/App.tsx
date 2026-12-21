import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAppStore } from '@/stores/useAppStore';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { HomePage } from '@/pages/public/HomePage';
import { WorkersDiscoveryPage } from '@/pages/public/WorkersDiscoveryPage';
import { WorkerProfilePage } from '@/pages/public/WorkerProfilePage';
import { JobDetailPage, JobsDiscoveryPage } from '@/pages/public/JobsPages';
import { CategoriesPage } from '@/pages/public/CategoriesPage';
import {
  AboutPage,
  ContactPage,
  HelpPage,
  HowItWorksPage,
  PrivacyPage,
  SafetyPage,
  TermsPage,
} from '@/pages/public/InfoPages';
import { AuthFlowPages } from '@/pages/auth/AuthFlowPages';
import { WorkerOnboardingPage } from '@/pages/onboarding/WorkerOnboardingPage';
import {
  ContractorOnboardingPage,
  CustomerOnboardingPage,
} from '@/pages/onboarding/RoleOnboardingPages';
import { WorkerDashboardPage } from '@/pages/worker/WorkerDashboardPage';
import { WorkerSubPage } from '@/pages/worker/WorkerSubPages';
import { CustomerDashboardPage } from '@/pages/customer/CustomerDashboardPage';
import { PostJobPage } from '@/pages/customer/PostJobPage';
import { CustomerSubPage } from '@/pages/customer/CustomerSubPages';
import { ContractorPages } from '@/pages/contractor/ContractorPages';
import { MessagesPage } from '@/pages/shared/MessagesPage';
import {
  ComplaintsPage,
  NotificationsPage,
  SettingsPage,
} from '@/pages/shared/NotificationsAndSettingsPages';

const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

export function App() {
  const { setIsOnline } = useAppStore();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setIsOnline]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] p-8">
              <LoadingSkeleton count={3} />
            </div>
          }
        >
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/workers" element={<WorkersDiscoveryPage />} />
            <Route path="/workers/:id" element={<WorkerProfilePage />} />
            <Route path="/jobs" element={<JobsDiscoveryPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoriesPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Auth & Onboarding */}
            <Route path="/login" element={<AuthFlowPages initialStep="mobile" />} />
            <Route path="/register" element={<AuthFlowPages initialStep="language" />} />
            <Route path="/verify-otp" element={<AuthFlowPages initialStep="otp" />} />
            <Route path="/select-role" element={<AuthFlowPages initialStep="role" />} />
            <Route path="/onboarding/worker" element={<WorkerOnboardingPage />} />
            <Route path="/onboarding/customer" element={<CustomerOnboardingPage />} />
            <Route path="/onboarding/contractor" element={<ContractorOnboardingPage />} />

            {/* Worker */}
            <Route path="/worker/dashboard" element={<WorkerDashboardPage />} />
            <Route path="/worker/profile" element={<WorkerSubPage section="profile" />} />
            <Route path="/worker/jobs" element={<WorkerSubPage section="jobs" />} />
            <Route path="/worker/applications" element={<WorkerSubPage section="applications" />} />
            <Route path="/worker/requests" element={<WorkerSubPage section="requests" />} />
            <Route path="/worker/bookings" element={<WorkerSubPage section="bookings" />} />
            <Route path="/worker/availability" element={<WorkerSubPage section="availability" />} />
            <Route path="/worker/earnings" element={<WorkerSubPage section="earnings" />} />
            <Route path="/worker/portfolio" element={<WorkerSubPage section="portfolio" />} />
            <Route path="/worker/reviews" element={<WorkerSubPage section="reviews" />} />
            <Route path="/worker/verification" element={<WorkerSubPage section="verification" />} />

            {/* Customer */}
            <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/customer/find-workers" element={<WorkersDiscoveryPage />} />
            <Route path="/customer/post-job" element={<PostJobPage />} />
            <Route path="/customer/my-jobs" element={<CustomerSubPage section="my-jobs" />} />
            <Route path="/customer/applicants" element={<CustomerSubPage section="applicants" />} />
            <Route path="/customer/bookings" element={<CustomerSubPage section="bookings" />} />
            <Route path="/customer/favourites" element={<CustomerSubPage section="favourites" />} />
            <Route path="/customer/profile" element={<CustomerSubPage section="profile" />} />

            {/* Contractor */}
            <Route path="/contractor/dashboard" element={<ContractorPages section="dashboard" />} />
            <Route path="/contractor/projects" element={<ContractorPages section="projects" />} />
            <Route path="/contractor/workforce" element={<ContractorPages section="workforce" />} />
            <Route path="/contractor/jobs" element={<ContractorPages section="jobs" />} />
            <Route path="/contractor/applicants" element={<ContractorPages section="applicants" />} />
            <Route path="/contractor/attendance" element={<ContractorPages section="attendance" />} />
            <Route path="/contractor/payments" element={<ContractorPages section="payments" />} />
            <Route path="/contractor/reports" element={<ContractorPages section="reports" />} />

            {/* Shared */}
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:id" element={<MessagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage subSection="general" />} />
            <Route path="/settings/language" element={<SettingsPage subSection="language" />} />
            <Route path="/settings/privacy" element={<SettingsPage subSection="privacy" />} />
            <Route path="/support" element={<HelpPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />

            {/* Admin */}
            <Route path="/admin/dashboard" element={<AdminDashboardPage tab="dashboard" />} />
            <Route path="/admin/workers" element={<AdminDashboardPage tab="workers" />} />
            <Route path="/admin/customers" element={<AdminDashboardPage tab="customers" />} />
            <Route path="/admin/contractors" element={<AdminDashboardPage tab="contractors" />} />
            <Route path="/admin/verifications" element={<AdminDashboardPage tab="verifications" />} />
            <Route path="/admin/jobs" element={<AdminDashboardPage tab="jobs" />} />
            <Route path="/admin/bookings" element={<AdminDashboardPage tab="bookings" />} />
            <Route path="/admin/categories" element={<AdminDashboardPage tab="categories" />} />
            <Route path="/admin/complaints" element={<AdminDashboardPage tab="complaints" />} />
            <Route path="/admin/reviews" element={<AdminDashboardPage tab="reviews" />} />
            <Route path="/admin/analytics" element={<AdminDashboardPage tab="analytics" />} />
            <Route path="/admin/settings" element={<AdminDashboardPage tab="settings" />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
