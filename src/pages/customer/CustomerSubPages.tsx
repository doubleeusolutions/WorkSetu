import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Input';
import { BookingCard } from '@/components/common/BookingCard';
import { WorkerCard } from '@/components/common/WorkerCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { formatCurrencyINR } from '@/lib/utils';
import type { Booking, PaymentMethod } from '@/types';

export function CustomerSubPage({
  section,
}: {
  section: 'my-jobs' | 'applicants' | 'bookings' | 'favourites' | 'profile';
}) {
  const navigate = useNavigate();
  const { user, addApprovedRole } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    jobs,
    applications,
    bookings,
    payments,
    workers,
    favouriteWorkerIds,
    toggleFavouriteWorker,
    updateJobStatus,
    updateApplicationStatus,
    updateBookingStatus,
    recordPayment,
    submitReview,
    startConversation,
  } = useMarketplaceStore();

  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const myJobs = jobs.filter(
    (j) => !user || j.employerId === user.id || j.employerId === 'demo-customer-user-1'
  );
  const myBookings = bookings.filter(
    (b) => !user || b.customerId === user.id || b.customerId === 'demo-customer-user-1'
  );
  const savedWorkers = workers.filter((w) => favouriteWorkerIds.includes(w.id));

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#0F172A] capitalize">
            {section.replace('-', ' ')}
          </h1>
          <div className="flex gap-2">
            <Link to="/customer/post-job">
              <Button variant="primary" size="sm">Post a Job</Button>
            </Link>
            <Link to="/customer/dashboard">
              <Button variant="outline" size="sm">← Dashboard</Button>
            </Link>
          </div>
        </div>

        {section === 'my-jobs' && (
          <div className="space-y-4">
            {myJobs.map((job) => (
              <Card key={job.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex gap-2 items-center">
                    <Badge variant={job.status === 'published' ? 'green' : 'gray'}>{job.status}</Badge>
                    <span className="text-xs text-[#64748B]">{job.workersHired}/{job.workersNeeded} hired</span>
                  </div>
                  <h3 className="font-bold text-[#0F172A] mt-1">{job.title}</h3>
                  <p className="text-xs text-[#64748B]">{job.locality}, {job.city} · {formatCurrencyINR(job.wageAmount)}/{job.compensationType}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/customer/applicants">
                    <Button variant="secondary" size="sm">View Applicants</Button>
                  </Link>
                  {job.status === 'published' ? (
                    <Button variant="outline" size="sm" onClick={() => updateJobStatus(job.id, 'paused')}>
                      Pause
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => updateJobStatus(job.id, 'published')}>
                      Publish
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => updateJobStatus(job.id, 'closed')}>
                    Close
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {section === 'applicants' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <EmptyState title="No applicants yet" description="Applications to your posted jobs will appear here." />
            ) : (
              applications.map((app) => {
                const job = jobs.find((j) => j.id === app.jobId);
                return (
                  <Card key={app.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <img src={app.workerAvatar} alt={app.workerName} className="h-14 w-14 rounded-[12px] object-cover" />
                      <div>
                        <Badge variant="blue">{app.status}</Badge>
                        <h3 className="font-bold text-[#0F172A] mt-1">{app.workerName}</h3>
                        <p className="text-xs text-[#64748B]">
                          {app.workerHeadline} · ★ {app.workerRating} · Applied for: {job?.title}
                        </p>
                        <p className="text-sm text-[#475569] mt-1">{app.introduction}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm mr-2">
                        Expected: {formatCurrencyINR(app.expectedWage)}
                      </span>
                      <Button variant="outline" size="sm" onClick={() => updateApplicationStatus(app.id, 'shortlisted')}>
                        Shortlist
                      </Button>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => {
                          updateApplicationStatus(app.id, 'accepted');
                          pushToast({ title: `${app.workerName} hired & booking confirmed!`, variant: 'success' });
                        }}
                      >
                        Accept & Hire
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => updateApplicationStatus(app.id, 'rejected')}>
                        Reject
                      </Button>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {section === 'bookings' && (
          <div className="space-y-4">
            {myBookings.map((b) => {
              const payment = payments.find((p) => p.bookingId === b.id);
              return (
                <div key={b.id} className="space-y-2">
                  <BookingCard
                    booking={b}
                    viewerRole="customer"
                    onStatusChange={(id, next) => {
                      updateBookingStatus(id, next);
                      pushToast({ title: `Booking updated to ${next}`, variant: 'success' });
                    }}
                    onReviewClick={setReviewTarget}
                    onMessageClick={(bk) => {
                      const cid = startConversation(
                        { userId: bk.customerId, name: bk.customerName, role: 'customer' },
                        { userId: bk.workerUserId, name: bk.workerName, role: 'worker' },
                        bk.title
                      );
                      navigate(`/messages/${cid}`);
                    }}
                  />
                  {payment && (
                    <Card className="p-4 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <span className="font-semibold">Payment ({payment.status}):</span> Agreed{' '}
                        {formatCurrencyINR(payment.agreedAmount)} · Paid{' '}
                        {formatCurrencyINR(payment.amountPaid)}
                      </div>
                      {!payment.payerAcknowledged && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            recordPayment(payment.id, 'payer', payment.agreedAmount, 'upi' as PaymentMethod, 'UPI Direct');
                            pushToast({ title: 'Payment reported. Waiting for worker confirmation.', variant: 'success' });
                          }}
                        >
                          Report UPI / Cash Paid
                        </Button>
                      )}
                    </Card>
                  )}
                </div>
              );
            })}

            {reviewTarget && (
              <Card className="p-5 space-y-3 border-[#2563EB]">
                <h3 className="font-bold">Review Worker: {reviewTarget.workerName}</h3>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`px-3 py-1.5 rounded-lg border font-bold ${
                        rating >= n ? 'bg-[#F97316] text-white border-[#F97316]' : 'bg-white'
                      }`}
                    >
                      ★ {n}
                    </button>
                  ))}
                </div>
                <Textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share work quality, punctuality & communication feedback..."
                />
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const res = submitReview({
                        bookingId: reviewTarget.id,
                        reviewerId: reviewTarget.customerId,
                        reviewerName: reviewTarget.customerName,
                        revieweeId: reviewTarget.workerUserId,
                        revieweeName: reviewTarget.workerName,
                        reviewerRole: 'customer',
                        overallRating: rating,
                        criteriaScores: { workQuality: rating, punctuality: rating },
                        comment,
                      });
                      pushToast({
                        title: res.ok ? 'Review published!' : res.error || 'Error',
                        variant: res.ok ? 'success' : 'error',
                      });
                      setReviewTarget(null);
                    }}
                  >
                    Submit Review
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setReviewTarget(null)}>
                    Cancel
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}

        {section === 'favourites' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedWorkers.length === 0 ? (
              <EmptyState title="No saved workers" description="Tap the bookmark icon on any worker card to save them here." />
            ) : (
              savedWorkers.map((w) => (
                <WorkerCard
                  key={w.id}
                  worker={w}
                  isSaved
                  onToggleSave={toggleFavouriteWorker}
                  onHireClick={() => navigate(`/workers/${w.id}`)}
                />
              ))
            )}
          </div>
        )}

        {section === 'profile' && (
          <Card className="p-6 max-w-xl space-y-4">
            <h2 className="font-bold text-lg">{user?.fullName || 'Customer Account'}</h2>
            <p className="text-sm text-[#64748B]">Active Role: {user?.activeRole || 'customer'}</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  addApprovedRole('worker');
                  pushToast({ title: 'Worker role enabled on this account!', variant: 'success' });
                  navigate('/onboarding/worker');
                }}
              >
                Register as Worker Too
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  addApprovedRole('contractor');
                  pushToast({ title: 'Contractor role enabled!', variant: 'success' });
                  navigate('/onboarding/contractor');
                }}
              >
                Switch to Contractor Setup
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
