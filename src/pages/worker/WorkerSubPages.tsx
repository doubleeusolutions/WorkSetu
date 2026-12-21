import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { BookingCard } from '@/components/common/BookingCard';
import { JobCard } from '@/components/common/JobCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { formatCurrencyINR } from '@/lib/utils';
import type { AvailabilityStatus, Booking, PaymentMethod } from '@/types';

export function WorkerSubPage({
  section,
}: {
  section:
    | 'profile'
    | 'jobs'
    | 'applications'
    | 'requests'
    | 'bookings'
    | 'availability'
    | 'earnings'
    | 'portfolio'
    | 'reviews'
    | 'verification';
}) {
  const navigate = useNavigate();
  const { user, addApprovedRole } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    workers,
    jobs,
    applications,
    hiringRequests,
    bookings,
    payments,
    reviews,
    attendance,
    upsertWorkerProfile,
    updateWorkerAvailability,
    updateApplicationStatus,
    respondHiringRequest,
    updateBookingStatus,
    recordPayment,
    submitReview,
    acknowledgeAttendance,
    startConversation,
  } = useMarketplaceStore();

  const worker = workers.find((w) => w.userId === user?.id) ?? workers[0];
  const [bioEdit, setBioEdit] = useState(worker?.bio || '');
  const [wageEdit, setWageEdit] = useState(worker?.expectedDailyWage || 900);
  const [portTitle, setPortTitle] = useState('');
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [docConsent, setDocConsent] = useState(false);

  if (!worker) return null;

  const myApps = applications.filter((a) => a.workerUserId === worker.userId);
  const myRequests = hiringRequests.filter((r) => r.workerUserId === worker.userId);
  const myBookings = bookings.filter((b) => b.workerUserId === worker.userId);
  const myPayments = payments.filter((p) => p.payeeId === worker.userId);
  const myReviews = reviews.filter((r) => r.revieweeId === worker.userId);
  const myAttendance = attendance.filter((a) => a.workerUserId === worker.userId);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#0F172A] capitalize">
            Worker {section}
          </h1>
          <Link to="/worker/dashboard">
            <Button variant="outline" size="sm">
              ← Back to Dashboard
            </Button>
          </Link>
        </div>

        {section === 'profile' && (
          <Card className="p-6 space-y-4 max-w-2xl">
            <div>
              <label className="block text-sm font-semibold mb-1">About / Bio</label>
              <Textarea rows={4} value={bioEdit} onChange={(e) => setBioEdit(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Expected Daily Wage (₹)</label>
              <Input
                type="number"
                value={wageEdit}
                onChange={(e) => setWageEdit(Number(e.target.value))}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  upsertWorkerProfile({
                    ...worker,
                    bio: bioEdit,
                    expectedDailyWage: wageEdit,
                  });
                  pushToast({ title: 'Worker profile updated', variant: 'success' });
                }}
              >
                Save Changes
              </Button>
              <Link to={`/workers/${worker.id}`}>
                <Button variant="outline">View Public Profile</Button>
              </Link>
              <Button
                variant="secondary"
                onClick={() => {
                  addApprovedRole('customer');
                  pushToast({ title: 'Customer role added to your account!', variant: 'success' });
                }}
              >
                Also Hire Workers (Add Customer Role)
              </Button>
            </div>
          </Card>
        )}

        {section === 'jobs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onApplyClick={(j) => navigate(`/jobs/${j.id}`)}
              />
            ))}
          </div>
        )}

        {section === 'applications' && (
          <div className="space-y-3">
            {myApps.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Browse nearby jobs and apply directly."
                actionLabel="Find Jobs"
                onAction={() => navigate('/jobs')}
              />
            ) : (
              myApps.map((app) => {
                const job = jobs.find((j) => j.id === app.jobId);
                return (
                  <Card key={app.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <Badge variant="blue">{app.status}</Badge>
                      <h3 className="font-bold text-[#0F172A] mt-1">{job?.title || 'Job'}</h3>
                      <p className="text-xs text-[#64748B]">
                        Proposed wage: {formatCurrencyINR(app.expectedWage)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/jobs/${app.jobId}`}>
                        <Button variant="outline" size="sm">View Job</Button>
                      </Link>
                      {app.status !== 'withdrawn' && app.status !== 'accepted' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => updateApplicationStatus(app.id, 'withdrawn')}
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {section === 'requests' && (
          <div className="space-y-3">
            {myRequests.length === 0 ? (
              <EmptyState
                title="No hiring requests"
                description="Customers can send you hiring requests from your public profile."
              />
            ) : (
              myRequests.map((req) => (
                <Card key={req.id} className="p-5 space-y-3">
                  <div className="flex justify-between">
                    <div>
                      <Badge variant="blue">{req.status}</Badge>
                      <h3 className="font-bold text-[#0F172A] mt-1">{req.title}</h3>
                      <p className="text-xs text-[#64748B]">
                        {req.customerName} · {req.approxLocation} · {req.startDate}
                      </p>
                    </div>
                    <p className="font-extrabold">{formatCurrencyINR(req.offeredWage)}/{req.wageUnit}</p>
                  </div>
                  {['pending', 'negotiating'].includes(req.status) && (
                    <div className="flex gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => {
                          const r = respondHiringRequest(req.id, 'accept');
                          pushToast({
                            title: r.ok ? 'Booking confirmed!' : r.error || 'Error',
                            variant: r.ok ? 'success' : 'error',
                          });
                        }}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => respondHiringRequest(req.id, 'decline')}
                      >
                        Decline
                      </Button>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        )}

        {section === 'bookings' && (
          <div className="space-y-4">
            {myBookings.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                viewerRole="worker"
                onStatusChange={(id, next) => {
                  updateBookingStatus(id, next);
                  pushToast({ title: `Booking marked ${next}`, variant: 'success' });
                }}
                onReviewClick={setReviewBooking}
                onMessageClick={(bk) => {
                  const cid = startConversation(
                    { userId: worker.userId, name: worker.fullName, role: 'worker' },
                    { userId: bk.customerId, name: bk.customerName, role: 'customer' },
                    bk.title
                  );
                  navigate(`/messages/${cid}`);
                }}
              />
            ))}

            {reviewBooking && (
              <Card className="p-5 space-y-3 border-[#2563EB]">
                <h3 className="font-bold text-[#0F172A]">
                  Review Customer: {reviewBooking.customerName}
                </h3>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className={`px-3 py-1.5 rounded-lg border font-bold ${
                        reviewRating >= n ? 'bg-[#F97316] text-white border-[#F97316]' : 'bg-white'
                      }`}
                    >
                      ★ {n}
                    </button>
                  ))}
                </div>
                <Textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Comment on payment reliability, respect & work conditions..."
                />
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const res = submitReview({
                        bookingId: reviewBooking.id,
                        reviewerId: worker.userId,
                        reviewerName: worker.fullName,
                        revieweeId: reviewBooking.customerId,
                        revieweeName: reviewBooking.customerName,
                        reviewerRole: 'worker',
                        overallRating: reviewRating,
                        criteriaScores: { paymentReliability: reviewRating, respect: reviewRating },
                        comment: reviewComment,
                      });
                      pushToast({
                        title: res.ok ? 'Review submitted!' : res.error || 'Error',
                        variant: res.ok ? 'success' : 'error',
                      });
                      setReviewBooking(null);
                    }}
                  >
                    Submit Review
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setReviewBooking(null)}>
                    Cancel
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}

        {section === 'availability' && (
          <Card className="p-6 space-y-4 max-w-xl">
            <h2 className="font-bold text-[#0F172A]">Set Current Availability</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['available', 'busy', 'unavailable'] as AvailabilityStatus[]).map((st) => (
                <Button
                  key={st}
                  variant={worker.availabilityStatus === st ? 'primary' : 'outline'}
                  onClick={() => {
                    updateWorkerAvailability(worker.id, st);
                    pushToast({ title: `Updated to ${st}`, variant: 'success' });
                  }}
                >
                  {st}
                </Button>
              ))}
            </div>
          </Card>
        )}

        {section === 'earnings' && (
          <div className="space-y-4">
            {myPayments.map((p) => (
              <Card key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <Badge variant={p.status === 'payment_confirmed' ? 'green' : 'orange'}>
                    {p.status}
                  </Badge>
                  <p className="font-bold text-[#0F172A] mt-1">
                    Booking {p.bookingCode} · From {p.payerName}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    Agreed: {formatCurrencyINR(p.agreedAmount)} · Paid:{' '}
                    {formatCurrencyINR(p.amountPaid)} · Balance:{' '}
                    {formatCurrencyINR(Math.max(0, p.agreedAmount - p.amountPaid))}
                  </p>
                </div>
                {!p.payeeAcknowledged && (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => {
                      recordPayment(p.id, 'payee', p.agreedAmount, p.paymentMethod as PaymentMethod);
                      pushToast({ title: 'Payment receipt acknowledged', variant: 'success' });
                    }}
                  >
                    Acknowledge Receipt
                  </Button>
                )}
              </Card>
            ))}

            {myAttendance.length > 0 && (
              <Card className="p-5 space-y-3">
                <h2 className="font-bold text-[#0F172A]">Contractor Attendance Log</h2>
                {myAttendance.map((att) => (
                  <div key={att.id} className="flex items-center justify-between text-sm border-b pb-2">
                    <span>
                      {att.workDate} · <strong>{att.status}</strong> ({att.hoursWorked} hrs)
                    </span>
                    {att.workerAcknowledged ? (
                      <Badge variant="green">Acknowledged</Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => acknowledgeAttendance(att.id)}>
                        Confirm Attendance
                      </Button>
                    )}
                  </div>
                ))}
              </Card>
            )}
          </div>
        )}

        {section === 'portfolio' && (
          <div className="space-y-4">
            <Card className="p-5 flex gap-2 max-w-xl">
              <Input
                value={portTitle}
                onChange={(e) => setPortTitle(e.target.value)}
                placeholder="Work sample title (e.g. Brick arch & plastering)"
              />
              <Button
                variant="primary"
                onClick={() => {
                  if (!portTitle.trim()) return;
                  upsertWorkerProfile({
                    ...worker,
                    portfolio: [
                      {
                        id: `port-${Date.now()}`,
                        title: portTitle.trim(),
                        imageUrl: '/images/worker-mason.jpg',
                      },
                      ...worker.portfolio,
                    ],
                  });
                  setPortTitle('');
                  pushToast({ title: 'Portfolio item added', variant: 'success' });
                }}
              >
                Add Sample
              </Button>
            </Card>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {worker.portfolio.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
                  <div className="p-3 font-bold text-sm">{item.title}</div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {section === 'reviews' && (
          <div className="space-y-3">
            {myReviews.length === 0 ? (
              <EmptyState title="No reviews yet" description="Complete bookings to earn reviews." />
            ) : (
              myReviews.map((r) => (
                <Card key={r.id} className="p-4">
                  <div className="flex justify-between">
                    <span className="font-bold text-sm">{r.reviewerName}</span>
                    <Badge variant="orange">★ {r.overallRating.toFixed(1)}</Badge>
                  </div>
                  <p className="text-sm text-[#475569] mt-1">{r.comment}</p>
                </Card>
              ))
            )}
          </div>
        )}

        {section === 'verification' && (
          <Card className="p-6 space-y-4 max-w-2xl">
            <div className="flex items-center gap-2 text-[#16A34A] font-bold">
              <CheckCircle2 className="h-5 w-5" /> Mobile Number Verified (+91 OTP)
            </div>
            <div className="rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3 text-sm">
              <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                Optional Identity & Skill Document Submission
              </div>
              <p className="text-xs text-[#64748B]">
                Documents are stored in the private `verification-documents` storage bucket and
                visible only to authorized WorkSetu admins.
              </p>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={docConsent}
                  onChange={(e) => setDocConsent(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                I consent to optional document verification.
              </label>
              <Button
                variant="outline"
                disabled={!docConsent}
                onClick={() =>
                  pushToast({
                    title: 'Verification request queued',
                    description: 'An admin will review your document.',
                    variant: 'success',
                  })
                }
              >
                <Upload className="h-4 w-4" /> Submit Verification Request
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
