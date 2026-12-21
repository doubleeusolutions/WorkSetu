export type LanguageCode = 'en' | 'ml' | 'hi' | 'bn' | 'or' | 'ta';

export type UserRole = 'worker' | 'customer' | 'contractor' | 'admin';

export type AvailabilityStatus = 'available' | 'busy' | 'unavailable';

export type SkillLevel = 'beginner' | 'intermediate' | 'experienced' | 'expert';

export type EmploymentType = 'daily' | 'hourly' | 'weekly' | 'monthly' | 'permanent' | 'contract';

export type BookingStatus =
  | 'pending'
  | 'negotiating'
  | 'confirmed'
  | 'in_progress'
  | 'completion_requested'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export type ApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'negotiating'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

export type PaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'gateway_pending';

export type PaymentStatus =
  | 'pending'
  | 'partially_paid'
  | 'payment_reported'
  | 'payment_confirmed'
  | 'disputed';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface LocationInfo {
  id: string;
  state: string;
  district: string;
  city: string;
  locality: string;
  pincode: string;
  approxLat: number;
  approxLng: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  iconName: string;
  description: string;
  sortOrder: number;
}

export interface WorkerSkill {
  id: string;
  skillName: string;
  categorySlug: string;
  experienceYears: number;
  skillLevel: SkillLevel;
  expectedHourlyWage?: number;
  expectedDailyWage: number;
  negotiable: boolean;
  ownTools: boolean;
  isPrimary?: boolean;
}

export interface WorkerPortfolioItem {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
}

export interface WorkerProfile {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl: string;
  headline: string;
  bio: string;
  primaryCategorySlug: string;
  skills: WorkerSkill[];
  experienceYears: number;
  expectedDailyWage: number;
  expectedHourlyWage?: number;
  negotiable: boolean;
  ownTools: boolean;
  languages: string[];
  preferredLanguage: LanguageCode;
  availabilityStatus: AvailabilityStatus;
  availableFrom?: string;
  availableDays: string[];
  preferredHours: string;
  employmentTypes: EmploymentType[];
  accommodationRequired: boolean;
  foodRequired: boolean;
  transportRequired: boolean;
  isTeam: boolean;
  teamSize: number;
  currentState: string;
  currentDistrict: string;
  currentCity: string;
  currentLocality: string;
  pincode?: string;
  approxLat: number;
  approxLng: number;
  willingDistanceKm: number;
  willingToRelocate: boolean;
  serviceAreas: string[];
  mobileVerified: boolean;
  identityVerified: boolean;
  skillVerified: boolean;
  averageRating: number;
  totalReviews: number;
  completedJobsCount: number;
  profileViewsCount: number;
  portfolio: WorkerPortfolioItem[];
  isPublished: boolean;
  isFeatured?: boolean;
  isDemoData?: boolean;
  lastActiveAt: string;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  displayName: string;
  customerType: 'homeowner' | 'business' | 'household' | 'other';
  currentDistrict: string;
  currentCity: string;
  currentLocality: string;
  mobileVerified: boolean;
  averageRating: number;
  totalReviews: number;
  isDemoData?: boolean;
}

export interface ContractorProfile {
  id: string;
  userId: string;
  companyName: string;
  companyLogoUrl?: string;
  businessType: string;
  description: string;
  currentDistrict: string;
  currentCity: string;
  currentLocality: string;
  businessVerified: boolean;
  averageRating: number;
  totalReviews: number;
  isDemoData?: boolean;
}

