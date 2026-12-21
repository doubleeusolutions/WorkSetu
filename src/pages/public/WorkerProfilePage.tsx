import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AvailabilityBadge } from '@/components/common/AvailabilityBadge';
import { VerificationBadge } from '@/components/common/VerificationBadge';
import { RatingDisplay } from '@/components/common/RatingDisplay';
import { HireWorkerModal } from '@/components/common/HireWorkerModal';
import { WorkerCard } from '@/components/common/WorkerCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAppStore } from '@/stores/useAppStore';
import { formatCurrencyINR } from '@/lib/utils';

export function WorkerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    workers,
    reviews,
    bookings,
    favouriteWorkerIds,
    toggleFavouriteWorker,
    startConversation,
  } = useMarketplaceStore();

  const [hireOpen, setHireOpen] = useState(false);

  const worker = workers.find((w) => w.id === id);

  if (!worker) {
    return (
      <AppShell>
        <div className="mx-auto max-w-[1280px] px-4 py-12">
          <EmptyState
            title="Worker profile not found"
            description="The worker profile you are looking for may have been unpublished or moved."
            actionLabel="Browse Workers"
            onAction={() => navigate('/workers')}
          />
        </div>
      </AppShell>
    );
  }

  const workerReviews = reviews.filter(
    (r) => r.revieweeId === worker.userId && r.moderationStatus === 'published'
  );
  const similarWorkers = workers
    .filter((w) => w.id !== worker.id && w.primaryCategorySlug === worker.primaryCategorySlug)
    .slice(0, 3);
  const isSaved = favouriteWorkerIds.includes(worker.id);

  // Never publicly expose private phone numbers unless there is a confirmed booking with permission
  const hasConfirmedContactPermission = Boolean(
    user &&
      bookings.some(
        (b) =>
          b.customerId === user.id &&
          b.workerUserId === worker.userId &&
          ['confirmed', 'in_progress', 'completion_requested'].includes(b.status) &&
          (b.callAllowed || b.whatsappAllowed)
      )
  );

  const handleMessage = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const convId = startConversation(
      { userId: user.id, name: user.fullName, role: user.activeRole },
      { userId: worker.userId, name: worker.fullName, role: 'worker' },
      worker.headline
    );
    navigate(`/messages/${convId}`);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 pb-28">
        {/* Profile Header */}
        <Card className="p-5 sm:p-7">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src={worker.avatarUrl}
                alt={worker.fullName}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-[18px] object-cover border border-[#E2E8F0]"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                    {worker.fullName}
                  </h1>
                  <AvailabilityBadge status={worker.availabilityStatus} />
                </div>
                <p className="text-base font-semibold text-[#64748B]">{worker.headline}</p>
                <VerificationBadge
                  mobileVerified={worker.mobileVerified}
                  identityVerified={worker.identityVerified}
                  skillVerified={worker.skillVerified}
                />
                <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-[#475569]">
                  <RatingDisplay rating={worker.averageRating} reviewCount={worker.totalReviews} />
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-4 w-4 text-[#2563EB]" />
                    {worker.completedJobsCount} completed jobs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#2563EB]" />
                    {worker.currentLocality}, {worker.currentCity} (Approx)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-stretch md:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleFavouriteWorker(worker.id)}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#2563EB] text-[#2563EB]' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  pushToast({ title: 'Profile link copied', variant: 'success' });
                }}
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>
        </Card>

        {/* Body Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-2">About the Worker</h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">{worker.bio}</p>
            </Card>

            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">Skills & Experience</h2>
              <div className="space-y-3">
                {worker.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div>
                      <p className="font-bold text-[#0F172A]">{skill.skillName}</p>
                      <p className="text-xs text-[#64748B] capitalize">
                        {skill.skillLevel} · {skill.experienceYears} years experience
                        {skill.ownTools ? ' · Brings own tools' : ''}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-extrabold text-[#0F172A]">
                        {formatCurrencyINR(skill.expectedDailyWage)}/day
                      </p>
                      {skill.negotiable && (
                        <span className="text-xs text-[#16A34A] font-medium">Negotiable</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {worker.portfolio.length > 0 && (
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-bold text-[#0F172A] mb-4">Work Portfolio</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {worker.portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[12px] overflow-hidden border border-[#E2E8F0]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-44 w-full object-cover"
                      />
                      <div className="p-3">
                        <p className="text-sm font-bold text-[#0F172A]">{item.title}</p>
                        {item.description && (
                          <p className="text-xs text-[#64748B] mt-0.5">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">
                Customer Reviews ({workerReviews.length})
              </h2>
              {workerReviews.length === 0 ? (
                <p className="text-sm text-[#64748B]">
                  Reviews are published only after verified completed bookings on WorkSetu.
                </p>
              ) : (
                <div className="space-y-3">
                  {workerReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC]"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-sm text-[#0F172A]">{rev.reviewerName}</p>
                        <Badge variant="orange">★ {rev.overallRating.toFixed(1)}</Badge>
                      </div>
                      <p className="mt-1.5 text-sm text-[#475569]">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Right Info Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            <Card className="p-5 space-y-3">
              <h3 className="font-bold text-[#0F172A]">Expected Wages</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#0F172A]">
                  {formatCurrencyINR(worker.expectedDailyWage)}
                </span>
                <span className="text-sm text-[#64748B]">/ day</span>
              </div>
              {worker.expectedHourlyWage && (
                <p className="text-xs text-[#64748B]">
                  Approx {formatCurrencyINR(worker.expectedHourlyWage)}/hour ·{' '}
                  {worker.negotiable ? 'Negotiable' : 'Fixed rate'}
                </p>
              )}
              <Button variant="primary" className="w-full" onClick={() => setHireOpen(true)}>
                Send Hiring Request
              </Button>
              <Button variant="outline" className="w-full" onClick={handleMessage}>
                <MessageSquare className="h-4 w-4" />
                Message Worker
              </Button>
            </Card>

            <Card className="p-5 space-y-3 text-sm">
              <h3 className="font-bold text-[#0F172A]">Languages & Tools</h3>
              <div className="flex flex-wrap gap-1.5">
                {worker.languages.map((lang) => (
                  <Badge key={lang} variant="blue">
                    {lang}
                  </Badge>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] space-y-2 text-[#475569]">
                <p className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#2563EB]" />
                  {worker.ownTools ? 'Brings own standard tools' : 'Site tools required'}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#2563EB]" />
                  Service areas: {worker.serviceAreas.join(', ')} (within {worker.willingDistanceKm} km)
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#2563EB]" />
                  Hours: {worker.preferredHours}
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  Work types: {worker.employmentTypes.join(', ')}
                </p>
              </div>
            </Card>

            <Card className="p-5 space-y-2 text-xs text-[#64748B]">
              <div className="flex items-center gap-2 text-[#0F172A] font-semibold">
                <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
                Privacy & Contact Policy
              </div>
              <p>
                Private mobile numbers are never displayed publicly. Direct Call and WhatsApp unlock
                only after a booking is confirmed with worker permission.
              </p>
              <Link to="/complaints" className="inline-block text-[#2563EB] font-semibold underline">
                Report a concern
              </Link>
            </Card>
          </div>
        </div>

        {similarWorkers.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-extrabold text-[#0F172A] mb-4">Similar Workers Nearby</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {similarWorkers.map((w) => (
                <WorkerCard key={w.id} worker={w} onHireClick={() => setHireOpen(true)} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-16 md:bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] px-4 py-3 shadow-elevated">
        <div className="mx-auto max-w-[1280px] flex items-center justify-between gap-2">
          <div className="hidden sm:block">
            <p className="text-sm font-bold text-[#0F172A]">{worker.fullName}</p>
            <p className="text-xs text-[#64748B]">
              {formatCurrencyINR(worker.expectedDailyWage)}/day · {worker.currentCity}
            </p>
          </div>
          <div className="flex flex-1 sm:flex-none items-center gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={handleMessage}>
              <MessageSquare className="h-4 w-4" />
              Message
            </Button>
            {hasConfirmedContactPermission && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    pushToast({
                      title: 'Calling permitted contact',
                      description: 'Available via confirmed booking details.',
                    })
                  }
                >
                  <Phone className="h-4 w-4" />
                  Call
                </Button>
              </>
            )}
            <Button variant="primary" size="sm" onClick={() => setHireOpen(true)}>
              Send Hiring Request
            </Button>
          </div>
        </div>
      </div>

      <HireWorkerModal worker={worker} open={hireOpen} onOpenChange={setHireOpen} />
    </AppShell>
  );
}
