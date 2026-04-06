// ─── Enums ───

export type DealVariantStatus = 'active' | 'sold_out' | 'cancelled';
export type RecurringType = 'once' | 'daily' | 'weekly' | 'interval';
export type SlotStatus = 'available' | 'booked' | 'locked' | 'cancelled';


// ─── Deal Types ───

export interface IDeal {
  id: string;
  merchantId: string;
  title: string | null;
  description: string | null;
  location: string | null;
  category: string | null;
  durationType: string | null;
  durationDays: number | null;
  durationHours: number | null;
  dealPrice: number | null;
  originalPrice: number | null;
  displayedPrice: number | null;
  primaryImageUrl: string | null;
  secondImageUrl: string | null;
  thirdImageUrl: string | null;
  fourthImageUrl: string | null;
  dealLockExpireTime: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  itineraries?: IItinerary[];
  inclusions?: IInclusion[];
  exclusions?: IExclusion[];
  variants?: IDealVariant[];
  recurringRules?: IRecurringRule[];
  _count?: { bookings: number };
}

export interface IItinerary {
  id: string;
  dealId: string;
  dayNumber: number | null;
  title: string | null;
  description: string | null;
}

export interface IInclusion {
  id: string;
  dealId: string;
  description: string | null;
}

export interface IExclusion {
  id: string;
  dealId: string;
  description: string | null;
  additionalPrice: number | null;
}

// ─── Variant Types ───

export interface IDealVariant {
  id: string;
  dealId: string;
  ruleId: string | null;
  title: string | null;
  dealPrice: number | null;
  originalPrice: number | null;
  displayedPrice: number | null;
  startDatetime: string | null;
  endDatetime: string | null;
  totalSlots: number | null;
  availableSlots: number | null;
  status: DealVariantStatus;
  createdAt: string;
  updatedAt: string;
  deal?: { title: string | null; location: string | null; merchantId: string };
  bookings?: IBookingSummary[];
  locks?: ILockSummary[];
  slots?: IVariantSlot[];
  _count?: { bookings: number };
}

export interface IVariantSlot {
  id: string;
  variantId: string;
  slotNumber: number;
  status: SlotStatus;
  bookings?: IBookingSummary[];
  locks?: ILockSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface ILockSummary {
  id: string;
  quantity: number | null;
  lockedPrice: number | null;
  expiresAt: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
  _count?: {
    slots: number;
  };
}

export interface IBookingSummary {
  id: string;
  quantity: number | null;
  totalPrice: number | null;
  paymentStatus: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email?: string;
    contactNumber?: string;
  } | null;
  _count?: {
    slots: number;
  };
}

// ─── Recurring Rule Types ───

export interface IRecurringRule {
  id: string;
  dealId: string;
  repeatType: RecurringType;
  daysOfWeek: number[];
  interval: number | null;
  startDate: string | null;
  endDate: string | null;
  timeOfDay: string | null;
  totalSlots: number | null;
  priceOverride: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Form Input Types ───

export interface CreateDealFormData {
  title: string;
  description?: string;
  location?: string;
  category?: string;
  durationType?: string;
  durationDays?: number;
  durationHours?: number;
  dealPrice?: number;
  originalPrice?: number;
  displayedPrice?: number;
  primaryImageUrl?: string;
  secondImageUrl?: string;
  thirdImageUrl?: string;
  fourthImageUrl?: string;
  itineraries?: { dayNumber: number; title: string; description?: string }[];
  inclusions?: { description: string }[];
  exclusions?: { description: string; additionalPrice?: number }[];
}

export interface GenerateItineraryAIInput {
  travelerType: string;
  travelStyle: string;
  accommodationLevel: string;
  highlights: string;
  pace: "relaxed" | "balanced" | "packed";
  notes?: string;
}

export interface GenerateItineraryAIRequest extends GenerateItineraryAIInput {
  title: string;
  description?: string;
  location: string;
  durationDays: number;
  generationDay?: number;
  previousItineraries?: { dayNumber: number; title: string; description?: string }[];
  futureItineraries?: { dayNumber: number; title: string; description?: string }[];
}

export interface GenerateItineraryAIResponse {
  itineraries: { dayNumber: number; title: string; description: string }[];
}

export interface GenerateAddOnsAIRequest {
  title: string;
  description?: string;
  location: string;
  durationDays: number;
  dealPrice?: number;
  displayedPrice?: number;
  itineraries?: { dayNumber: number; title: string; description?: string }[];
  notes?: string;
}

export interface GenerateAddOnsAIResponse {
  inclusions: { description: string }[];
  exclusions: { description: string; additionalPrice: number }[];
}

export interface CreateVariantFormData {
  dealId: string;
  title?: string;
  startDatetime: string;
  endDatetime?: string;
  totalSlots: number;
  dealPrice?: number;
  originalPrice?: number;
  displayedPrice?: number;
}

export interface UpdateVariantFormData {
  title?: string;
  totalSlots?: number;
  availableSlots?: number;
  dealPrice?: number;
  originalPrice?: number;
  displayedPrice?: number;
}

export interface CreateRecurringRuleFormData {
  dealId: string;
  repeatType: RecurringType;
  daysOfWeek?: number[];
  interval?: number;
  startDate: string;
  endDate: string;
  timeOfDay?: string;
  totalSlots: number;
  priceOverride?: number;
}

// ─── Calendar View Types ───

export interface CalendarDay {
  date: Date;
  dateStr: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  variants: IDealVariant[];
}

export interface IDealAnalytics {
  totalEarnings: number;
  bookings: IBookingAnalytics[];
  locks: ILockAnalytics[];
}

export interface IBookingAnalytics extends IBookingSummary {
  variant: {
    id: string;
    startDatetime: string;
    title: string | null;
  };
}

export interface ILockAnalytics extends ILockSummary {
  variant: {
    id: string;
    startDatetime: string;
    title: string | null;
  };
}

export interface IMerchantAnalyticsResponse {
  overall: {
    totalEarnings: number;
    totalBookings: number;
    totalLocks: number;
  };
  dealsBreakdown: {
    dealId: string;
    title: string;
    bookingsCount: number;
    locksCount: number;
    earnings: number;
  }[];
  timeSeriesRevenue: {
    date: string;
    earnings: number;
  }[];
  recentBookings: IBookingSummary[];
}

export interface ISlotActionResponse {
  message?: string;
  success?: boolean;
  slotId?: string;
  status?: SlotStatus;
  [key: string]: unknown;
}