export interface JobPosting {
  id: string;
  employerId: string;
  employerName: string;
  employerType: 'customer' | 'contractor';
  projectId?: string;
  title: string;
  categorySlug: string;
  requiredSkills: string[];
  description: string;
  workersNeeded: number;
  workersHired: number;
  minExperienceYears: number;
  state: string;
  district: string;
  city: string;
  locality: string;
  pincode?: string;
  approxLat: number;
  approxLng: number;
  startDate: string;
  endDate?: string;
  durationText: string;
  workingHours: string;
  breakDetails: string;
  urgency: 'immediate' | 'within_week' | 'normal' | 'flexible';
  compensationType: 'hourly' | 'daily' | 'monthly' | 'fixed';
  wageAmount: number;
  negotiable: boolean;
  paymentSchedule: 'daily' | 'weekly' | 'milestone' | 'completion' | 'monthly';
  overtimeDetails?: string;
  foodProvided: boolean;
  accommodationProvided: boolean;
  transportProvided: boolean;
  toolsProvided: boolean;
  safetyEquipmentProvided: boolean;
  status: 'draft' | 'published' | 'paused' | 'closed' | 'filled' | 'removed';
  isPromoted?: boolean;
  worksiteImages?: string[];
  createdAt: string;
  isDemoData?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  workerId: string;
  workerUserId: string;
  workerName: string;
  workerHeadline: string;
  workerAvatar: string;
  workerRating: number;
  expectedWage: number;
  introduction: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface HiringRequest {
  id: string;
  customerId: string;
  customerName: string;
  workerId: string;
  workerUserId: string;
  workerName: string;
  jobId?: string;
  projectId?: string;
  title: string;
  description: string;
  approxLocation: string;
  offeredWage: number;
  wageUnit: 'hourly' | 'daily' | 'monthly' | 'fixed';
  workingHours: string;
  startDate: string;
  endDate?: string;
  durationText: string;
  workersCount: number;
  foodProvided: boolean;
  accommodationProvided: boolean;
  transportProvided: boolean;
  status: 'pending' | 'negotiating' | 'accepted' | 'declined' | 'cancelled';
  negotiationHistory: Array<{
    id: string;
    senderId: string;
    senderName: string;
    proposedWage: number;
    notes: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  hiringRequestId?: string;
  jobId?: string;
  projectId?: string;
  customerId: string;
  customerName: string;
  workerId: string;
  workerUserId: string;
  workerName: string;
  workerProfession: string;
  title: string;
  approxLocation: string;
  status: BookingStatus;
  agreedWage: number;
  wageUnit: 'hourly' | 'daily' | 'monthly' | 'fixed';
  startDate: string;
  endDate?: string;
  workingHours: string;
  agreedSnapshot: {
    title: string;
    approxLocation: string;
    agreedWage: number;
    wageUnit: string;
    workingHours: string;
    startDate: string;
    endDate?: string;
    foodProvided: boolean;
    accommodationProvided: boolean;
    transportProvided: boolean;
    agreedAt: string;
  };
  cancellationReason?: string;
  disputeReason?: string;
  callAllowed?: boolean;
  whatsappAllowed?: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  payerId: string;
  payerName: string;
  payeeId: string;
  payeeName: string;
  agreedAmount: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  referenceNote?: string;
  status: PaymentStatus;
  payerAcknowledged: boolean;
  payeeAcknowledged: boolean;
  paymentDate?: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  reviewerName: string;
  revieweeId: string;
  revieweeName: string;
  reviewerRole: 'customer' | 'contractor' | 'worker';
  overallRating: number;
  criteriaScores: Record<string, number>;
  comment: string;
  isFlagged: boolean;
  moderationStatus: 'published' | 'under_review' | 'hidden';
  createdAt: string;
}

export interface ContractorProject {
  id: string;
  contractorId: string;
  title: string;
  description: string;
  district: string;
  city: string;
  locality: string;
  status: 'planning' | 'active' | 'paused' | 'completed';
  startDate: string;
  endDate?: string;
  requirements: Array<{
    categorySlug: string;
    roleLabel: string;
    required: number;
    confirmed: number;
  }>;
}

export interface AttendanceRecord {
  id: string;
  bookingId: string;
  projectId?: string;
  contractorId: string;
  workerUserId: string;
  workerName: string;
  workDate: string;
  status: 'present' | 'half_day' | 'absent' | 'leave';
  hoursWorked: number;
  workerAcknowledged: boolean;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  messageType: 'text' | 'image' | 'voice' | 'system';
  body: string;
  quickTemplateKey?: string;
  attachmentUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  bookingId?: string;
  jobId?: string;
  contextTitle?: string;
  participants: Array<{
    userId: string;
    name: string;
    avatarUrl?: string;
    role: string;
  }>;
  unreadCount: number;
  lastMessageText: string;
  lastMessageAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type:
    | 'hiring_request'
    | 'matching_job'
    | 'application_received'
    | 'application_shortlisted'
    | 'application_accepted'
    | 'application_rejected'
    | 'booking_confirmed'
    | 'work_reminder'
    | 'new_message'
    | 'work_completed'
    | 'review_received'
    | 'verification_update'
    | 'complaint_update';
  title: string;
  body: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface VerificationRequest {
  id: string;
  userId: string;
  userName: string;
  verificationType: 'identity' | 'skill' | 'business';
  documentType: string;
  status: 'pending' | 'approved' | 'rejected';
  consentRecorded: boolean;
  rejectionReason?: string;
  submittedAt: string;
}

export interface Complaint {
  id: string;
  reporterId: string;
  reporterName: string;
  targetUserId?: string;
  targetName?: string;
  bookingId?: string;
  category: 'safety' | 'payment_dispute' | 'harassment' | 'fake_listing' | 'review_dispute' | 'other';
  description: string;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  resolutionNotes?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  adminName: string;
  action: string;
  targetTable: string;
  details: string;
  createdAt: string;
}
