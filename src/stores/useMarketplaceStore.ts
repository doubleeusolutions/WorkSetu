import { create } from 'zustand';
import {
  CATEGORIES,
  DEMO_APPLICATIONS,
  DEMO_ATTENDANCE,
  DEMO_AUDIT_LOGS,
  DEMO_BOOKINGS,
  DEMO_COMPLAINTS,
  DEMO_CONTRACTORS,
  DEMO_CONVERSATIONS,
  DEMO_CUSTOMERS,
  DEMO_HIRING_REQUESTS,
  DEMO_JOBS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_PAYMENTS,
  DEMO_PROJECTS,
  DEMO_REVIEWS,
  DEMO_VERIFICATION_REQUESTS,
  DEMO_WORKERS,
} from '@/data/demoSeed';
import type {
  AppNotification,
  AttendanceRecord,
  AuditLogEntry,
  AvailabilityStatus,
  Booking,
  BookingStatus,
  Category,
  ChatMessage,
  Complaint,
  ContractorProfile,
  ContractorProject,
  Conversation,
  CustomerProfile,
  HiringRequest,
  JobApplication,
  JobPosting,
  PaymentMethod,
  PaymentRecord,
  Review,
  VerificationRequest,
  WorkerProfile,
} from '@/types';
import { ENV, isSupabaseConfigured } from '@/lib/env';

