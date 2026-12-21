import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Eye,
  IndianRupee,
  MapPin,
  MessageSquare,
  Star,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { DashboardStatCard } from '@/components/common/DashboardStatCard';
import { JobCard } from '@/components/common/JobCard';
import { ProfileCompletion } from '@/components/common/ProfileCompletion';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { calculateDistanceKm } from '@/lib/geo';
import { formatCurrencyINR } from '@/lib/utils';
import type { AvailabilityStatus } from '@/types';

export function WorkerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    workers,
    jobs,
    hiringRequests,
    bookings,
    payments,
    updateWorkerAvailability,
    respondHiringRequest,
    startConversation,
  } = useMarketplaceStore();

  const worker =
    workers.find((w) => w.userId === user?.id) ?? workers[0];

  const [availableDate, setAvailableDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [negotiateId, setNegotiateId] = useState<string | null>(null);
  const [counterWage, setCounterWage] = useState<number>(950);

  if (!worker) return null;

  const myRequests = hiringRequests.filter(
    (r) => r.workerUserId === worker.userId && ['pending', 'negotiating'].includes(r.status)
  );
  const myBookings = bookings.filter((b) => b.workerUserId === worker.userId);
  const activeBookings = myBookings.filter((b) =>
    ['confirmed', 'in_progress', 'completion_requested'].includes(b.status)
  );
  const completedBookings = myBookings.filter((b) => b.status === 'completed');
  const recordedEarnings = payments
    .filter((p) => p.payeeId === worker.userId)
    .reduce((sum, p) => sum + p.amountPaid, 0);

  // Recommend jobs strictly on matching skills, distance, availability, wage, preferences
  const recommendedJobs = jobs
    .filter((j) => j.status === 'published')
    .map((j) => {
      const dist = calculateDistanceKm(
        { lat: worker.approxLat, lng: worker.approxLng },
        { lat: j.approxLat, lng: j.approxLng }
      );
      const skillMatch = j.categorySlug === worker.primaryCategorySlug ? 2 : 0;
      const wageMatch = j.wageAmount >= worker.expectedDailyWage * 0.85 ? 1 : 0;
      return { job: j, dist, score: skillMatch + wageMatch - dist / 100 };
    })
    .filter((x) => x.dist <= Math.max(worker.willingDistanceKm, 40))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const handleToggleAvailability = (status: AvailabilityStatus, dateStr?: string) => {
    updateWorkerAvailability(worker.id, status, dateStr);
    pushToast({ title: `Availability updated to ${status}`, variant: 'success' });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
        {/* Top Greeting Bar */}
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={worker.avatarUrl}
              alt={worker.fullName}
              className="h-16 w-16 rounded-[14px] object-cover border border-[#E2E8F0]"
            />
            <div>
              <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                Worker Dashboard
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                Namaste, {user?.fullName || worker.fullName}
              </h1>
              <p className="text-sm text-[#64748B] flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                {worker.currentLocality}, {worker.currentCity}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSelector compact />
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="p-2.5 rounded-[12px] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
            >
              <Bell className="h-5 w-5 text-[#0F172A]" />
            </Link>
          </div>
        </Card>

        {/* Prominent Availability Control */}
        <Card className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Work Availability Status</h2>
              <p className="text-xs text-[#64748B]">
                Customers see this badge when searching for workers nearby.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'available' as const, label: 'Available for Work', active: 'bg-[#16A34A] text-white border-[#16A34A]' },
                { key: 'busy' as const, label: 'Currently Busy', active: 'bg-[#F97316] text-white border-[#F97316]' },
                { key: 'unavailable' as const, label: 'Unavailable', active: 'bg-[#475569] text-white border-[#475569]' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleToggleAvailability(opt.key, availableDate)}
                  className={`min-h-[48px] px-3 py-2 rounded-[12px] border text-xs sm:text-sm font-bold transition-colors ${
                    worker.availabilityStatus === opt.key
                      ? opt.active
                      : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0] text-xs sm:text-sm">
            <span className="font-semibold text-[#64748B]">Schedule from:</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const today = new Date().toISOString().slice(0, 10);
                setAvailableDate(today);
                handleToggleAvailability('available', today);
              }}
            >
              Available Today
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const tmrw = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
                setAvailableDate(tmrw);
                handleToggleAvailability('available', tmrw);
              }}
            >
              Available Tomorrow
            </Button>
            <input
              type="date"
              value={availableDate}
              onChange={(e) => {
                setAvailableDate(e.target.value);
                handleToggleAvailability('available', e.target.value);
              }}
              className="min-h-[40px] rounded-[10px] border border-[#E2E8F0] px-2.5 text-xs font-semibold"
            />
          </div>
        </Card>

        {/* Dashboard Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <DashboardStatCard label="Hiring Requests" value={myRequests.length} icon={ClipboardList} tone="orange" />
          <DashboardStatCard label="Active Jobs" value={activeBookings.length} icon={Briefcase} tone="blue" />
          <DashboardStatCard label="Completed Jobs" value={worker.completedJobsCount + completedBookings.length} icon={CheckCircle2} tone="green" />
          <DashboardStatCard label="Average Rating" value={worker.averageRating ? worker.averageRating.toFixed(1) : 'New'} icon={Star} tone="orange" />
          <DashboardStatCard label="Recorded Earnings" value={formatCurrencyINR(recordedEarnings)} icon={IndianRupee} tone="green" />
          <DashboardStatCard label="Profile Views" value={worker.profileViewsCount} icon={Eye} tone="navy" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Find Jobs', to: '/worker/jobs' },
            { label: 'Update Availability', to: '/worker/availability' },
            { label: 'Edit Profile', to: '/worker/profile' },
            { label: 'My Applications', to: '/worker/applications' },
            { label: 'Hiring Requests', to: '/worker/requests' },
            { label: 'Messages', to: '/messages' },
          ].map((qa) => (
            <Link key={qa.to} to={qa.to}>
              <Button variant="outline" className="w-full text-xs sm:text-sm">
                {qa.label}
              </Button>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Hiring Requests */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                Hiring Requests ({myRequests.length})
              </h2>
              <Link to="/worker/requests" className="text-xs font-semibold text-[#2563EB]">
                View all →
              </Link>
            </div>

            {myRequests.length === 0 ? (
              <Card className="p-6 text-sm text-[#64748B]">
                No pending hiring requests right now. Keep your availability green to receive offers.
              </Card>
            ) : (
              myRequests.map((req) => (
                <Card key={req.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant={req.status === 'negotiating' ? 'orange' : 'blue'}>
                        {req.status}
                      </Badge>
                      <h3 className="font-bold text-[#0F172A] mt-1">{req.title}</h3>
                      <p className="text-xs text-[#64748B]">From {req.customerName}</p>
                    </div>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      {formatCurrencyINR(req.offeredWage)}/{req.wageUnit}
                    </p>
                  </div>

                  <p className="text-sm text-[#475569]">{req.description}</p>
                  <div className="text-xs text-[#64748B] flex flex-wrap gap-3">
                    <span>📍 {req.approxLocation}</span>
                    <span>📅 {req.startDate} ({req.durationText})</span>
                    <span>🕒 {req.workingHours}</span>
                    <span>👷 {req.workersCount} worker(s)</span>
                    {req.foodProvided && <span>🍲 Food</span>}
                    {req.accommodationProvided && <span>🏠 Stay</span>}
                  </div>

                  {negotiateId === req.id && (
                    <div className="flex gap-2 items-center pt-1">
                      <Input
                        type="number"
                        value={counterWage}
                        onChange={(e) => setCounterWage(Number(e.target.value))}
                        placeholder="Proposed wage"
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          respondHiringRequest(
                            req.id,
                            'negotiate',
                            counterWage,
                            'Proposed counter daily wage',
                            worker.userId,
                            worker.fullName
                          );
                          setNegotiateId(null);
                          pushToast({ title: 'Counter offer sent!', variant: 'success' });
                        }}
                      >
                        Send
                      </Button>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => {
                        const res = respondHiringRequest(req.id, 'accept');
                        if (!res.ok) {
                          pushToast({ title: res.error || 'Cannot accept', variant: 'error' });
                        } else {
                          pushToast({ title: 'Booking confirmed!', variant: 'success' });
                        }
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setNegotiateId(req.id);
                        setCounterWage(req.offeredWage + 100);
                      }}
                    >
                      Negotiate
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const cid = startConversation(
                          { userId: worker.userId, name: worker.fullName, role: 'worker' },
                          { userId: req.customerId, name: req.customerName, role: 'customer' },
                          req.title
                        );
                        navigate(`/messages/${cid}`);
                      }}
                    >
                      <MessageSquare className="h-4 w-4" /> Message
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#DC2626]"
                      onClick={() => {
                        respondHiringRequest(req.id, 'decline');
                        pushToast({ title: 'Request declined' });
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                </Card>
              ))
            )}

            <ProfileCompletion
              percentage={85}
              checklist={[
                { label: 'Mobile +91 OTP verified', done: true },
                { label: 'Skills & expected wages added', done: worker.skills.length > 0 },
                { label: 'Service locality selected', done: Boolean(worker.currentCity) },
                { label: 'Optional skill certificate', done: worker.skillVerified },
              ]}
            />
          </div>

          {/* Recommended Jobs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0F172A]">Recommended Jobs Nearby</h2>
              <Link to="/worker/jobs" className="text-xs font-semibold text-[#2563EB]">
                All jobs →
              </Link>
            </div>
            <div className="space-y-4">
              {recommendedJobs.map(({ job, dist }) => (
                <JobCard
                  key={job.id}
                  job={job}
                  distanceKm={dist}
                  onApplyClick={(j) => navigate(`/jobs/${j.id}`)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Work History */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-extrabold text-[#0F172A]">Recent Work History</h2>
            <Link to="/worker/earnings" className="text-xs font-semibold text-[#2563EB]">
              Earnings & Payments →
            </Link>
          </div>
          <div className="space-y-2.5">
            {myBookings.length === 0 ? (
              <p className="text-sm text-[#64748B]">No bookings recorded yet.</p>
            ) : (
              myBookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm"
                >
                  <div>
                    <p className="font-bold text-[#0F172A]">{b.title}</p>
                    <p className="text-xs text-[#64748B] flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" /> {b.startDate} · Customer: {b.customerName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#0F172A]">
                      {formatCurrencyINR(b.agreedWage)}/{b.wageUnit}
                    </span>
                    <Badge variant={b.status === 'completed' ? 'green' : 'blue'}>
                      {b.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
