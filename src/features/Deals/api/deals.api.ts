import { api } from '../../../lib/api';
import type {
  GetPublicDealsParamsDto,
  LockDealRequestDto,
  CreateBookingRequestDto,
} from '../dtos/deals.dto';
import type {
  IDealCard,
  IDealDetail,
  ILockResponse,
  IUserLock,
  IBookingResponse,
  IPaginatedResponse,
  PaginationParams,
  IPlatformStats,
} from '../types/deals.types';

const BASE = '/public/deals';

// ─── Public Deal API (no auth required) ───

export const getPublicDeals = async (
  params?: GetPublicDealsParamsDto
): Promise<IPaginatedResponse<IDealCard>> => {
  const res = await api.get(BASE, { params });
  return res.data;
};

export const getPublicDeal = async (id: string): Promise<IDealDetail> => {
  const res = await api.get(`${BASE}/${id}`);
  return res.data;
};

export const getPlatformStats = async (): Promise<IPlatformStats> => {
  const res = await api.get(`${BASE}/platform-stats`);
  return res.data;
};

// ─── Lock API (auth required) ───

export const lockDeal = async (
  data: LockDealRequestDto
): Promise<ILockResponse> => {
  const res = await api.post(`${BASE}/lock`, data);
  return res.data;
};

export const getMyLocks = async (params?: PaginationParams): Promise<IPaginatedResponse<IUserLock>> => {
  const res = await api.get(`${BASE}/user/my-locks`, { params });
  return res.data;
};

// ─── Booking API (auth required) ───

export const createBooking = async (
  data: CreateBookingRequestDto
): Promise<IBookingResponse> => {
  const res = await api.post(`${BASE}/book`, data);
  return res.data;
};

export const getMyBookings = async (params?: PaginationParams): Promise<IPaginatedResponse<IBookingResponse>> => {
  const res = await api.get(`${BASE}/user/my-bookings`, { params });
  return res.data;
};
