import type { DealVariantStatus, LockStatus, BookingStatus } from '../enums/deals.enum';
export type { BookingStatus };

// ─── Merchant (public summary) ───

export interface IMerchantSummary {
  id: string;
  businessName: string;
  logoUrl: string | null;
}

export interface IMerchantDetail extends IMerchantSummary {
  businessDescription: string;
  city: string | null;
  country: string | null;
}

// ─── Deal Variant (public view) ───

export interface IDealVariantPublic {
  id: string;
  title: string | null;
  dealPrice: number | null;
  originalPrice: number | null;
  displayedPrice: number | null;
  startDatetime: string | null;
  endDatetime: string | null;
  totalSlots: number | null;
  availableSlots: number | null;
  status: DealVariantStatus;
}

export interface IDealVariantDetail extends IDealVariantPublic {
  _count?: { bookings: number; locks: number };
}

// ─── Itinerary / Inclusions / Exclusions ───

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

// ─── Deal Card (listing view) ───

export interface IDealCard {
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
  merchant: IMerchantSummary;
  inclusions: IInclusion[];
  variants: IDealVariantPublic[];
  _count?: { bookings: number };
}

// ─── Deal Detail (full view) ───

export interface IDealDetail {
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
  merchant: IMerchantDetail;
  itineraries: IItinerary[];
  inclusions: IInclusion[];
  exclusions: IExclusion[];
  variants: IDealVariantDetail[];
}

// ─── Lock Response ───

export interface ILockResponse {
  id: string;
  userId: string | null;
  dealId: string | null;
  variantId: string | null;
  quantity: number | null;
  lockedPrice: number | null;
  expiresAt: string | null;
  status: LockStatus;
  createdAt: string;
  deal: {
    id: string;
    title: string | null;
    location: string | null;
    primaryImageUrl: string | null;
    dealLockExpireTime: number | null;
  } | null;
  variant: {
    id: string;
    title: string | null;
    startDatetime: string | null;
    endDatetime: string | null;
    dealPrice: number | null;
    displayedPrice: number | null;
  } | null;
}

// ─── User Lock (my-locks view) ───

export interface IUserLock {
  id: string;
  userId: string | null;
  dealId: string | null;
  variantId: string | null;
  quantity: number | null;
  lockedPrice: number | null;
  expiresAt: string | null;
  status: LockStatus;
  createdAt: string;
  deal: {
    id: string;
    title: string | null;
    location: string | null;
    primaryImageUrl: string | null;
    category: string | null;
  } | null;
  variant: {
    id: string;
    title: string | null;
    startDatetime: string | null;
    endDatetime: string | null;
    dealPrice: number | null;
    displayedPrice: number | null;
    availableSlots: number | null;
  } | null;
}

// ─── Booking Response ───

export interface IBookingResponse {
  id: string;
  userId: string | null;
  dealId: string | null;
  variantId: string | null;
  lockId: string | null;
  quantity: number | null;
  totalPrice: number | null;
  paymentStatus: BookingStatus;
  qrCode: string | null;
  createdAt: string;
  deal: {
    id: string;
    title: string | null;
    location: string | null;
    primaryImageUrl: string | null;
    category: string | null;
    durationDays: number | null;
  } | null;
  variant: {
    id: string;
    title: string | null;
    startDatetime: string | null;
    endDatetime: string | null;
    dealPrice: number | null;
    displayedPrice: number | null;
  } | null;
}

export interface IPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface IPlatformStats {
  totalDeals: number;
  totalTravellers: number;
  totalLocks: number;
}
