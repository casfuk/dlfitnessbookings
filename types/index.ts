// Role Types (Auth custom claims)
export type UserRole = 'superAdmin' | 'admin' | 'coach' | 'member';

// Centre Types
export interface Centre {
  id: string; // e.g., "benalua"
  name: string; // e.g., "DLFitness Benalúa"
  slug: string;
  address: string;
  phone: string;
  email: string;
  timezone: string; // e.g., "Europe/Madrid"
  isActive: boolean;
  settings: {
    bookingWindowDays: number;
    cancellationWindowHours: number;
    checkInWindowMinutes: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// User Types
export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  centreId: string; // Required for all non-superAdmin users
  credits: number;
  subscriptionId?: string;
  createdAt: Date;
}

// Class Types
export interface FitnessClass {
  id: string;
  centreId: string; // Required: which centre this class belongs to
  name: string;
  description: string;
  instructor: string; // Also referred to as "coach" in UI
  date: Date;
  startTime: string; // "HH:MM" format (24h)
  endTime: string;   // "HH:MM" format (24h)
  duration: number;  // minutes
  capacity: number;
  bookedCount: number;
  waitlistCount: number; // Number of users on waitlist
  creditsRequired: number;
  location: string; // e.g., "Studio A", "Main Room"
  intensity?: string; // e.g., "POWER", "FLOW", "BEGINNER"
  tags?: string[]; // Additional tags for filtering
  requiresPass?: boolean; // Whether a specific pass is required
  isClosed?: boolean; // If class is closed for booking
  imageUrl?: string;
  createdBy: string; // admin uid
  createdAt: Date;
  updatedAt?: Date;
}

// Capacity badge color based on availability
export type CapacityBadgeColor = 'green' | 'amber' | 'red' | 'grey';

export interface CapacityInfo {
  spotsLeft: number;
  capacity: number;
  percentage: number; // 0-100
  badgeColor: CapacityBadgeColor;
}

// Booking Types
export interface Booking {
  id: string;
  centreId: string; // Required: which centre this booking belongs to
  userId: string;
  classId: string;
  userEmail: string;
  userName: string;
  className: string;
  classDate: Date;
  classStartTime: string;
  creditsUsed: number;
  status: 'confirmed' | 'cancelled' | 'checked-in';
  bookedAt: Date;
  cancelledAt?: Date;
  isLateCancellation?: boolean; // Cancelled within cancellation window
  checkedIn?: boolean;
  checkInTime?: Date;
}

// Waitlist Types
export interface WaitlistEntry {
  id: string;
  centreId: string; // Required: which centre this waitlist entry belongs to
  userId: string;
  classId: string;
  userEmail: string;
  userName: string;
  className: string;
  classDate: Date;
  classStartTime: string;
  position: number; // Position in waitlist (1-indexed)
  joinedAt: Date;
  promotedAt?: Date; // When promoted to confirmed booking
  isPromoted: boolean;
  promotionExpiresAt?: Date; // Grace period expiration
  notificationSent: boolean;
}

// Credit Package Types
export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  description?: string;
  isActive: boolean;
}

// Subscription Types
export interface Subscription {
  id: string;
  name: string;
  creditsPerMonth: number;
  price: number;
  duration: number; // months
  description?: string;
  isActive: boolean;
}

// User Subscription (active subscription for a user)
export interface UserSubscription {
  id: string;
  userId: string;
  subscriptionId: string;
  subscriptionName: string;
  creditsPerMonth: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  lastCreditRefresh: Date;
}

// Schedule Filter Types
export interface ScheduleFilters {
  locations: string[];
  coaches: string[];
  classTypes: string[]; // Class names
  timeRanges: TimeRange[];
  showOnlyAvailable: boolean;
  intensities: string[];
}

export type TimeRange = 'morning' | 'afternoon' | 'evening' | 'all';

export interface TimeRangeConfig {
  morning: { start: string; end: string }; // e.g., "06:00" - "12:00"
  afternoon: { start: string; end: string }; // e.g., "12:00" - "18:00"
  evening: { start: string; end: string }; // e.g., "18:00" - "23:00"
}

// Booking action types for SessionCard buttons
export type BookingAction =
  | 'book'
  | 'booked'
  | 'cancel'
  | 'join-waitlist'
  | 'on-waitlist'
  | 'full'
  | 'check-in'
  | 'closed';

// User's booking state for a specific class
export interface UserClassState {
  hasBooking: boolean;
  bookingId?: string;
  isOnWaitlist: boolean;
  waitlistId?: string;
  waitlistPosition?: number;
  canCheckIn: boolean; // Within check-in window
  isCheckedIn: boolean;
}

// Configuration for booking rules
export interface BookingConfig {
  cancellationWindowHours: number; // e.g., 3 hours before class
  checkInWindowMinutesBefore: number; // e.g., 15 minutes
  checkInWindowMinutesAfter: number; // e.g., 10 minutes
  waitlistPromotionGraceMinutes: number; // e.g., 30 minutes
}

// Membership & Subscription Types
export type MembershipType = 'FIT' | 'PRO';

export interface MembershipPlan {
  id: string;
  type: MembershipType;
  name: string;
  price: number; // EUR
  currency: 'EUR';
  sessions: number; // Credits per cycle
  cycleDays: number; // e.g., 28 days
  stripePriceId: string;
  features: string[];
  pausePolicy?: string;
  renewalCadence: string; // e.g., "Every 4 weeks"
}

export interface UserPass {
  id: string;
  userId: string;
  type: MembershipType;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
  creditsTotal: number;
  creditsRemaining: number;
  validFrom: Date;
  validUntil: Date;
  isPaused: boolean;
  pauseHistory?: PauseRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PauseRecord {
  pausedAt: Date;
  resumedAt?: Date;
  reason?: string;
}

export interface ReferralCode {
  id: string;
  code: string; // Unique 6-8 char code
  ownerId: string;
  ownerName: string;
  timesUsed: number;
  maxUses?: number;
  expiresAt?: Date;
  createdAt: Date;
}

export interface ReferralReward {
  id: string;
  referrerId: string;
  referredUserId: string;
  code: string;
  creditsAwarded: number;
  awardedAt: Date;
  claimed: boolean;
}

export interface OnboardingData {
  // Step 1: Details
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  dateOfBirth?: Date;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };

  // Step 2: Consent
  marketingConsent: boolean;
  gdprAccepted: boolean;
  waiverAccepted: boolean;

  // Step 3: Plan
  selectedPlan?: MembershipType;
  referralCode?: string;

  // Step 4: Payment
  stripeSessionId?: string;
  stripePriceId?: string;
}

export interface PromoCode {
  id: string;
  code: string;
  type: 'free_trial' | 'discount' | 'free_weeks';
  value: number; // e.g., 4 for "4 weeks free"
  requiresCard: boolean;
  isActive: boolean;
  expiresAt?: Date;
  usageLimit?: number;
  timesUsed: number;
}

export interface BillingInfo {
  stripeCustomerId: string;
  stripeSubscriptionId?: string;
  currentPlan: MembershipType;
  status: 'active' | 'paused' | 'cancelled';
  renewalDate?: Date;
  creditsRemaining: number;
  canPause: boolean;
  nextBillingAmount?: number;
  currency: string;
}