interface MarketplaceState {
  categories: Category[];
  workers: WorkerProfile[];
  customers: CustomerProfile[];
  contractors: ContractorProfile[];
  jobs: JobPosting[];
  applications: JobApplication[];
  hiringRequests: HiringRequest[];
  bookings: Booking[];
  payments: PaymentRecord[];
  reviews: Review[];
  projects: ContractorProject[];
  attendance: AttendanceRecord[];
  conversations: Conversation[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  verificationRequests: VerificationRequest[];
  complaints: Complaint[];
  auditLogs: AuditLogEntry[];
  favouriteWorkerIds: string[];
  savedJobIds: string[];
  blockedUserIds: string[];

  // Actions
  toggleFavouriteWorker: (workerId: string) => void;
  toggleSavedJob: (jobId: string) => void;
  updateWorkerAvailability: (workerId: string, status: AvailabilityStatus, availableFrom?: string) => void;
  upsertWorkerProfile: (profile: WorkerProfile) => void;
  createJob: (job: Omit<JobPosting, 'id' | 'createdAt' | 'workersHired'>) => JobPosting;
  updateJobStatus: (jobId: string, status: JobPosting['status']) => void;
  applyToJob: (payload: Omit<JobApplication, 'id' | 'createdAt' | 'status'>) => { ok: boolean; error?: string };
  updateApplicationStatus: (appId: string, status: JobApplication['status']) => void;
  sendHiringRequest: (req: Omit<HiringRequest, 'id' | 'createdAt' | 'status' | 'negotiationHistory'>) => HiringRequest;
  respondHiringRequest: (reqId: string, action: 'accept' | 'decline' | 'negotiate', proposedWage?: number, note?: string, senderId?: string, senderName?: string) => { ok: boolean; error?: string };
  updateBookingStatus: (bookingId: string, nextStatus: BookingStatus, reason?: string) => { ok: boolean; error?: string };
  recordPayment: (paymentId: string, actor: 'payer' | 'payee', amountPaid: number, method: PaymentMethod, refNote?: string) => void;
  submitReview: (review: Omit<Review, 'id' | 'createdAt' | 'isFlagged' | 'moderationStatus'>) => { ok: boolean; error?: string };
  sendMessage: (conversationId: string, senderId: string, senderName: string, body: string, quickTemplateKey?: string) => void;
  startConversation: (participantA: { userId: string; name: string; role: string }, participantB: { userId: string; name: string; role: string }, contextTitle?: string) => string;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  blockUser: (userId: string) => void;
  submitComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => void;
  resolveComplaint: (id: string, status: Complaint['status'], notes: string, adminName: string) => void;
  reviewVerification: (id: string, status: 'approved' | 'rejected', reason: string, adminName: string) => void;
  markAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  acknowledgeAttendance: (id: string) => void;
  createProject: (project: Omit<ContractorProject, 'id'>) => void;
  toggleCategory: (slug: string, name: string) => void;
}

const seedActive = ENV.enableDemoMode || !isSupabaseConfigured;

export const useMarketplaceStore = create<MarketplaceState>((set, get) => ({
  categories: CATEGORIES,
  workers: seedActive ? DEMO_WORKERS : [],
  customers: seedActive ? DEMO_CUSTOMERS : [],
  contractors: seedActive ? DEMO_CONTRACTORS : [],
  jobs: seedActive ? DEMO_JOBS : [],
  applications: seedActive ? DEMO_APPLICATIONS : [],
  hiringRequests: seedActive ? DEMO_HIRING_REQUESTS : [],
  bookings: seedActive ? DEMO_BOOKINGS : [],
  payments: seedActive ? DEMO_PAYMENTS : [],
  reviews: seedActive ? DEMO_REVIEWS : [],
  projects: seedActive ? DEMO_PROJECTS : [],
  attendance: seedActive ? DEMO_ATTENDANCE : [],
  conversations: seedActive ? DEMO_CONVERSATIONS : [],
  messages: seedActive ? DEMO_MESSAGES : [],
  notifications: seedActive ? DEMO_NOTIFICATIONS : [],
  verificationRequests: seedActive ? DEMO_VERIFICATION_REQUESTS : [],
  complaints: seedActive ? DEMO_COMPLAINTS : [],
  auditLogs: seedActive ? DEMO_AUDIT_LOGS : [],
  favouriteWorkerIds: ['worker-2'],
  savedJobIds: ['job-1'],
  blockedUserIds: [],

  toggleFavouriteWorker: (workerId) =>
    set((s) => ({
      favouriteWorkerIds: s.favouriteWorkerIds.includes(workerId)
        ? s.favouriteWorkerIds.filter((id) => id !== workerId)
        : [...s.favouriteWorkerIds, workerId],
    })),

  toggleSavedJob: (jobId) =>
    set((s) => ({
      savedJobIds: s.savedJobIds.includes(jobId)
        ? s.savedJobIds.filter((id) => id !== jobId)
        : [...s.savedJobIds, jobId],
    })),

  updateWorkerAvailability: (workerId, status, availableFrom) =>
    set((s) => ({
      workers: s.workers.map((w) =>
        w.id === workerId || w.userId === workerId
          ? { ...w, availabilityStatus: status, availableFrom }
          : w
      ),
    })),

  upsertWorkerProfile: (profile) =>
    set((s) => {
      const exists = s.workers.some((w) => w.userId === profile.userId || w.id === profile.id);
      return {
        workers: exists
          ? s.workers.map((w) => (w.userId === profile.userId || w.id === profile.id ? profile : w))
          : [profile, ...s.workers],
      };
    }),

  createJob: (jobInput) => {
    const newJob: JobPosting = {
      ...jobInput,
      id: `job-${Date.now()}`,
      workersHired: 0,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ jobs: [newJob, ...s.jobs] }));
    return newJob;
  },

  updateJobStatus: (jobId, status) =>
    set((s) => ({
      jobs: s.jobs.map((j) => (j.id === jobId ? { ...j, status } : j)),
    })),

  applyToJob: (payload) => {
    const existing = get().applications.find(
      (a) => a.jobId === payload.jobId && a.workerUserId === payload.workerUserId && a.status !== 'withdrawn'
    );
    if (existing) {
      return { ok: false, error: 'You have already applied to this job.' };
    }
    const app: JobApplication = {
      ...payload,
      id: `app-${Date.now()}`,
      status: 'applied',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ applications: [app, ...s.applications] }));
    return { ok: true };
  },

  updateApplicationStatus: (appId, status) => {
    const app = get().applications.find((a) => a.id === appId);
    if (!app) return;
    set((s) => ({
      applications: s.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
    }));
    if (status === 'accepted') {
      const job = get().jobs.find((j) => j.id === app.jobId);
      if (job && job.workersHired < job.workersNeeded) {
        const bookingId = `book-${Date.now()}`;
        const bookingCode = `WS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        const newBooking: Booking = {
          id: bookingId,
          bookingCode,
          jobId: job.id,
          projectId: job.projectId,
          customerId: job.employerId,
          customerName: job.employerName,
          workerId: app.workerId,
          workerUserId: app.workerUserId,
          workerName: app.workerName,
          workerProfession: app.workerHeadline,
          title: job.title,
          approxLocation: `${job.locality}, ${job.city}`,
          status: 'confirmed',
          agreedWage: app.expectedWage,
          wageUnit: job.compensationType,
          startDate: job.startDate,
          endDate: job.endDate,
          workingHours: job.workingHours,
          agreedSnapshot: {
            title: job.title,
            approxLocation: `${job.locality}, ${job.city}`,
            agreedWage: app.expectedWage,
            wageUnit: job.compensationType,
            workingHours: job.workingHours,
            startDate: job.startDate,
            endDate: job.endDate,
            foodProvided: job.foodProvided,
            accommodationProvided: job.accommodationProvided,
            transportProvided: job.transportProvided,
            agreedAt: new Date().toISOString(),
          },
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          bookings: [newBooking, ...s.bookings],
          jobs: s.jobs.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  workersHired: j.workersHired + 1,
                  status: j.workersHired + 1 >= j.workersNeeded ? 'filled' : j.status,
                }
              : j
          ),
          payments: [
            {
              id: `pay-${Date.now()}`,
              bookingId,
              bookingCode,
              payerId: job.employerId,
              payerName: job.employerName,
              payeeId: app.workerUserId,
              payeeName: app.workerName,
              agreedAmount: app.expectedWage,
              amountPaid: 0,
              paymentMethod: 'upi',
              status: 'pending',
              payerAcknowledged: false,
              payeeAcknowledged: false,
              updatedAt: new Date().toISOString(),
            },
            ...s.payments,
          ],
        }));
      }
    }
  },

  sendHiringRequest: (reqInput) => {
    const newReq: HiringRequest = {
      ...reqInput,
      id: `hr-${Date.now()}`,
      status: 'pending',
      negotiationHistory: [],
      createdAt: new Date().toISOString(),
    };
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      userId: reqInput.workerUserId,
      type: 'hiring_request',
      title: 'New Hiring Request',
      body: `${reqInput.customerName} invited you for "${reqInput.title}" (₹${reqInput.offeredWage}/${reqInput.wageUnit}).`,
      actionUrl: '/worker/requests',
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      hiringRequests: [newReq, ...s.hiringRequests],
      notifications: [notif, ...s.notifications],
    }));
    return newReq;
  },

  respondHiringRequest: (reqId, action, proposedWage, note, senderId, senderName) => {
    const req = get().hiringRequests.find((r) => r.id === reqId);
    if (!req) return { ok: false, error: 'Hiring request not found.' };

    if (action === 'decline') {
      set((s) => ({
        hiringRequests: s.hiringRequests.map((r) =>
          r.id === reqId ? { ...r, status: 'declined' } : r
        ),
      }));
      return { ok: true };
    }

    if (action === 'negotiate' && proposedWage) {
      set((s) => ({
        hiringRequests: s.hiringRequests.map((r) =>
          r.id === reqId
            ? {
                ...r,
                status: 'negotiating',
                offeredWage: proposedWage,
                negotiationHistory: [
                  ...r.negotiationHistory,
                  {
                    id: `neg-${Date.now()}`,
                    senderId: senderId || r.workerUserId,
                    senderName: senderName || r.workerName,
                    proposedWage,
                    notes: note || 'Proposed revised wage',
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : r
        ),
      }));
      return { ok: true };
    }

    // Prevent double booking for overlapping confirmed dates
    const hasConflict = get().bookings.some(
      (b) =>
        b.workerUserId === req.workerUserId &&
        (b.status === 'confirmed' || b.status === 'in_progress') &&
        b.startDate === req.startDate
    );
    if (hasConflict) {
      return { ok: false, error: 'Conflicting confirmed booking exists on this start date.' };
    }

    const bookingId = `book-${Date.now()}`;
    const bookingCode = `WS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const worker = get().workers.find((w) => w.id === req.workerId || w.userId === req.workerUserId);
    const newBooking: Booking = {
      id: bookingId,
      bookingCode,
      hiringRequestId: req.id,
      jobId: req.jobId,
      projectId: req.projectId,
      customerId: req.customerId,
      customerName: req.customerName,
      workerId: req.workerId,
      workerUserId: req.workerUserId,
      workerName: req.workerName,
      workerProfession: worker?.headline ?? 'Skilled Worker',
      title: req.title,
      approxLocation: req.approxLocation,
      status: 'confirmed',
      agreedWage: req.offeredWage,
      wageUnit: req.wageUnit,
      startDate: req.startDate,
      endDate: req.endDate,
      workingHours: req.workingHours,
      agreedSnapshot: {
        title: req.title,
        approxLocation: req.approxLocation,
        agreedWage: req.offeredWage,
        wageUnit: req.wageUnit,
        workingHours: req.workingHours,
        startDate: req.startDate,
        endDate: req.endDate,
        foodProvided: req.foodProvided,
        accommodationProvided: req.accommodationProvided,
        transportProvided: req.transportProvided,
        agreedAt: new Date().toISOString(),
      },
      callAllowed: true,
      whatsappAllowed: true,
      createdAt: new Date().toISOString(),
    };

    set((s) => ({
      hiringRequests: s.hiringRequests.map((r) =>
        r.id === reqId ? { ...r, status: 'accepted' } : r
      ),
      bookings: [newBooking, ...s.bookings],
      payments: [
        {
          id: `pay-${Date.now()}`,
          bookingId,
          bookingCode,
          payerId: req.customerId,
          payerName: req.customerName,
          payeeId: req.workerUserId,
          payeeName: req.workerName,
          agreedAmount: req.offeredWage,
          amountPaid: 0,
          paymentMethod: 'upi',
          status: 'pending',
          payerAcknowledged: false,
          payeeAcknowledged: false,
          updatedAt: new Date().toISOString(),
        },
        ...s.payments,
      ],
    }));

    return { ok: true };
  },

  updateBookingStatus: (bookingId, nextStatus, reason) => {
    const booking = get().bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Booking not found' };
    set((s) => ({
      bookings: s.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: nextStatus,
              cancellationReason: nextStatus === 'cancelled' ? reason : b.cancellationReason,
              disputeReason: nextStatus === 'disputed' ? reason : b.disputeReason,
            }
          : b
      ),
      workers:
        nextStatus === 'completed'
          ? s.workers.map((w) =>
              w.userId === booking.workerUserId
                ? { ...w, completedJobsCount: w.completedJobsCount + 1 }
                : w
            )
          : s.workers,
    }));
    return { ok: true };
  },

  recordPayment: (paymentId, actor, amountPaid, method, refNote) =>
    set((s) => ({
      payments: s.payments.map((p) => {
        if (p.id !== paymentId) return p;
        const payerAck = actor === 'payer' ? true : p.payerAcknowledged;
        const payeeAck = actor === 'payee' ? true : p.payeeAcknowledged;
        const nextAmount = Math.max(p.amountPaid, amountPaid);
        // Never mark payment as confirmed solely because one party claims to have paid
        let status: PaymentRecord['status'] = 'payment_reported';
        if (payerAck && payeeAck) {
          status = nextAmount >= p.agreedAmount ? 'payment_confirmed' : 'partially_paid';
        }
        return {
          ...p,
          amountPaid: nextAmount,
          paymentMethod: method,
          referenceNote: refNote ?? p.referenceNote,
          payerAcknowledged: payerAck,
          payeeAcknowledged: payeeAck,
          status,
          paymentDate: new Date().toISOString().slice(0, 10),
          updatedAt: new Date().toISOString(),
        };
      }),
    })),

  submitReview: (revInput) => {
    if (revInput.reviewerId === revInput.revieweeId) {
      return { ok: false, error: 'Self-reviews are not allowed.' };
    }
    const booking = get().bookings.find((b) => b.id === revInput.bookingId);
    if (!booking || booking.status !== 'completed') {
      return { ok: false, error: 'Reviews can only be submitted after a completed booking.' };
    }
    const duplicate = get().reviews.some(
      (r) => r.bookingId === revInput.bookingId && r.reviewerId === revInput.reviewerId
    );
    if (duplicate) {
      return { ok: false, error: 'You have already reviewed this completed booking.' };
    }
    const newReview: Review = {
      ...revInput,
      id: `rev-${Date.now()}`,
      isFlagged: false,
      moderationStatus: 'published',
      createdAt: new Date().toISOString(),
    };
    set((s) => {
      const updatedReviews = [newReview, ...s.reviews];
      const targetReviews = updatedReviews.filter(
        (r) => r.revieweeId === revInput.revieweeId && r.moderationStatus === 'published'
      );
      const avg =
        Math.round(
          (targetReviews.reduce((acc, r) => acc + r.overallRating, 0) / targetReviews.length) * 10
        ) / 10;
      return {
        reviews: updatedReviews,
        workers: s.workers.map((w) =>
          w.userId === revInput.revieweeId
            ? { ...w, averageRating: avg, totalReviews: targetReviews.length }
            : w
        ),
      };
    });
    return { ok: true };
  },

  sendMessage: (conversationId, senderId, senderName, body, quickTemplateKey) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId,
      senderName,
      messageType: 'text',
      body,
      quickTemplateKey,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({
      messages: [...s.messages, newMsg],
      conversations: s.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, lastMessageText: body, lastMessageAt: newMsg.createdAt }
          : c
      ),
    }));
  },

  startConversation: (participantA, participantB, contextTitle) => {
    const existing = get().conversations.find(
      (c) =>
        c.participants.some((p) => p.userId === participantA.userId) &&
        c.participants.some((p) => p.userId === participantB.userId)
    );
    if (existing) return existing.id;
    const id = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id,
      contextTitle,
      participants: [participantA, participantB],
      unreadCount: 0,
      lastMessageText: 'Conversation started',
      lastMessageAt: new Date().toISOString(),
    };
    set((s) => ({ conversations: [newConv, ...s.conversations] }));
    return id;
  },

  markNotificationRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    })),

  markAllNotificationsRead: (userId) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.userId === userId ? { ...n, isRead: true } : n
      ),
    })),

  blockUser: (userId) =>
    set((s) => ({
      blockedUserIds: s.blockedUserIds.includes(userId)
        ? s.blockedUserIds
        : [...s.blockedUserIds, userId],
    })),

  submitComplaint: (comp) =>
    set((s) => ({
      complaints: [
        {
          ...comp,
          id: `comp-${Date.now()}`,
          status: 'open',
          createdAt: new Date().toISOString(),
        },
        ...s.complaints,
      ],
    })),

  resolveComplaint: (id, status, notes, adminName) =>
    set((s) => ({
      complaints: s.complaints.map((c) =>
        c.id === id ? { ...c, status, resolutionNotes: notes } : c
      ),
      auditLogs: [
        {
          id: `audit-${Date.now()}`,
          adminName,
          action: `COMPLAINT_${status.toUpperCase()}`,
          targetTable: 'workset_complaints',
          details: notes || `Updated complaint ${id} to ${status}`,
          createdAt: new Date().toISOString(),
        },
        ...s.auditLogs,
      ],
    })),

  reviewVerification: (id, status, reason, adminName) =>
    set((s) => {
      const target = s.verificationRequests.find((v) => v.id === id);
      return {
        verificationRequests: s.verificationRequests.map((v) =>
          v.id === id ? { ...v, status, rejectionReason: reason || undefined } : v
        ),
        workers:
          status === 'approved' && target
            ? s.workers.map((w) =>
                w.userId === target.userId
                  ? {
                      ...w,
                      identityVerified: target.verificationType === 'identity' ? true : w.identityVerified,
                      skillVerified: target.verificationType === 'skill' ? true : w.skillVerified,
                    }
                  : w
              )
            : s.workers,
        auditLogs: [
          {
            id: `audit-${Date.now()}`,
            adminName,
            action: `VERIFICATION_${status.toUpperCase()}`,
            targetTable: 'workset_verification_requests',
            details: `${status} ${target?.verificationType ?? ''} verification for ${target?.userName ?? id}${reason ? `: ${reason}` : ''}`,
            createdAt: new Date().toISOString(),
          },
          ...s.auditLogs,
        ],
      };
    }),

  markAttendance: (rec) =>
    set((s) => ({
      attendance: [{ ...rec, id: `att-${Date.now()}` }, ...s.attendance],
    })),

  acknowledgeAttendance: (id) =>
    set((s) => ({
      attendance: s.attendance.map((a) =>
        a.id === id ? { ...a, workerAcknowledged: true } : a
      ),
    })),

  createProject: (project) =>
    set((s) => ({
      projects: [{ ...project, id: `proj-${Date.now()}` }, ...s.projects],
    })),

  toggleCategory: (slug, name) =>
    set((s) => {
      const exists = s.categories.some((c) => c.slug === slug);
      if (exists) return s;
      return {
        categories: [
          ...s.categories,
          {
            id: `cat-${Date.now()}`,
            slug,
            name,
            iconName: 'Wrench',
            description: `${name} services`,
            sortOrder: s.categories.length + 1,
          },
        ],
      };
    }),
}));
